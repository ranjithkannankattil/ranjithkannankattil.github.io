"""Tests for matching cinema listings to films (run: cd scripts && python3 -m pytest -q test_build_cinema.py)."""
import build_cinema as c

FILMS = {1: {"directors": [{"name": "Someone Italiano"}]}, 2: {"directors": [{"name": "Denis Villeneuve"}]}}


def answer(path, params=None):
    if path == "/match":
        return {"Due": {"id": 1, "t": "Due", "y": 2026, "s": 1}, "Dune": {"id": 2, "t": "Dune: Part Three", "y": 2026, "s": 0.93}}.get(params["title"])
    return FILMS[int(path.split("/")[-1])]


def test_typo_does_not_become_another_film(monkeypatch):
    monkeypatch.setattr(c, "worker", answer)
    f = {"t": "Dune - Parte Tre", "y": 2026, "dir": "Denis Villeneuve"}
    assert c.tmdb_match(f, {"orig": "Due - Part Three"}) == 2


def test_director_names():
    assert c.same_director(["Kore'eda Hirokazu"], ["Hirokazu Koreeda"])
    assert c.same_director(["Joel Coen, Ethan Coen"], ["Joel Coen"])
    assert c.same_director([], ["Anyone"]) and c.same_director(["Anyone"], [])
    assert not c.same_director(["Denis Villeneuve"], ["Someone Italiano"])


def test_same_film_listed_twice_becomes_one():
    a = {"t": "A", "tmdb": 2, "_k": "a", "shows": [{"cinema": "Lux", "times": ["21:00"]}]}
    b = {"t": "A", "tmdb": 2, "_k": "b", "shows": [{"cinema": "Lux", "times": ["18:00", "21:00"], "links": {"18:00": "u"}}, {"cinema": "Eden", "times": ["20:00"]}]}
    other, unknown = {"t": "B", "tmdb": 0, "shows": []}, {"t": "C", "tmdb": 0, "shows": []}
    films, cache = [a, b, other, unknown], {"b": {}}
    c.merge_same_film(films, cache, "2026-12-25")
    assert films == [a, other, unknown] and cache["b"]["seen"] == "2026-12-25"
    assert a["shows"][0]["times"] == ["18:00", "21:00"] and a["shows"][0]["links"] == {"18:00": "u"} and len(a["shows"]) == 2
