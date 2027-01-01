"""What the app says when a setting is missing or wrong: the name of the setting, nothing else.

Every value here is invented. The subprocess starts without a ``.env`` and with an empty
environment, so nothing of the machine it runs on can be in the message either.
"""
from __future__ import annotations

import subprocess
import sys
from configparser import ConfigParser
from pathlib import Path

import pytest
from pydantic import ValidationError

from app.config import Settings
from app.core.observability import scrub_text

ROOT = Path(__file__).resolve().parent.parent

#: Invented. Each one begins and ends recognisably, because a message shortens in the middle.
INVENTED = {
    "OPENAI_API_KEY": "sk-proj-inventedkeyfortests-openai-tail",
    "ANTHROPIC_API_KEY": "sk-ant-inventedkeyfortests-anthropic-tail",
    "SMTP_PASSWORD": "inventedmailpassword-tail",
    "DATABASE_URL": "postgresql+psycopg2://inventeduser:inventedpassword@db.invalid:5432/nowhere",
}
PIECES = ("sk-", "invented", "tail", "db.invalid", "input_value")


def _start(tmp_path: Path, env: dict[str, str]) -> subprocess.CompletedProcess:
    """Import the settings as a process start does, with no ``.env`` in reach."""

    copy = tmp_path / "app"
    copy.mkdir()
    (copy / "__init__.py").write_text("")
    (copy / "config.py").write_text((ROOT / "app" / "config.py").read_text(encoding="utf-8"), encoding="utf-8")
    return subprocess.run(  # noqa: S603 - our own interpreter and our own code
        [sys.executable, "-c", "import app.config"],
        cwd=tmp_path,
        env={"PATH": "", "PYTHONPATH": str(tmp_path), **env},
        capture_output=True,
        text=True,
        timeout=60,
    )


def _says_no_value(text: str) -> None:
    for piece in PIECES:
        assert piece not in text, f"{piece!r} is in the message"


def test_a_start_without_a_required_setting_names_it_and_nothing_else(tmp_path: Path) -> None:
    done = _start(tmp_path, INVENTED)
    said = done.stdout + done.stderr
    assert done.returncode != 0
    assert "SECRET_KEY" in said and "missing" in said
    _says_no_value(said)


def test_a_start_with_a_wrong_setting_names_it_and_nothing_else(tmp_path: Path) -> None:
    env = {**INVENTED, "SECRET_KEY": "invented-secret-tail", "SMTP_PORT": "invented-port-tail",
           "DATABASE_URL": "inventedpassword-but-no-url"}
    done = _start(tmp_path, env)
    said = done.stdout + done.stderr
    assert done.returncode != 0
    assert "SMTP_PORT" in said and "DATABASE_URL" in said and "not valid" in said
    _says_no_value(said)


def test_a_list_that_cannot_be_read_names_the_setting_and_nothing_else(tmp_path: Path) -> None:
    done = _start(tmp_path, {**INVENTED, "SECRET_KEY": "invented-secret-tail", "BACKEND_CORS_ORIGINS": "[invented-tail"})
    said = done.stdout + done.stderr
    assert done.returncode != 0
    assert "BACKEND_CORS_ORIGINS" in said
    _says_no_value(said)


def test_the_error_itself_carries_no_value_either() -> None:
    """A reporter reads the error, not only its text: its details and what it came from are clean too."""

    with pytest.raises(ValidationError) as caught:
        Settings(SECRET_KEY="invented-secret-tail", SMTP_PORT="invented-port-tail",
                 ATELIER_GOLD_MODE="invented-mode-tail", OPENAI_API_KEY=INVENTED["OPENAI_API_KEY"])
    error = caught.value
    assert {row["loc"] for row in error.errors()} == {("SMTP_PORT",), ("ATELIER_GOLD_MODE",)}
    _says_no_value(repr(error.errors()) + str(error) + error.json())
    assert error.__cause__ is None and error.__context__ is None


def test_a_line_of_the_log_shows_no_key_and_no_password_of_an_address() -> None:
    line = scrub_text(
        "Incorrect API key provided: sk-inven***********tail. redis://inventeduser:inventedpass@cache:6379/0 refused"
    )
    _says_no_value(line)
    assert "Incorrect API key provided" in line and "cache:6379/0 refused" in line
    assert scrub_text("a task-based risk-free ask-me-later") == "a task-based risk-free ask-me-later"


def test_the_migrations_take_an_address_with_a_percent_sign() -> None:
    """A percent sign in a password must not stop the start with a message that repeats the address."""

    source = (ROOT / "alembic" / "env.py").read_text(encoding="utf-8")
    assert 'str(settings.DATABASE_URL).replace("%", "%%")' in source
    parser = ConfigParser()
    address = "postgresql://inventeduser:invented%21tail@db.invalid/nowhere"
    parser.read_dict({"alembic": {}})
    parser.set("alembic", "sqlalchemy.url", address.replace("%", "%%"))
    assert parser.get("alembic", "sqlalchemy.url") == address
