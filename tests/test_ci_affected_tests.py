"""The quick check picks the tests a change touches (``scripts/ci_affected_tests.py``).

A draft pull request and a local run play only these; the full suite runs when the pull
request is marked ready and on main. The selection is tested on a small made-up tree,
and once on the repository itself for the one generated file that kept failing runs.
"""
from __future__ import annotations

import importlib.util
import json
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]

_spec = importlib.util.spec_from_file_location("ci_affected_tests", ROOT / "scripts" / "ci_affected_tests.py")
assert _spec is not None and _spec.loader is not None
affected = importlib.util.module_from_spec(_spec)
# dataclasses looks a class's module up in sys.modules while the module is executed.
sys.modules[_spec.name] = affected
_spec.loader.exec_module(affected)

FILES = {
    "app/__init__.py": "",
    "app/services/__init__.py": "",
    "app/services/grading.py": "def grade(answer):\n    return answer == 'oui'\n",
    "app/services/plan.py": "from app.services import grading\n",
    "app/services/words.py": "from pathlib import Path\nWORDS = Path(__file__).parent / 'word_lists' / 'a1.json'\n",
    "app/services/shelf.py": "from pathlib import Path\nBOOKS = Path('app') / 'data' / 'bookshelf'\n",
    "app/data/word_lists/a1.json": "[]",
    "app/data/bookshelf/fr/one.json": "{}",
    "tests/__init__.py": "",
    "tests/test_grading.py": "from app.services.grading import grade\n",
    "tests/test_grading_slow_life.py": "from app.services import grading\n",
    "tests/test_plan.py": "import app.services.plan\n",
    "tests/test_words.py": "from app.services import words\n",
    "tests/test_shelf.py": "from app.services import shelf\n",
    "tests/test_reads_the_stylesheet.py": "CSS = 'web-frontend/styles/site.css'\n",
    "tests/test_reads_a_component.py": "from pathlib import Path\nPAGE = Path('web') / 'Layout.tsx'\n",
    "tests/test_no_inline_folds.py": "from pathlib import Path\nFILES = list(Path('app').rglob('*.py'))\n",
    "tests/test_fixture_folder.py": "from pathlib import Path\nCLIPS = list(Path('tests/audio').iterdir())\n",
    "tests/test_unrelated.py": "def test_nothing():\n    assert True\n",
}
SECONDS = {"tests/test_grading_slow_life.py": 120.0}


@pytest.fixture
def tree(tmp_path: Path):
    for name, text in FILES.items():
        path = tmp_path / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")
    return affected.Tree.load(tmp_path)


def pick(tree, *changed: str, budget: float = 60.0) -> dict[str, str]:
    durations = {path.as_posix(): 1.0 for path in tree.tests} | SECONDS
    picked, _ = affected.select(list(changed), tree, durations, budget)
    return picked


def test_a_changed_test_file_is_run(tree) -> None:
    assert pick(tree, "tests/test_unrelated.py") == {
        "tests/test_unrelated.py": "changed",
        "tests/test_no_inline_folds.py": "scans",
    }


def test_a_change_runs_the_tests_that_import_the_module_and_one_hop_further(tree) -> None:
    picked = pick(tree, "app/services/grading.py")
    assert picked["tests/test_grading.py"] == "stem"
    assert picked["tests/test_plan.py"] == "one hop"
    assert "tests/test_unrelated.py" not in picked
    assert pick(tree, "app/services/plan.py")["tests/test_plan.py"] == "imports"


def test_a_test_that_reads_a_frontend_file_runs_when_that_file_changes(tree) -> None:
    assert pick(tree, "web-frontend/styles/site.css")["tests/test_reads_the_stylesheet.py"] == "names"
    # `WEB / "components" / "Layout.tsx"` holds only the file name.
    assert pick(tree, "web-frontend/components/Layout.tsx")["tests/test_reads_a_component.py"] == "names"
    assert "tests/test_reads_a_component.py" not in pick(tree, "web-frontend/styles/site.css")


def test_a_test_that_scans_the_source_runs_on_any_code_change_but_not_for_notes(tree) -> None:
    assert pick(tree, "web-frontend/lib/new.ts")["tests/test_no_inline_folds.py"] == "scans"
    # Walking a fixture folder is no scan of the code.
    assert "tests/test_fixture_folder.py" not in pick(tree, "web-frontend/lib/new.ts")
    assert pick(tree, "docs/notes.md") == {}


def test_a_changed_data_file_runs_the_tests_of_the_module_that_reads_it(tree) -> None:
    assert pick(tree, "app/data/word_lists/a1.json")["tests/test_words.py"] == "imports"
    # Read by its folder, never by its own name.
    assert pick(tree, "app/data/bookshelf/fr/one.json")["tests/test_shelf.py"] == "imports"
    assert "tests/test_words.py" not in pick(tree, "app/data/bookshelf/fr/one.json")


def test_a_long_simulation_is_left_to_the_full_run_unless_it_changed_itself(tree) -> None:
    durations = {path.as_posix(): 1.0 for path in tree.tests} | SECONDS
    picked, left_out = affected.select(["app/services/grading.py"], tree, durations, 60.0)
    assert "tests/test_grading_slow_life.py" not in picked
    assert left_out == {"stem": 1}
    assert pick(tree, "tests/test_grading_slow_life.py")["tests/test_grading_slow_life.py"] == "changed"
    # Without a budget everything the change touches is picked.
    assert pick(tree, "app/services/grading.py", budget=0)["tests/test_grading_slow_life.py"] == "stem"


def test_the_budget_is_kept(tree) -> None:
    picked = pick(tree, "app/services/grading.py", budget=2.0)
    assert sum(1.0 for _ in picked) <= 2.0
    assert "tests/test_no_inline_folds.py" in picked  # the always-run reasons come first


def test_a_change_under_every_test_samples_the_suite(tree) -> None:
    picked = pick(tree, "tests/conftest.py", budget=5.0)
    assert set(picked.values()) == {"scans", "sample"}
    assert len(picked) == 5


def test_no_change_picks_nothing(tree) -> None:
    assert pick(tree) == {}


def test_a_season_file_runs_the_check_that_its_lexicon_is_current() -> None:
    """On the repository itself: the lexicon is hashed from every file of the season, and
    no module names `world.json`. It failed pull requests on 9 and 28 Nov and 2 Dec 2026."""
    repository = affected.Tree.load(ROOT)
    durations = json.loads((ROOT / "tests" / "ci_durations.json").read_text(encoding="utf-8"))
    picked, _ = affected.select(["app/data/season/s1/world.json"], repository, durations)
    assert picked["tests/test_wp131_words_and_quotas.py"] == "derived"
    assert sum(durations.get(name, 0.0) for name in picked) <= affected.DEFAULT_BUDGET + 1


def test_the_local_check_picks_the_node_suites_beside_or_naming_a_changed_file(tmp_path: Path) -> None:
    spec = importlib.util.spec_from_file_location("check", ROOT / "scripts" / "check.py")
    assert spec is not None and spec.loader is not None
    check = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(check)
    suites = {
        "lib/day-order.test.js": "// the order is written once\n",
        "lib/copy.test.js": "const css = read('styles/site.css');\n",
        "components/seal/seal.test.js": "// renders the seal\n",
        "scripts/build.test.mjs": "// the build script\n",
    }
    for name, text in suites.items():
        path = tmp_path / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")
    assert check.node_tests(["web-frontend/lib/day-order.ts"], tmp_path) == ["lib/day-order.test.js"]
    assert check.node_tests(["web-frontend/styles/site.css"], tmp_path) == ["lib/copy.test.js"]
    assert check.node_tests(["web-frontend/scripts/build.test.mjs"], tmp_path) == ["scripts/build.test.mjs"]
    assert check.node_tests(["app/services/forge.py"], tmp_path) == []
