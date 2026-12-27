"""gpt-5-mini retires on 2026-12-11; its replacement (gpt-6-luna) is a reasoning model too.

Three callers set ``reasoning_effort`` only for names starting with ``gpt-5``: on a
gpt-6 model they sent none, and the model reasoned at its default, slower and dearer.
"""

from __future__ import annotations

import pytest

from app.services.llm_service import (
    fast_reply_effort,
    openai_reasoning_effort,
    takes_reasoning_effort,
)


@pytest.mark.parametrize(
    "model, expected",
    [("gpt-5-mini", True), ("gpt-6-luna", True), ("gpt-6.1-sol", True), ("gpt-4o", False), ("claude-haiku-5-5", False), (None, False)],
)
def test_the_reasoning_models_are_the_gpt_5_and_gpt_6_families(model, expected):
    assert takes_reasoning_effort(model) is expected


def test_minimal_effort_on_gpt_6_is_sent_as_none():
    assert openai_reasoning_effort("gpt-6-luna", "minimal") == "none"
    assert openai_reasoning_effort("gpt-5-mini", "minimal") == "minimal"


def test_no_caller_tests_the_gpt_5_prefix_by_hand():
    from pathlib import Path

    root = Path(__file__).resolve().parents[1] / "app"
    offenders = [
        str(path.relative_to(root))
        for path in root.rglob("*.py")
        if 'startswith("gpt-5")' in path.read_text(encoding="utf-8")
    ]
    assert offenders == [], f"use llm_service.takes_reasoning_effort: {offenders}"


def test_the_story_judge_imports_without_the_app_settings():
    import os
    import subprocess
    import sys
    from pathlib import Path

    root = Path(__file__).resolve().parents[1]
    env = {key: value for key, value in os.environ.items() if key != "SECRET_KEY"}
    env["PYTHONPATH"] = str(root)
    done = subprocess.run(
        [sys.executable, "-c", "import app.services.season.story_judge"],
        cwd=root / "tests",
        env=env,
        capture_output=True,
        text=True,
    )
    assert done.returncode == 0, done.stderr[-600:]


#: OpenAI's shutdown list, read on 2026-12-26: gone on 11 December 2026, or going on
#: 14 January 2027 (the gpt-4 family) and 1 April 2027.
RETIRING_TEXT_MODELS = (
    "gpt-3.5-turbo", "gpt-4o", "gpt-4o-mini", "gpt-4.1", "gpt-4.1-mini", "o3",
    "gpt-5", "gpt-5-mini", "gpt-5-nano", "gpt-5.1", "gpt-5.4-nano",
)


def test_no_default_and_no_deployment_setting_names_a_retiring_text_model():
    from pathlib import Path

    import yaml

    from app.config import Settings

    root = Path(__file__).resolve().parents[1]
    named = {name: field.default for name, field in Settings.model_fields.items()}
    for service in yaml.safe_load((root / "render.yaml").read_text(encoding="utf-8"))["services"]:
        named |= {f"render.yaml {service['name']} {var['key']}": var.get("value") for var in service.get("envVars", []) if "key" in var}
    for example in (".env.example", ".env.prod.example"):
        for line in (root / example).read_text(encoding="utf-8").splitlines():
            key, sep, value = line.lstrip("# ").partition("=")
            if sep:
                named[f"{example} {key}"] = value.strip()
    assert {name: value for name, value in named.items() if value in RETIRING_TEXT_MODELS} == {}


def test_a_quick_reply_is_not_spent_on_reasoning():
    assert fast_reply_effort("gpt-6-luna") == {"reasoning_effort": "minimal"}
    assert fast_reply_effort("claude-haiku-5-5") == {}


def test_every_call_on_the_fast_model_says_how_little_to_reason():
    """At its default effort a reasoning model spends a 24- to 260-token limit before the first word."""

    from pathlib import Path

    services = Path(__file__).resolve().parents[1] / "app" / "services"
    for name, calls in (("missions.py", 4), ("serial.py", 1)):
        text = (services / name).read_text(encoding="utf-8")
        assert text.count("model=settings.OPENAI_MISSION_FAST_MODEL") == calls
        assert text.count("fast_reply_effort(settings.OPENAI_MISSION_FAST_MODEL)") == calls
