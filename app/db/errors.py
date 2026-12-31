"""What a database error may say: which rule was broken, never which values broke it.

PostgreSQL answers «Key (email)=(…) already exists» or «Failing row contains (…)», and
SQLAlchemy adds the parameters. An error travels: into the log, the error tracker, a stored
reason. So the values are taken out where it is raised.
"""
from __future__ import annotations

import re
from typing import Any

from sqlalchemy import event
from sqlalchemy.engine import Engine

#: In quotes PostgreSQL names things of the schema, and repeats what it was given («invalid
#: input syntax for type uuid: "…"», «time zone "…" not recognized»). Only what it calls by
#: one of these words is a thing; from any other quote to the last one it may be a value.
_QUOTED = re.compile(
    r'\b(?:constraint|relation|table|column|index|type|function|schema|sequence|database|user|role|parameter|server at|socket)'
    r' "[^"]*"|".*"',
    re.DOTALL,
)


def _without_values(original: BaseException) -> str:
    text = str(original)
    if not isinstance(original, _driver_error()):
        # raised while the parameters were being prepared: the text may be the parameter
        return text if isinstance(original, TypeError) else f"{len(text)} characters not shown"
    # What was given may itself have several lines; after it come DETAIL, CONTEXT and the statement.
    said = _QUOTED.sub(lambda found: '"…"' if found[0].startswith('"') else found[0], text).split("\n", 1)[0].strip()
    code = getattr(original, "pgcode", None)
    return f"{said} [{code}]" if code else said


def _driver_error() -> tuple[type[BaseException], ...]:
    import sqlite3

    try:
        import psycopg2
    except ImportError:  # pragma: no cover - the driver of the app
        return (sqlite3.Error,)
    return (psycopg2.Error, sqlite3.Error)


def keep_values_out_of_errors(engine: Engine) -> Engine:
    """Every error of this engine names its kind, code and constraint, and no value."""

    @event.listens_for(engine, "handle_error")
    def _take_out(context: Any) -> None:
        original, wrapped = context.original_exception, context.sqlalchemy_exception
        said = _without_values(original)
        original.args = (said,)
        if wrapped is not None:
            kind = type(original)
            wrapped.args = (f"({kind.__module__}.{kind.__name__}) {said}",)

    return engine


__all__ = ["keep_values_out_of_errors"]
