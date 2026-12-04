#!/usr/bin/env python
"""Check what a change touches, locally, in about a minute (``python scripts/check.py``).

The same answer a draft pull request gets from CI's quick jobs, before pushing:

- ``ruff`` on the changed Python files,
- the backend tests the change touches (``scripts/ci_affected_tests.py``),
- when a file under ``web-frontend/`` changed: ``tsc`` and the node suites that name a
  changed file or sit beside it.

The change is everything that differs from the merge base with ``origin/main``,
committed or not. ``--full`` plays the whole backend suite and every node suite
instead; CI plays those when a pull request is marked ready for review.

    venv/bin/python scripts/check.py
    venv/bin/python scripts/check.py --base origin/main --budget 120
    venv/bin/python scripts/check.py --full

Run it with the project's own Python (``venv/bin/python``): the tests run under the
interpreter that runs this script.
"""
from __future__ import annotations

import argparse
import importlib.util
import json
import os
import shutil
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WEB = ROOT / "web-frontend"
NODE_SUITES = ("lib", "components", "scripts", "e2e/lib")


def _affected():
    spec = importlib.util.spec_from_file_location("ci_affected_tests", ROOT / "scripts" / "ci_affected_tests.py")
    if spec is None or spec.loader is None:
        raise SystemExit("scripts/ci_affected_tests.py is missing")
    module = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = module
    spec.loader.exec_module(module)
    return module


def node_tests(changed: list[str], web: Path = WEB) -> list[str]:
    """The node suites a change touches: a changed suite, the suite beside a changed file
    (``lib/day-order.ts`` and ``lib/day-order.test.js``), and every suite whose text
    names a changed file. Paths are relative to ``web-frontend/``."""
    inside = [Path(path).relative_to("web-frontend") for path in changed if path.startswith("web-frontend/")]
    names = {path.name for path in inside if ".test." not in path.name}
    stems = {path.name.split(".")[0] for path in inside}
    picked: set[str] = set()
    for folder in NODE_SUITES:
        for suite in sorted((web / folder).rglob("*.test.*")):
            if suite.suffix not in {".js", ".mjs"} or "node_modules" in suite.parts:
                continue
            relative = suite.relative_to(web)
            beside = suite.name.split(".")[0] in stems and any(p.parent == relative.parent for p in inside)
            if relative in inside or beside:
                picked.add(relative.as_posix())
            elif names:
                text = suite.read_text(encoding="utf-8", errors="ignore")
                if any(name in text for name in names):
                    picked.add(relative.as_posix())
    return sorted(picked)


def run(label: str, argv: list[str], cwd: Path = ROOT, env: dict[str, str] | None = None) -> tuple[str, bool, float]:
    print(f"\n== {label}\n   {' '.join(argv[:6])}{' …' if len(argv) > 6 else ''}", flush=True)
    started = time.perf_counter()
    done = subprocess.run(argv, cwd=cwd, env={**os.environ, **(env or {})}, check=False)  # noqa: S603
    return label, done.returncode == 0, time.perf_counter() - started


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--base", default="origin/main", help="compare with the merge base of this ref")
    parser.add_argument("--budget", type=float, default=None, help="seconds of measured test time; 0 for no limit")
    parser.add_argument("--full", action="store_true", help="the whole backend suite and every node suite")
    args = parser.parse_args(argv)

    affected = _affected()
    changed = affected.changed_paths(args.base)
    print(f"{len(changed)} changed paths against {args.base}")
    results: list[tuple[str, bool, float]] = []
    python = sys.executable
    parallel = ["-n", "auto", "--dist", "loadfile"] if importlib.util.find_spec("xdist") else []
    test_env = {"TZ": "UTC"}

    python_files = [path for path in changed if path.endswith(".py") and (ROOT / path).is_file()]
    if args.full:
        results.append(run("ruff", [python, "-m", "ruff", "check", "."]))
        results.append(run("backend tests (all)", [python, "-m", "pytest", *parallel], env=test_env))
    else:
        if python_files:
            results.append(run("ruff", [python, "-m", "ruff", "check", *python_files]))
        durations = json.loads((ROOT / "tests" / "ci_durations.json").read_text(encoding="utf-8"))
        budget = affected.DEFAULT_BUDGET if args.budget is None else args.budget
        picked, left_out = affected.select(changed, affected.Tree.load(), durations, budget)
        for reason, count in left_out.items():
            print(f"left to the full run ({reason}): {count} test files over the budget")
        if picked:
            label = f"backend tests ({len(picked)} files)"
            results.append(run(label, [python, "-m", "pytest", *parallel, *sorted(picked)], env=test_env))
        else:
            print("no backend test is touched")

    frontend = any(path.startswith("web-frontend/") for path in changed)
    if args.full or frontend:
        npx, node = shutil.which("npx"), shutil.which("node")
        if not (WEB / "node_modules").exists() or not npx or not node:
            print("\nfrontend skipped: web-frontend/node_modules or node is missing (npm ci; in a worktree, link it)")
            results.append(("frontend", False, 0.0))
        else:
            results.append(run("tsc", [npx, "tsc", "--noEmit", "-p", "."], cwd=WEB))
            suites = None if args.full else node_tests(changed)
            if suites is None:
                results.append(run("node tests (all)", ["npm", "test"], cwd=WEB, env={"OPENAPI_PYTHON": python}))
            elif suites:
                label = f"node tests ({len(suites)} suites)"
                results.append(run(label, [node, "--test", *suites], cwd=WEB, env={"OPENAPI_PYTHON": python}))
            else:
                print("no node suite is touched")

    print("\n== result")
    for label, passed, seconds in results:
        print(f"   {'ok    ' if passed else 'FAILED'}  {seconds:6.1f} s  {label}")
    if not args.full:
        print("   Quick check only: CI plays everything when the pull request is marked ready.")
    return 0 if all(passed for _, passed, _ in results) else 1


if __name__ == "__main__":
    raise SystemExit(main())
