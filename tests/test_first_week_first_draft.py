"""The night writer's first draft should pass the critic (first-week walk, 4 Dec 2026).

On the walk the critic accepted 1 of 30 first drafts. The writer was not told what the
critic refuses for (a second question inside a panel, lines that exist to carry a form,
yesterday's obstacle and the learner's earlier words off the page); the critic asked a
rewrite to stage the hook on a page that must end on the lead's question; every day's
complication restated the last one, so the dead radiator was demanded three days running;
and a missing callback counted as a contradiction of the learner's choices, which is never
served, so the ticket day ended with nothing. These pin the fixes, none of which calls a
model (``scripts/night_replay.py`` measures them on the walk's own days).
"""

from __future__ import annotations

import importlib.util
from pathlib import Path

from app.services import story_split
from app.services.season import director
from app.services.season import runtime as season_runtime
from app.services.season.canon_guards import STORYTELLING, review_class
from app.services.season.format import load_season
from tests.test_story_split import _context, _plan

# ---------------------------------------------------------------------------
# The hook belongs after the day's ending
# ---------------------------------------------------------------------------


def test_a_rewrite_is_never_sent_after_the_hook():
    issues = [
        "Stage tomorrow’s journalist visit as a grounded closing hook rather than leaving it only in the checklist.",
        "Give Lila one plain question and make the task match it.",
        "Terminez sur une raison concrète de revenir demain, en faisant entrer la journaliste sur la page.",
        "Show the dead radiator still in the way and someone dealing with it.",
    ]
    assert director.rewrite_issues(issues) == [
        "Give Lila one plain question and make the task match it.",
        "Show the dead radiator still in the way and someone dealing with it.",
    ]
    assert director.rewrite_issues(None) == []


def test_the_critic_reads_the_hook_off_the_page_and_scores_it_only():
    prompt = director.STORY_CRITIC
    assert "the hook is never staged in the panels" in prompt
    assert "never one that asks to put the\nhook, tomorrow or the learner's reply on the page" in prompt
    assert "hook" not in director.VERDICT_ITEMS


def test_the_question_is_the_one_asked_after_the_last_panel():
    prompt = director.STORY_CRITIC
    assert "learner_turn.character_asks_fr, asked after" in prompt
    assert "never inside one" in prompt


# ---------------------------------------------------------------------------
# A missing callback is a story fault, not a contradiction
# ---------------------------------------------------------------------------


def test_a_missing_callback_is_read_under_remembers_and_stays_servable():
    prompt = director.STORY_CRITIC
    honours = prompt.split("- honours_choices:")[1].split("- obstacle_faced:")[0]
    remembers = prompt.split("- remembers:")[1]
    assert "callback" not in honours
    assert "today.callback is set" in remembers
    # A page refused for ``remembers`` alone is a storytelling refusal: the night may
    # still serve its first draft (WP-114), never lose the day.
    review = director.StoryReview(meaningful_change=True, remembers=False, issues=["Stage Marin's callback."])
    assert not director.review_verdict(review)
    assert review_class(review) == STORYTELLING


# ---------------------------------------------------------------------------
# An obstacle is faced once
# ---------------------------------------------------------------------------


def test_a_complication_drops_what_it_carries_over_from_the_obstacle_it_faced():
    faced = "The radiator is still dead, and the ticket date must be chosen before Wednesday."
    assert (
        director.fresh_complication("A journalist is coming to Le Mistral tomorrow, and the radiator is still dead.", faced)
        == "A journalist is coming to Le Mistral tomorrow."
    )
    assert director.fresh_complication("The radiator is still dead.", faced) == ""
    new = "Romy wants to see the three cafés again."
    assert director.fresh_complication(new, faced) == new
    assert director.fresh_complication(new, None) == new


def _settle(complication: str, state: dict) -> dict:
    ctx = {
        "id": "s1",
        "kind": "gap",
        "position": {"segment": "g1", "day_in_segment": 3},
        "checklist": {"premise_id": "le_billet", "complication": complication},
    }
    return season_runtime._settle_gap(load_season("s1"), state, ctx, {"outcome": "met"}, event_id="e3", day=5)


def test_tomorrow_faces_only_what_is_new_today():
    state = {
        "id": "s1",
        "obstacle": {"gap": "g1", "text": "The radiator is still dead, and the ticket date must be chosen.", "day": 4},
    }
    settled = _settle("A journalist is coming tomorrow, and the radiator is still dead.", state)
    assert settled["obstacle"]["text"] == "A journalist is coming tomorrow."
    carried = _settle("The radiator is still dead.", state)
    assert "obstacle" not in carried, "faced today, the radiator is not tomorrow's obstacle again"


# ---------------------------------------------------------------------------
# The writer is told what the page is checked for, with today's values
# ---------------------------------------------------------------------------

CALLBACK = {
    "id": "cb_ev_1",
    "character": "lila_bonnet",
    "instruction": "Show that this still holds and that it changed something today, through the character: «On va au Mistral ?»",
    "source_event": "ev_1",
}


def _day(**today) -> dict:
    context = _context(**today)
    context["season_script"]["brief"]["registers"] = {"lila_bonnet": "tu"}
    context["learner"] = {"address": "neutral"}
    return context


def test_the_planner_reads_the_critic_s_rules_with_today_s_values():
    context = _day(
        open_obstacle="The radiator is still dead.",
        callback=CALLBACK,
        agreements=["The learner went along with what Lila asked of them."],
    )
    checked = story_split.planner_payload(context, [])["brief"]["today"]["checked"]
    text = " ".join(checked)
    assert "one plain question, once, at the end" in text and "one question mark" in text and "«…, non ?»" in text
    assert "A date, a weekday or an hour is on the page only as the brief gives it" in text
    assert "nobody announces their age, lists what is in the room" in text
    assert "«The radiator is still dead.»" in text and "is not today's complication again" in text
    assert "lila_bonnet is on the page and shows, by what they do today, that it still holds" in text and "(callback_id «cb_ev_1»)" in text
    assert "The learner went along with what Lila asked of them." in text
    author = " ".join(story_split.author_payload(context, _plan(callback_id="cb_ev_1"), [])["today"])
    assert "lila_bonnet asks the learner one plain question" in author
    assert "callback_id" not in author, "the author is told the callback, not its id"


def test_a_plain_day_carries_only_the_rules_of_every_page():
    checked = story_split.planner_payload(_day(), [])["brief"]["today"]["checked"]
    assert len(checked) == 3
    later_act = {**_day(open_obstacle="x"), "act": {"role": "soir"}}
    assert story_split.story_checks(later_act) == [], "a later act has its own rules"


def test_a_plan_that_stages_today_s_agreed_callback_hands_it_to_the_author_and_the_page():
    context = _day(callback=CALLBACK)
    assert story_split.staged_callback(context, "cb_ev_1") == CALLBACK
    assert story_split.staged_callback(context, "ev_1") == CALLBACK
    assert story_split.staged_callback(context, "nope") is None
    assert story_split.author_payload(context, _plan(callback_id="cb_ev_1"), [])["plan"]["callback"] == CALLBACK
    plan = _plan(callback_id="cb_ev_1")
    text = story_split.PageText.model_validate(
        {
            "title_fr": "Lila au Mistral",
            "premise_fr": "Lila attend.",
            "panels": [{"visual_direction": "Lila.", "dialogue": []}, {"visual_direction": "Lila sourit.", "dialogue": []}],
            "opening_line_fr": "On y va ?",
            "suggested_response_fr": "Oui.",
        }
    )
    page = story_split.assemble({**context, "chapter": {"title_fr": "x", "dramatic_question": "y", "possible_developments": ["a", "b"]}}, plan, text, None)
    assert page["callback_ref"] == "cb_ev_1" and page["callback_fr"].startswith("Show that this still holds")


# ---------------------------------------------------------------------------
# The replay's rewind
# ---------------------------------------------------------------------------


def _replay():
    path = Path(__file__).resolve().parents[1] / "scripts" / "night_replay.py"
    spec = importlib.util.spec_from_file_location("night_replay", path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def test_the_replay_rewinds_a_thread_to_the_evening_before_a_day():
    day2, day3 = "journey:aaa:story", "journey:bbb:story"
    state = {
        "living_story": {
            "recent_situations": [{"title_fr": "t1"}, {"title_fr": "g1.1"}, {"title_fr": "g1.2"}],
            "events": [{"id": day2, "date": "2026-12-06"}, {"id": day3, "date": "2026-12-07"}],
            "teasers": [{"date": "2026-12-06", "text_fr": "hier"}, {"date": "2026-12-07", "text_fr": "demain"}],
            "memory": {
                "days": [day2, day3],
                "open": [{"id": "open:3:0", "status": "answered", "closed_by": day3, "closed_day": 4}],
                "said": [{"day": 3, "event_id": day2}, {"day": 4, "event_id": day3}],
            },
            "chapter": {"id": "c", "resolved": True, "resolved_by": day3},
            "season_script": {
                "id": "s1",
                "flags": {"user.return_ticket": "23 décembre", "s1.key_with": "toi"},
                "learner_set": {"user.return_ticket": "g1"},
                "played": [
                    {"key": "t1.a", "date": None, "segment": "t1", "event_id": "season_jump:t1.a", "season_day": 1},
                    {"key": "g1.1", "date": "2026-12-06", "segment": "g1", "event_id": day2, "season_day": 2},
                    {"key": "g1.2", "date": "2026-12-07", "segment": "g1", "event_id": day3, "season_day": 3},
                ],
                "premises": [{"gap": "g1", "premise": "a", "day": 2, "event_id": day2}, {"gap": "g1", "premise": "b", "day": 3, "event_id": day3}],
                "agency": {"events": [{"event_id": "ev_2", "source_turn": f"{day3}:0"}], "flags": {"notes": {"ev_2": {}}}},
                "obstacle": {"gap": "g1", "text": "later", "day": 3},
            },
        }
    }
    rewound = _replay().rewind_state(state, "g1.2", yesterday_complication="The radiator is dead.", settled_on={"user.return_ticket": 3})
    live = rewound["living_story"]
    season = live["season_script"]
    assert [row["key"] for row in season["played"]] == ["t1.a", "g1.1"]
    assert [row["premise"] for row in season["premises"]] == ["a"]
    assert season["obstacle"]["text"] == "The radiator is dead."
    assert "user.return_ticket" not in season["flags"] and season["flags"]["s1.key_with"] == "toi"
    assert season["agency"]["events"] == [] and season["agency"]["flags"]["notes"] == {}
    assert [row["id"] for row in live["events"]] == [day2]
    assert live["memory"]["days"] == [day2] and live["memory"]["open"][0]["status"] == "open"
    assert [row["day"] for row in live["memory"]["said"]] == [3]
    assert live["recent_situations"] == [{"title_fr": "t1"}, {"title_fr": "g1.1"}]
    assert live["next_teaser"]["text_fr"] == "hier"
    assert live["chapter"]["resolved"] is False
    assert state["living_story"]["season_script"]["obstacle"]["text"] == "later", "the stored state is not touched"
    assert _replay().rewind_state(state, "g1.3") == state, "a day not played yet is the thread as it is"


# ---------------------------------------------------------------------------
# What is not true yet is not a choice to honour
# ---------------------------------------------------------------------------


def test_a_gap_day_is_not_held_to_the_season_s_end():
    season = load_season("s1")
    flags = {
        "s1.key_with": "toi",
        "user.return_ticket": "mercredi 18 novembre",
        "s1.ending": "laisser_partir",
        "s1.painting": "lost",
        "s1.flat_decision": "sell",
        "s1.fire_photo": "wall",
    }
    kept = director.brief_flags(season, "g1", flags, {"flags": {"s1.key_with": "toi"}})
    assert kept == {"s1.key_with": "toi", "user.return_ticket": "mercredi 18 novembre"}
    assert director.brief_flags(season, "g1", flags, {"flags": {"s1.painting": "with_gus"}})["s1.painting"] == "lost", (
        "a value the learner's play stored is kept"
    )
    assert "s1.fire_photo" in director.brief_flags(season, "g5", flags, {}), "set at T4: true by gap 5"


# ---------------------------------------------------------------------------
# One question, one thing
# ---------------------------------------------------------------------------


def test_a_plan_that_asks_two_things_is_planned_again_before_a_word_of_french():
    two = _plan(task="Romy möchte wissen, wer du bist und was du von Solvel denkst.")
    issue = story_split.plan_issue(two, _context())
    assert issue and "asks two things" in issue
    assert story_split.plan_issue(two, _context(), task_grace=story_split.TASK_WORDS_GRACE) is None, (
        "the last plan of a draw is written, and the critic reads it"
    )
    assert story_split.two_asks("Lila wants to know if you and Marin will come.") is None
    assert story_split.two_asks("Alors, le notaire ? Et ton avion ?")
    # A one-word «Alors ?» leads into the question; the plan's question is read for
    # question marks only (its task says what is asked).
    assert story_split.two_asks("Alors ? Et ton avion, mercredi ?") is None
    plain = _plan(question="So, what did the notary say, and what about your flight?")
    assert story_split.plan_issue(plain, _context()) is None


def test_a_page_whose_question_asks_two_things_is_written_again_on_the_same_plan():
    page = story_split.PageText.model_validate(
        {
            "title_fr": "Romy au Mistral",
            "premise_fr": "Romy attend.",
            "panels": [{"visual_direction": "Romy.", "dialogue": []}, {"visual_direction": "Romy.", "dialogue": []}],
            "opening_line_fr": "Tu es qui ? Et Solvel, tu en penses quoi ?",
            "suggested_response_fr": "Je suis Jonas.",
        }
    )
    assert "ONE question" in story_split.page_question_issue(page)
    assert story_split.page_question_issue(page.model_copy(update={"opening_line_fr": "Tu es qui, toi ?"})) is None
    assert story_split.page_question_issue(page.model_copy(update={"opening_line_fr": "Alors ? Et ton avion ?"})) is None


# ---------------------------------------------------------------------------
# Second round (5 Dec): who asks, the callback's person, and a page that uses its room
# ---------------------------------------------------------------------------


def test_the_task_is_the_lead_s_ask():
    """check-g1.3: the task had the airline agent ask while Lila led (one_plain_question)."""

    agent = _plan(task="Der Mann von der Fluglinie fragt, warum du dein Ticket änderst.")
    issue = story_split.plan_issue(agent, _context())
    assert issue and "names nobody of the cast" in issue and "lila_bonnet" in issue
    marin = _plan(task="Marin möchte wissen, warum du bleibst.")
    assert "names marin_leveque first" in story_split.plan_issue(marin, _context())
    assert story_split.plan_issue(_plan(task="Lila möchte wissen, warum du bleibst."), _context()) is None
    # The last plan a draw may spend is written all the same.
    assert story_split.plan_issue(agent, _context(), task_grace=story_split.TASK_WORDS_GRACE) is None
    assert story_split.cast_names({"world": {"cast": [{"id": "gus", "name": "Augustin « Gus » de Roncourt"}]}}, "gus") == {
        "augustin",
        "gus",
        "roncourt",
    }


def test_today_s_callback_puts_its_person_on_the_page():
    callback = {"id": "cb_ev_1", "character": "marin_leveque", "instruction": "Show that this still holds."}
    context = _context(callback=callback)
    issue = story_split.plan_issue(_plan(), context)
    assert issue and "put marin_leveque in cast" in issue and "«cb_ev_1»" in issue
    staged = _plan(cast=["lila_bonnet", "marin_leveque"], callback_id="cb_ev_1")
    assert story_split.plan_issue(staged, context) is None


def test_the_author_is_told_the_page_s_room_and_the_day_s_second_thing():
    a1 = story_split.author_system({"level": "A1", "season_script": {"brief": {"level": director.level_shape("A1")}}})
    assert "- 5-6 panels." in a1 and "about 130 to 170 words" in a1 and "up to three lines of dialogue" in a1
    assert "everyone in plan.cast speaks, at least twice" in a1 and "«Ça me fait plaisir»" in a1
    # Fuller pages put more questions in the panels; the critic read them as the learner's.
    assert "a question names the person on the page it is put to" in a1
    assert "answers something on the page just before it, or it stays out" in a1
    a2 = story_split.author_system({"level": "A2", "season_script": {"brief": {"level": director.level_shape("A2")}}})
    assert "about 180 to 250 words" in a2
    context = _context(beat={"before": "b", "after": "a", "also": "Lila grades the call: «Douze sur vingt.»"})
    plan = story_split.author_payload(context, _plan(), [])["plan"]
    assert plan["also"] == "Lila grades the call: «Douze sur vingt.»"
    assert "also" not in story_split.author_payload(_context(), _plan(), [])["plan"]
    assert "11. A day is full." in story_split.PLANNER and "3 or 4 at le_mistral" in story_split.PLANNER


def test_a_page_that_leaves_out_the_new_chapter_is_written_again():
    page = story_split.PageText.model_validate(
        {
            "title_fr": "Lila au téléphone",
            "premise_fr": "Lila appelle.",
            "panels": [{"visual_direction": "Lila.", "dialogue": []}, {"visual_direction": "Lila.", "dialogue": []}],
            "opening_line_fr": "Pourquoi tu changes la date ?",
            "suggested_response_fr": "Pour les papiers.",
        }
    )
    opening = _plan(chapter={"question": "Le billet va-t-il changer ?", "developments": ["Oui.", "Non."]})
    assert "chapter_question_fr" in story_split.chapter_text_issue(opening, page)
    assert story_split.chapter_text_issue(_plan(), page) is None
    titled = page.model_copy(update={"chapter_title_fr": "Le billet", "chapter_question_fr": "Le billet change ?"})
    assert story_split.chapter_text_issue(opening, titled) is None


def _page(*lines: tuple[str, str], opening: str = "Pourquoi tu changes la date ?", **extra) -> story_split.PageText:
    return story_split.PageText.model_validate(
        {
            "title_fr": "Lila au téléphone",
            "premise_fr": "Lila appelle.",
            "panels": [
                {"visual_direction": "Lila.", "dialogue": [{"character_id": who, "text_fr": said} for who, said in lines]},
                {"visual_direction": "Lila.", "dialogue": []},
            ],
            "opening_line_fr": opening,
            "suggested_response_fr": "Pour les papiers.",
            **extra,
        }
    )


def test_a_panel_question_that_names_nobody_is_written_again_at_a1_and_a2():
    """r2-b (5 Dec): «Qui veut une soupe ?», «La même chose ?», «Tu es au chaud ?» were read
    as second questions to the learner on 9 of 11 days."""

    plan = _plan(cast=["lila_bonnet", "marin_leveque"])
    context = {**_context(), "level": "A1"}
    issue = story_split.panel_question_issue(_page(("marin_leveque", "Qui veut une soupe ?")), context, plan)
    assert issue and "names nobody on the page" in issue
    named = _page(("lila_bonnet", "Marin, tu goûtes ?"), ("marin_leveque", "Une soupe. Pour tout le monde."))
    assert story_split.panel_question_issue(named, context, plan) is None
    # Naming oneself is not naming whom it is put to.
    assert story_split.panel_question_issue(_page(("lila_bonnet", "Lila, elle a raison ?")), context, plan)
    # From B1 the rewrite is not measured yet.
    b1 = {**context, "level": "B1"}
    assert story_split.panel_question_issue(_page(("marin_leveque", "Qui veut une soupe ?")), b1, plan) is None


def test_the_question_to_the_learner_is_not_two_joined_by_et():
    assert "ONE question" in story_split.page_question_issue(_page(opening="Qu'est-ce que tu bois, et pourquoi tu restes ?"))
    assert story_split.page_question_issue(_page(opening="Qu'est-ce que tu bois ?")) is None


def test_a_page_written_again_keeps_the_chapter_the_first_one_named():
    opening = _plan(chapter={"question": "Le billet va-t-il changer ?", "developments": ["Oui.", "Non."]})
    first = _page(chapter_title_fr="Le billet", chapter_question_fr="Le billet change ?")
    again = _page()
    kept = story_split.kept_chapter(opening, first, again)
    assert (kept.chapter_title_fr, kept.chapter_question_fr) == ("Le billet", "Le billet change ?")
    assert story_split.kept_chapter(_plan(), first, again).chapter_title_fr is None, "no chapter in the plan"
    assert story_split.kept_chapter(opening, None, again) is again
