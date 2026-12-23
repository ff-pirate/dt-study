"""Mini App spike S1 (D120): the block model, the sample bundle, the static page and the owner-only /study command."""

from __future__ import annotations

from collections.abc import Iterator
import json
import logging
from pathlib import Path
import re
import sqlite3
import sys
import types

import pytest

from support.fake_aiogram import FakeBot, load_bot, make_dispatcher, run

ROOT = Path(__file__).resolve().parent.parent
PAGE = ROOT / "miniapp"
sys.path.insert(0, str(ROOT / "scripts"))

import build_miniapp_bundle as bundle  # noqa: E402

OWNER, GUEST = 1001, 3003
URL = "https://example.github.io/dt-study/"


@pytest.fixture(scope="module")
def built(tmp_path_factory: pytest.TempPathFactory) -> dict[str, object]:
    out = tmp_path_factory.mktemp("bundle")
    bundle.write(out)
    return {"cards": json.loads((out / "cards.json").read_text(encoding="utf-8"))["cards"], "out": out}


def test_the_sample_has_four_irregular_verbs_and_eight_cards_of_one_mixed_topic(built: dict[str, object]) -> None:
    cards = built["cards"]
    assert isinstance(cards, list) and len(cards) == 12
    assert [c["pos"] for c in cards[:4]] == ["Verb"] * 4
    assert len({c["topic"] for c in cards[4:]}) == 1
    assert len({c["pos"] for c in cards[4:]}) >= 4  # nouns, verbs, adjective, particle, interjection: variety


def test_every_card_has_both_views_in_every_content_language(built: dict[str, object]) -> None:
    for card in built["cards"]:  # type: ignore[attr-defined]
        for view in ("f", "e"):
            assert set(card[view]) == {"en", "ru", "both"}
            for blocks in card[view].values():
                assert blocks[0]["t"] == "word" and any(b["t"] == "meaning" for b in blocks)
        assert card["footer"]


def test_blocks_are_plain_text_and_follow_the_card_rules(built: dict[str, object]) -> None:
    fahren = next(c for c in built["cards"] if c["lemma"] == "fahren")  # type: ignore[attr-defined]
    focus = fahren["f"]["both"]
    assert [b["t"] for b in focus][:2] == ["word", "forms"]  # irregular verbs show their forms in the focus view
    english = next(b for b in fahren["f"]["en"] if b["t"] == "meaning")["lines"]
    assert len(english) == 1 and "ехать" not in english[0]
    both = next(b for b in focus if b["t"] == "meaning")["lines"]
    assert len(both) == 2
    extended = fahren["e"]["both"]
    colloc = next(b for b in extended if b["t"] == "colloc")["items"]
    assert colloc[0]["key"] is True  # key items first
    assert sum(1 for b in extended if b["t"] == "example") >= 3
    text = json.dumps(fahren, ensure_ascii=False)
    assert "<b>" not in text and "<i>" not in text and "&amp;" not in text


def test_the_bundle_is_reproducible_and_has_a_manifest(built: dict[str, object], tmp_path: Path) -> None:
    out = built["out"]
    assert isinstance(out, Path)
    first = json.loads((out / "manifest.json").read_text(encoding="utf-8"))
    bundle.write(tmp_path)
    second = json.loads((tmp_path / "manifest.json").read_text(encoding="utf-8"))
    assert first == second and first["cards"] == 12 and len(first["data_version"]) == 12


def test_a_missing_sample_card_stops_the_build(tmp_path: Path) -> None:
    with pytest.raises(SystemExit, match="not found"):
        bundle.build(tmp_path)


def test_the_page_files_exist_and_the_offline_list_is_complete() -> None:
    html = (PAGE / "index.html").read_text(encoding="utf-8")
    for name in re.findall(r'(?:src|href)="([^":]+\.(?:js|css))"', html):
        assert (PAGE / name).is_file(), name
    worker = (PAGE / "sw.js").read_text(encoding="utf-8")
    listed = re.search(r"const FILES = \[(.*?)\];", worker, re.S)
    assert listed is not None
    for name in re.findall(r'"([^"]+)"', listed.group(1)):
        if name != "./":
            assert (PAGE / name).is_file() or name.startswith("data/"), name
    for name in ("index.html", "style.css", "app.js", "keepawake.js", "data/cards.json", "data/manifest.json"):
        assert f'"{name}"' in worker


def test_the_page_never_writes_card_text_as_html() -> None:
    script = (PAGE / "app.js").read_text(encoding="utf-8")
    assert "innerHTML" not in script and "insertAdjacentHTML" not in script and "eval(" not in script


def test_study_page_polish_keeps_its_promises() -> None:
    """S1.1: swipe with animation, screen on by default but released after 10 idle minutes, compact bars."""
    script = (PAGE / "app.js").read_text(encoding="utf-8")
    style = (PAGE / "style.css").read_text(encoding="utf-8")
    assert "IDLE_MS = 10 * 60 * 1000" in script
    assert "awake: true" in script  # on by default
    assert "touchmove" in script and "touchcancel" in script  # the card follows the finger
    assert "prefers-reduced-motion" in script and "prefers-reduced-motion" in style
    assert "touch-action: pan-y" in style  # vertical scroll stays with the browser, horizontal is ours
    assert "min-height: 34px" in style  # compact top bar
    assert "body.shared #top" in style and "--head-h" in style  # full screen: the controls share the Telegram row
    assert "LANG_NEXT" in script and 'id="lang"' in (PAGE / "index.html").read_text(encoding="utf-8")  # one tap changes the language
    assert "contentSafeAreaInset" in script and "top-less" in script  # the card starts below Telegram's controls
    worker = (PAGE / "sw.js").read_text(encoding="utf-8")
    assert "dt-study-v4" in worker  # a new cache name so phones fetch the changed page


def test_the_committed_bundle_is_current(built: dict[str, object]) -> None:
    committed = PAGE / "data" / "cards.json"
    assert committed.is_file(), "run python scripts/build_miniapp_bundle.py"
    fresh = json.dumps({"app_version": __import__("deutsch_trainer").__version__, "cards": built["cards"]}, ensure_ascii=False, separators=(",", ":"))
    assert committed.read_text(encoding="utf-8") == fresh, "library or rules changed: run python scripts/build_miniapp_bundle.py"


# --- the owner-only command ---

class World:
    def __init__(self, bot_modules: types.SimpleNamespace, conn: sqlite3.Connection, url: str) -> None:
        self.m = bot_modules
        self.service = bot_modules.VocabService(conn, logging.getLogger("test"))
        self.config = bot_modules.BotConfig(bot_token="x", allowed_user_ids=frozenset({OWNER}), miniapp_url=url)
        self.bot = FakeBot()
        self.dispatcher = make_dispatcher(bot_modules, self.config, self.service)

    def say(self, user_id: int, text: str) -> list[object]:
        before = len(self.bot.sent)
        run(self.dispatcher.feed(self.m.Message(user_id, text, self.bot)))
        return self.bot.sent[before:]


@pytest.fixture
def world_with_url(db_conn: sqlite3.Connection) -> Iterator[World]:
    with load_bot() as modules:
        yield World(modules, db_conn, URL)


@pytest.fixture
def world_without_url(db_conn: sqlite3.Connection) -> Iterator[World]:
    with load_bot() as modules:
        yield World(modules, db_conn, "")


def test_the_owner_gets_a_button_that_opens_the_page(world_with_url: World) -> None:
    (sent,) = world_with_url.say(OWNER, "/study")
    button = sent.reply_markup.inline_keyboard[0][0]  # type: ignore[attr-defined]
    assert button.web_app.url == URL and "study" in button.text.lower()


def test_without_an_address_the_command_says_so_and_offers_no_button(world_without_url: World) -> None:
    (sent,) = world_without_url.say(OWNER, "/study")
    assert "MINIAPP_URL" in sent.text and sent.reply_markup is None  # type: ignore[attr-defined]


def test_an_added_user_and_a_stranger_cannot_use_it(world_with_url: World) -> None:
    world_with_url.say(OWNER, f"/adduser {GUEST} Anna")
    (guest,) = world_with_url.say(GUEST, "/study")
    assert guest.text == "Only the owners can do this." and guest.reply_markup is None  # type: ignore[attr-defined]
    (stranger,) = world_with_url.say(9999, "/study")
    assert stranger.text.startswith("Access restricted")  # type: ignore[attr-defined]


def test_the_menu_lists_study_for_owners_only_and_only_when_it_is_set_up() -> None:
    with load_bot():
        from deutsch_trainer.bot.commands import bot_commands

        names = lambda **kw: [c.command for c in bot_commands("en", **kw)]  # noqa: E731
        assert "study" not in names() and "study" not in names(owner=True)
        assert "study" not in names(study=True)  # not for ordinary users
        assert names(owner=True, study=True)[-1] == "study"


def test_the_address_must_be_https() -> None:
    from deutsch_trainer.bot.config import BotConfig

    base = {"TELEGRAM_BOT_TOKEN": "1:abc", "ALLOWED_TELEGRAM_USER_IDS": "1"}
    assert BotConfig.from_env({**base, "MINIAPP_URL": URL}, dotenv_path=None).miniapp_url == URL
    assert BotConfig.from_env(base, dotenv_path=None).miniapp_url == ""
    with pytest.raises(ValueError, match="https"):
        BotConfig.from_env({**base, "MINIAPP_URL": "http://example.org/"}, dotenv_path=None)
