"""The French model's download is tried again, and a download that never works still fails."""
from __future__ import annotations

import os
import subprocess
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / "scripts" / "install_spacy_model.sh"


def _run(tmp_path: Path, *, failures: int) -> tuple[subprocess.CompletedProcess[str], int]:
    """Run the script with a Python that fails ``failures`` times; return the result and the number of tries."""

    calls = tmp_path / "calls"
    python = tmp_path / "python"
    python.write_text(
        f'#!/bin/sh\necho "$*" >> "{calls}"\n[ "$(wc -l < "{calls}")" -gt {failures} ]\n', encoding="utf-8"
    )
    python.chmod(0o755)
    done = subprocess.run(  # noqa: S603
        ["/bin/sh", str(SCRIPT)],
        env={**os.environ, "PYTHON": str(python), "SPACY_MODEL_PAUSE": "0"},
        capture_output=True,
        text=True,
        timeout=30,
        check=False,
    )
    tries = calls.read_text(encoding="utf-8").splitlines()
    assert set(tries) == {"-m spacy download fr_core_news_sm"}
    return done, len(tries)


@pytest.mark.parametrize("failures", [0, 1, 4])
def test_a_download_that_works_in_the_end_is_a_success(tmp_path: Path, failures: int) -> None:
    done, tries = _run(tmp_path, failures=failures)
    assert (done.returncode, tries) == (0, failures + 1)


def test_a_download_that_never_works_stops_the_build(tmp_path: Path) -> None:
    done, tries = _run(tmp_path, failures=99)
    assert (done.returncode, tries) == (1, 5)
    assert "giving up" in done.stderr


def test_every_build_goes_through_the_script() -> None:
    builds = [ROOT / "Dockerfile", ROOT / "scripts/loop/setup_env.sh", *(ROOT / ".github/workflows").glob("*.yml")]
    bare = [path.name for path in builds if "spacy download" in path.read_text(encoding="utf-8")]
    assert not bare, f"use scripts/install_spacy_model.sh: {bare}"
    using = {path.name for path in builds if "install_spacy_model.sh" in path.read_text(encoding="utf-8")}
    assert using == {"Dockerfile", "setup_env.sh", "ci.yml", "walk.yml"}
