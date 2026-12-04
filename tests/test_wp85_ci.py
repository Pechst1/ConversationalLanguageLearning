"""WP-85: CI runs every suite, and a new suite cannot be left out of it.

Before WP-85 each node suite had to be added to `package.json` *and* listed in
`ci.yml` by hand; a dozen were in neither list's intersection and never ran in
CI. `npm test` now globs every suite, and these tests pin the glob against the
files on disk.
"""
from __future__ import annotations

import fnmatch
import json
import shlex
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / "web-frontend"
WORKFLOW = ROOT / ".github" / "workflows" / "ci.yml"


def _test_globs() -> list[str]:
    script = json.loads((WEB / "package.json").read_text(encoding="utf-8"))["scripts"]["test"]
    argv = shlex.split(script)
    assert argv[:2] == ["node", "--test"], script
    return argv[2:]


def _matches(path: str, pattern: str) -> bool:
    # `node --test` globs: `**/` may match zero directories.
    return fnmatch.fnmatch(path, pattern) or fnmatch.fnmatch(path, pattern.replace("**/", ""))


def test_npm_test_covers_every_node_suite_on_disk() -> None:
    globs = _test_globs()
    suites = [
        path.relative_to(WEB).as_posix()
        for folder in ("lib", "components", "scripts")
        for path in (WEB / folder).rglob("*.test.*")
        if path.suffix in {".js", ".mjs"} and "node_modules" not in path.parts
    ]
    assert len(suites) > 30
    missed = [suite for suite in suites if not any(_matches(suite, g) for g in globs)]
    assert missed == [], f"node suites npm test would skip: {missed}"


def test_the_workflow_parses_and_every_job_can_fail_the_run() -> None:
    workflow = yaml.safe_load(WORKFLOW.read_text(encoding="utf-8"))
    jobs = workflow["jobs"]
    assert {"backend", "postgres", "frontend", "docker"} <= set(jobs)
    for name, job in jobs.items():
        assert "continue-on-error" not in job, name
        for step in job.get("steps", []):
            assert not step.get("continue-on-error"), (name, step.get("name"))


DRAFT_ONLY = "github.event_name == 'pull_request' && github.event.pull_request.draft"
NOT_ON_A_DRAFT = "github.event_name != 'pull_request' || !github.event.pull_request.draft"


def test_a_draft_plays_the_quick_checks_and_ready_plays_everything() -> None:
    """A draft gets two jobs (about five minutes); marking it ready starts the full run.
    Nothing merges on the quick checks alone: GitHub refuses to merge a draft, and the
    run that `ready_for_review` starts is the full one."""
    workflow = yaml.safe_load(WORKFLOW.read_text(encoding="utf-8"))
    triggers = workflow.get("on", workflow.get(True))
    assert "ready_for_review" in triggers["pull_request"]["types"]
    assert {"opened", "synchronize", "reopened"} <= set(triggers["pull_request"]["types"])
    jobs = workflow["jobs"]
    quick = {name for name, job in jobs.items() if job.get("if") == DRAFT_ONLY}
    assert quick == {"quick-backend", "quick-frontend"}
    for name, job in jobs.items():
        if name in quick or name == "publish":  # publish: a tag only
            continue
        assert NOT_ON_A_DRAFT in " ".join(job["if"].split()), name
    # A push to main is no pull request, so every full job still gates the deploy.
    assert "push" in triggers and triggers["push"]["branches"] == ["main"]


def test_the_quick_backend_job_runs_the_selection_and_the_free_gates() -> None:
    job = yaml.safe_load(WORKFLOW.read_text(encoding="utf-8"))["jobs"]["quick-backend"]
    runs = "\n".join(step.get("run", "") for step in job["steps"])
    for command in ("ruff check .", "scripts/gold_transcripts.py check", "scripts/ci_affected_tests.py --stdin"):
        assert command in runs, command
    # The merge commit's first parent is the base branch: two commits must be fetched.
    assert job["steps"][0]["with"]["fetch-depth"] == 2
    frontend = yaml.safe_load(WORKFLOW.read_text(encoding="utf-8"))["jobs"]["quick-frontend"]
    checks = "\n".join(step.get("run", "") for step in frontend["steps"])
    for command in ("npx tsc --noEmit -p .", "npm run lint", "npm run types:check", "npm run cast:check", "npm test"):
        assert command in checks, command


def test_ci_runs_the_suites_and_the_type_check() -> None:
    text = WORKFLOW.read_text(encoding="utf-8")
    assert "npm test" in text
    assert "npx tsc --noEmit -p ." in text
    assert "ruff check ." in text
    # The backend run prints its count: a single -q, and pyproject adds none.
    assert "pytest -q -n auto --dist loadfile" in text
    pyproject = (ROOT / "pyproject.toml").read_text(encoding="utf-8")
    assert 'addopts = "-ra"' in pyproject


def test_the_postgres_job_runs_the_row_lock_drivers_on_a_throwaway_database() -> None:
    job = yaml.safe_load(WORKFLOW.read_text(encoding="utf-8"))["jobs"]["postgres"]
    runs = "\n".join(step.get("run", "") for step in job["steps"])
    for command in (
        "alembic downgrade base",
        "scripts/verify_story_engine_pg.py",
        "scripts/verify_journey_drain.py",
        "test_best_effort_on_real_postgres",
        "test_every_query_executes_against_a_real_database",
    ):
        assert command in runs, command
    # The drivers refuse the owner's database name; CI must not use it.
    assert "language_learning" not in job["env"]["DATABASE_URL"]


def test_the_backend_shards_cover_every_test_file_exactly_once() -> None:
    import importlib.util

    spec = importlib.util.spec_from_file_location("ci_test_shard", ROOT / "scripts" / "ci_test_shard.py")
    module = importlib.util.module_from_spec(spec)
    assert spec.loader is not None
    spec.loader.exec_module(module)
    shards = module.shards(4)
    dealt = [path for shard in shards for path in shard]
    assert sorted(dealt) == sorted(str(path) for path in module.test_files())
    assert len(dealt) == len(set(dealt)) and all(shards)
    job = yaml.safe_load(WORKFLOW.read_text(encoding="utf-8"))["jobs"]["backend"]
    assert job["strategy"]["matrix"]["shard"] == [1, 2, 3, 4]
