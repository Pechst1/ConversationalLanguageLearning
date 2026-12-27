"""The French model's download is tried again, and a download that never works still fails."""
from __future__ import annotations

import os
import re
import subprocess
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / "scripts" / "install_spacy_model.sh"
ACTION = ROOT / ".github/actions/spacy-model/action.yml"
VERSION = re.search(r"^VERSION=(\S+)$", SCRIPT.read_text(encoding="utf-8"), re.M).group(1)  # type: ignore[union-attr]
WHEEL = f"fr_core_news_sm-{VERSION}-py3-none-any.whl"

#: Stands in for Python: `pip download` fails the first FAILURES times and then writes
#: the wheel; `pip install` fails on a wheel that is not the one it wrote.
FAKE_PYTHON = """#!/bin/sh
echo "$3 $*" >> "$LOG"
for last; do :; done
if [ "$3" = install ]; then grep -q good "$last"; exit; fi
[ "$(grep -c '^download' "$LOG")" -gt "$FAILURES" ] || exit 1
while [ "$1" != -d ]; do shift; done
echo good > "$2/${last##*/}"
"""


def _run(
    tmp_path: Path, *, failures: int, keep: Path | None = None
) -> tuple[subprocess.CompletedProcess[str], list[str], list[str]]:
    """Run the script with a download that fails ``failures`` times: the result, the pip calls, the pauses.

    ``sleep`` is a stand-in too: it writes its seconds down and returns at once."""

    log, pauses, temporary = tmp_path / "calls", tmp_path / "pauses", tmp_path / "tmp"
    pauses.touch()
    temporary.mkdir()
    for name, text in {"sleep": f'#!/bin/sh\necho "$*" >> "{pauses}"\n', "python": FAKE_PYTHON}.items():
        (tmp_path / name).write_text(text, encoding="utf-8")
        (tmp_path / name).chmod(0o755)
    env = {key: value for key, value in os.environ.items() if key != "SPACY_MODEL_DIR"}
    env |= {
        "PYTHON": str(tmp_path / "python"),
        "PATH": f"{tmp_path}:{os.environ['PATH']}",
        "TMPDIR": str(temporary),
        "LOG": str(log),
        "FAILURES": str(failures),
    }
    if keep is not None:
        env["SPACY_MODEL_DIR"] = str(keep)
    done = subprocess.run(  # noqa: S603
        ["/bin/sh", str(SCRIPT)], env=env, capture_output=True, text=True, timeout=30, check=False
    )
    assert not list(temporary.iterdir()), "the script leaves its own folder behind"
    calls = [line.split()[0] for line in log.read_text(encoding="utf-8").splitlines()]
    return done, calls, pauses.read_text(encoding="utf-8").split()


def _folder(path: Path) -> Path:
    path.mkdir()
    return path


@pytest.mark.parametrize("failures", [0, 1, 4])
def test_a_download_that_works_in_the_end_is_a_success(tmp_path: Path, failures: int) -> None:
    done, calls, pauses = _run(tmp_path, failures=failures)
    assert (done.returncode, calls) == (0, ["download"] * (failures + 1) + ["install"])
    assert pauses == ["10", "20", "40", "80"][:failures]


def test_a_download_that_never_works_stops_the_build(tmp_path: Path) -> None:
    done, calls, pauses = _run(tmp_path, failures=99)
    assert (done.returncode, calls) == (1, ["download"] * 5)
    assert pauses == ["10", "20", "40", "80"]
    assert "giving up" in done.stderr


def test_a_kept_wheel_needs_no_download(tmp_path: Path) -> None:
    keep = _folder(tmp_path / "keep")
    assert _run(_folder(tmp_path / "first"), failures=0, keep=keep)[0].returncode == 0
    done, calls, pauses = _run(tmp_path, failures=99, keep=keep)
    assert (done.returncode, calls, pauses) == (0, ["install"], [])


def test_a_broken_kept_wheel_is_fetched_again(tmp_path: Path) -> None:
    keep = _folder(tmp_path / "keep")
    (keep / WHEEL).write_text("half a file", encoding="utf-8")
    done, calls, _ = _run(tmp_path, failures=0, keep=keep)
    assert (done.returncode, calls) == (0, ["install", "download", "install"])


def test_the_model_fits_the_pinned_spacy() -> None:
    """Nobody asks spaCy's table any more, so a new spaCy needs its model's version here."""

    pinned = re.search(r"^spacy==(\S+)$", (ROOT / "constraints.txt").read_text(encoding="utf-8"), re.M)
    assert pinned is not None
    assert VERSION.split(".")[:2] == pinned.group(1).split(".")[:2]


def test_every_build_goes_through_the_script() -> None:
    workflows = list((ROOT / ".github/workflows").glob("*.yml"))
    builds = [ROOT / "Dockerfile", ROOT / "scripts/loop/setup_env.sh", ACTION, *workflows]
    texts = {path.name: path.read_text(encoding="utf-8") for path in builds}
    bare = [name for name, text in texts.items() if "spacy download" in text]
    assert not bare, f"use scripts/install_spacy_model.sh: {bare}"
    assert {name for name, text in texts.items() if "install_spacy_model.sh" in text} == {
        "Dockerfile",
        "setup_env.sh",
        "action.yml",
    }
    # In a workflow every backend install is followed by the action, which keeps the wheel.
    installs = {name: text.count("pip install -c constraints.txt -e .[dev]") for name, text in texts.items()}
    actions = {name: text.count("uses: ./.github/actions/spacy-model") for name, text in texts.items()}
    assert {name: n for name, n in actions.items() if n} == {"ci.yml": 4, "walk.yml": 1}
    assert all(actions[path.name] == installs[path.name] for path in workflows)
