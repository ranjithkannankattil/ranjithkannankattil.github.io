"""Tests for the new-releases job (run: cd scripts && python3 -m pytest -q test_build_releases.py)."""
import json
import sys

import build_releases as b

T = "2026-12-25"


def film(where, **k):
    return {"id": 1, "t": "Test", "l": "ml", "d": "2026-11-13", "where": where, **k}


def test_tidy_joins_variants():
    assert b.tidy(["Netflix", "Netflix Standard with Ads", "MUBI Amazon Channel", "MUBI"]) == ["Netflix", "MUBI"]
    assert b.tidy(["Sony Liv", "Sonyliv"]) == ["Sony Liv"]


def test_first_seen_date_when_followed_film_arrives():
    seen = {}
    r = b.merge(film({"IN": {"stream": ["SonyLIV"]}}), seen, True, True, T)["r"]["IN"]
    assert (r["ott"], r["how"]) == (T, "seen") and seen == {"IN": T}
    later = b.merge(film({"IN": {"stream": ["SonyLIV"]}}), seen, True, True, "2026-12-30")["r"]["IN"]
    assert later["ott"] == T


def test_no_invented_date_on_first_run_or_after_a_gap():
    for known, fresh in ((False, True), (True, False)):
        seen = {}
        r = b.merge(film({"IN": {"stream": ["SonyLIV"]}}), seen, known, fresh, T)["r"]["IN"]
        assert "ott" not in r and seen == {"IN": ""}


def test_listed_date_wins_unless_it_was_the_rental():
    assert b.ott({"digital": "2026-12-20", "on": ["Netflix"]}, "2026-12-22", T) == ("2026-12-20", "listed")
    assert b.ott({"digital": "2026-10-01", "on": ["Netflix"]}, "2026-12-22", T) == ("2026-12-22", "seen")


def test_future_listed_date():
    assert b.ott({"digital": "2027-01-02"}, None, T) == ("2027-01-02", "listed")
    assert b.ott({"digital": "2027-01-02", "on": ["Netflix"]}, "", T) == (None, None)


def test_china_has_dates_without_platforms():
    r = b.merge(film({"CN": {"cinema": "2026-12-19"}}), {}, True, True, T)["r"]
    assert r == {"CN": {"cinema": "2026-12-19"}}


def run(monkeypatch, tmp_path, answer):
    monkeypatch.setattr(b, "get", answer)
    monkeypatch.setattr(b.time, "sleep", lambda s: None)
    monkeypatch.setattr(sys, "argv", ["x", "--out", str(tmp_path / "out"), "--prev", str(tmp_path / "out")])
    b.main()
    return json.loads((tmp_path / "out/releases.json").read_text())


def test_two_runs_end_to_end(monkeypatch, tmp_path):
    where = {}

    def answer(path):
        if path.startswith("/releases"):
            base = 100 if "ml" in path else 200
            return {"ids": list(range(base, base + 12))}
        i = int(path.split("/")[-1])
        if i == 105:
            raise b.Gone(path)
        return film(where, id=i, l="ml" if i < 200 else "en", d="1994-09-23" if i == 205 else b.dt.date.today().isoformat())
    d = run(monkeypatch, tmp_path, answer)
    assert len(d["films"]) == 22 and d["films"][0]["r"] == {}
    where["IN"] = {"stream": ["ManoramaMAX"]}
    d = run(monkeypatch, tmp_path, answer)
    assert d["films"][0]["r"]["IN"]["how"] == "seen"
