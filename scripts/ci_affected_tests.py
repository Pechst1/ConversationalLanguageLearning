#!/usr/bin/env python
"""Print the backend test files a change touches (``ci_affected_tests.py --base origin/main``).

The whole backend suite is 682 files and about 52 minutes of test time; a draft pull
request and a local run want an answer in a few minutes. This script reads the changed
paths and picks the test files most likely to notice them, cheapest first, up to a
budget of measured seconds (``tests/ci_durations.json``).

It is a fast first answer, not the gate. The full suite still runs when a pull request
is marked ready for review and on every commit on main (``.github/workflows/ci.yml``),
so a test this script leaves out is run before anything merges or deploys.

Reasons a test file is picked, in the order they are taken:

1. ``changed``: the test file itself changed.
2. ``names``: the test names a changed file in a string (``"Layout.tsx"``,
   ``"web-frontend/styles/atelier-v2.css"``): the tests that read source text.
3. ``derived``: the test checks a generated file that the change makes stale (``DERIVED``).
4. ``scans``: the test walks the source tree (``rglob("*.py")``, ``git ls-files``), so
   any new line of code can trip it. Only files that run in ten seconds or less: a
   long simulation that also globs is left to the other reasons.
5. ``stem``: the test file is named after a changed module (``forge_grading.py`` and
   ``test_forge_grading_cases.py``).
6. ``imports``: the test imports a changed module, or a module that reads a changed
   data file (by its name, or by the name of its folder under ``app/data``).
7. ``one hop``: the test imports a module that imports a changed module.
8. ``sample``: the change is to something every test rests on (``conftest.py``,
   ``pyproject.toml``, ``constraints.txt``), so the rest of the budget goes to the
   cheapest files across the suite.

Reasons 1 to 4 are always taken. The others fill the budget. Within ``imports`` every
changed module gets its own closest tests in before the long tail of a module that
hundreds of tests import; otherwise the cheapest file comes first. A file that does not
fit, or that alone takes more than half a minute, is left to the full run.

    python scripts/ci_affected_tests.py --base origin/main            # files, one line
    python scripts/ci_affected_tests.py --base origin/main --explain  # and why, on stderr
    git diff --name-only A B | python scripts/ci_affected_tests.py --stdin
"""
from __future__ import annotations

import argparse
import ast
import json
import re
import shutil
import statistics
import subprocess
import sys
from collections import defaultdict
from dataclasses import dataclass, field
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

#: Measured seconds of test time a quick run may spend (about half that in wall time
#: on a four-core runner). ``0`` means no limit.
DEFAULT_BUDGET = 240.0

#: Files every test rests on. A change here cannot be traced to a few importers.
WIDE = frozenset({"conftest.py", "tests/conftest.py", "pyproject.toml", "constraints.txt"})

#: A module stem shorter than this names too many test files (``user``, ``auth``).
MIN_STEM = 6

#: Calls that make a test depend on which files exist, not on one named file.
_SCAN_CALLS = frozenset({"rglob", "glob", "walk", "iterdir", "scandir"})
#: A glob for source files: the test reads code it does not name.
_SOURCE_GLOB = re.compile(r"\*\.(py|tsx?|jsx?|mjs|css)$")
#: A scanning test dearer than this is a simulation that happens to glob.
SCAN_MAX_SECONDS = 10.0
#: A file dearer than this (the season played through, a life of 126 days) would spend
#: the budget on one answer. It is left to the full run unless it changed itself or
#: names a changed file.
FILE_MAX_SECONDS = 30.0
#: Changes under these folders touch no code a scanning test reads.
_NOT_CODE = ("docs",)

#: A file derived from others, and the test that fails when it is stale. The season's
#: lexicon is hashed from every file of the season, so a change to any of them needs
#: `python scripts/build_season_lexicon.py` (it failed pull requests on 9, 28 Nov, 2 Dec).
DERIVED = {"app/data/season/": ("tests/test_wp131_words_and_quotas.py",)}

REASONS = ("changed", "names", "derived", "scans", "stem", "imports", "one hop", "sample")
ALWAYS = frozenset({"changed", "names", "derived", "scans"})


@dataclass
class Source:
    """What one Python file imports, names and does, read once from its syntax tree."""

    imports: set[str] = field(default_factory=set)
    strings: set[str] = field(default_factory=set)
    scans: bool = False


def _module(path: Path) -> str:
    parts = list(path.with_suffix("").parts)
    if parts[-1] == "__init__":
        parts = parts[:-1]
    return ".".join(parts)


def _read(root: Path, path: Path) -> Source:
    source = Source()
    try:
        tree = ast.parse((root / path).read_text(encoding="utf-8"))
    except (SyntaxError, UnicodeDecodeError, OSError):
        return source
    package = list(path.with_suffix("").parts)
    if path.name != "__init__.py":
        package = package[:-1]
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            source.imports.update(alias.name for alias in node.names)
        elif isinstance(node, ast.ImportFrom):
            base = node.module or ""
            if node.level:
                up = package[: len(package) - node.level + 1]
                base = ".".join([*up, node.module] if node.module else up)
            source.imports.add(base)
            # `from app.services import forge` imports the module app.services.forge.
            source.imports.update(f"{base}.{alias.name}" for alias in node.names)
        elif isinstance(node, ast.Constant) and isinstance(node.value, str):
            if 2 < len(node.value) < 200:
                source.strings.add(node.value)
        elif isinstance(node, ast.Attribute) and node.attr in _SCAN_CALLS:
            source.scans = True
    # Walking a fixture folder is no scan of the code: only a source glob or git's own
    # file list makes a test depend on every file in the tree.
    source.scans = "ls-files" in source.strings or (
        source.scans and any(_SOURCE_GLOB.search(text) for text in source.strings)
    )
    return source


def _names(source: Source, changed: Path) -> bool:
    """Whether a file's strings name the changed path: its full path, a tail of it, or
    its file name (``WEB / "lib" / "day-session.ts"`` holds only the last part)."""
    path = changed.as_posix()
    name = changed.name
    for text in source.strings:
        if text == name or text == path or text.endswith("/" + name):
            return True
        if "/" in text and path.endswith("/" + text.lstrip("./")):
            return True
    return False


def _reads_folder(source: Source, changed: Path) -> bool:
    """Whether a module names a data folder the changed file sits in. A season's files
    are read as ``DATA / "season" / season_id``: no module names ``world.json``."""
    folders = {part for part in changed.parts[2:-1] if len(part) >= MIN_STEM}
    if changed.parts[:2] != ("app", "data") or not folders:
        return False
    return any(text in folders or folders & set(text.split("/")) for text in source.strings)


@dataclass
class Tree:
    """The repository's Python files as a selector needs them."""

    root: Path
    modules: dict[str, Path]
    tests: list[Path]
    sources: dict[Path, Source]

    @classmethod
    def load(cls, root: Path = ROOT) -> Tree:
        files = [
            path.relative_to(root)
            for folder in ("app", "tests")
            for path in sorted((root / folder).rglob("*.py"))
            if "__pycache__" not in path.parts
        ]
        return cls(
            root=root,
            modules={_module(path): path for path in files},
            tests=[path for path in files if path.parts[0] == "tests" and path.name.startswith("test_")],
            sources={path: _read(root, path) for path in files},
        )

    def imported(self, path: Path) -> set[Path]:
        """The repository files a file imports. An imported name that is no module
        (``from app.x import helper``) resolves to the module it lives in."""
        found: set[Path] = set()
        for name in self.sources[path].imports:
            while name and name not in self.modules:
                name = name.rpartition(".")[0]
            if name:
                found.add(self.modules[name])
        found.discard(path)
        return found


def changed_paths(base: str, root: Path = ROOT) -> list[str]:
    """Paths that differ from the merge base with ``base``, plus uncommitted and
    untracked ones: what a local run or a pull request would change."""
    git = shutil.which("git") or "git"

    def lines(*argv: str) -> list[str]:
        done = subprocess.run([git, *argv], cwd=root, capture_output=True, text=True, check=False)  # noqa: S603
        return [line for line in done.stdout.splitlines() if line.strip()]

    merge_base = lines("merge-base", base, "HEAD")
    since = merge_base[0] if merge_base else base
    paths = set(lines("diff", "--name-only", since))
    paths.update(lines("ls-files", "--others", "--exclude-standard"))
    return sorted(paths)


def select(
    changed: list[str], tree: Tree, durations: dict[str, float], budget: float = DEFAULT_BUDGET
) -> tuple[dict[str, str], dict[str, int]]:
    """``({test file: reason}, {reason: files left out for the budget})``."""
    paths = [Path(item) for item in changed if item.strip()]
    tests = set(tree.tests)
    importers: dict[Path, set[Path]] = defaultdict(set)
    for path in tree.sources:
        for dependency in tree.imported(path):
            importers[dependency].add(path)

    # A changed data or template file counts as a change to the modules that name it.
    touched = {path for path in paths if path in tree.sources}
    # Only a module that changed itself lends its name: `season` data would otherwise
    # pull in every test file with «season» in its name.
    stems = {path.stem for path in touched if path.parts[0] == "app" and len(path.stem) >= MIN_STEM}
    for path in paths:
        if path.suffix != ".py" and path.parts[:1] == ("app",):
            touched.update(
                module
                for module, source in tree.sources.items()
                if module.parts[0] == "app" and (_names(source, path) or _reads_folder(source, path))
            )

    known = [durations[name] for name in durations if durations[name] > 0]
    typical = statistics.median(known) if known else 1.0

    def cost(test: Path) -> float:
        return durations.get(test.as_posix(), typical)

    code_changed = any(path.parts[0] not in _NOT_CODE for path in paths)
    candidates: dict[str, set[Path]] = {reason: set() for reason in REASONS}
    candidates["changed"] = {path for path in paths if path in tests}
    for prefix, checks in DERIVED.items():
        if any(path.as_posix().startswith(prefix) for path in paths):
            candidates["derived"].update(Path(check) for check in checks if Path(check) in tests)
    for test in tree.tests:
        source = tree.sources[test]
        if any(_names(source, path) for path in paths):
            candidates["names"].add(test)
        if source.scans and code_changed and cost(test) <= SCAN_MAX_SECONDS:
            candidates["scans"].add(test)
        if any(stem in test.stem for stem in stems):
            candidates["stem"].add(test)
    # Each touched module shares one point among the tests that import it, so the few
    # tests of a rarely imported module rank above the long tail of a popular one.
    share: dict[Path, float] = defaultdict(float)
    for module in touched:
        direct = importers[module]
        for test in direct & tests:
            candidates["imports"].add(test)
            share[test] += 1 / len(direct & tests)
        for hop in direct - tests:
            candidates["one hop"].update(importers[hop] & tests)
    if any(path.as_posix() in WIDE for path in paths):
        candidates["sample"] = set(tests)
    if not paths:
        return {}, {}

    picked: dict[str, str] = {}
    skipped: dict[str, str] = {}
    spent = 0.0
    for reason in REASONS:
        for test in sorted(candidates[reason], key=lambda item: (-share[item], cost(item), item.as_posix())):
            name = test.as_posix()
            if name in picked:
                continue
            over = cost(test) > FILE_MAX_SECONDS or spent + cost(test) > budget
            if reason not in ALWAYS and budget and over:
                skipped.setdefault(name, reason)
                continue
            picked[name] = reason
            spent += cost(test)
    # A file is counted once, under the first reason it was wanted for.
    left_out: dict[str, int] = {}
    for name, reason in skipped.items():
        if name not in picked:
            left_out[reason] = left_out.get(reason, 0) + 1
    return picked, left_out


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--base", default="origin/main", help="compare with the merge base of this ref")
    parser.add_argument("--stdin", action="store_true", help="read the changed paths from stdin instead")
    parser.add_argument("--budget", type=float, default=DEFAULT_BUDGET, help="measured seconds; 0 for no limit")
    parser.add_argument("--explain", action="store_true", help="say why each file was picked, on stderr")
    args = parser.parse_args(argv)

    changed = sys.stdin.read().splitlines() if args.stdin else changed_paths(args.base)
    durations_file = ROOT / "tests" / "ci_durations.json"
    durations = json.loads(durations_file.read_text()) if durations_file.exists() else {}
    picked, left_out = select(changed, Tree.load(), durations, args.budget)

    if args.explain:
        seconds = sum(durations.get(name, 0.0) for name in picked)
        print(f"{len(changed)} changed paths -> {len(picked)} test files, about {seconds:.0f} s", file=sys.stderr)
        for reason in REASONS:
            names = sorted(name for name, why in picked.items() if why == reason)
            if names:
                print(f"  {reason} ({len(names)}):", file=sys.stderr)
                for name in names:
                    print(f"    {name}", file=sys.stderr)
        for reason, count in left_out.items():
            print(f"  left to the full run, {reason}: {count} files over the budget", file=sys.stderr)
    print(" ".join(sorted(picked)))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
