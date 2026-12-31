import sqlite3
from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

BASE = Path(__file__).parent
FRONT = BASE.parent / "frontend"
DB = BASE / "arena.db"
app = FastAPI(title="Warrior Arena API")


def query(sql, args=()):
    con = sqlite3.connect(DB)
    try:
        with con:
            con.row_factory = sqlite3.Row
            return [dict(row) for row in con.execute(sql, args)]
    finally:
        con.close()


query("""CREATE TABLE IF NOT EXISTS matches(
    id INTEGER PRIMARY KEY, winner TEXT, loser TEXT, score TEXT, place TEXT,
    played_at TEXT DEFAULT CURRENT_TIMESTAMP)""")


class Match(BaseModel):
    winner: str = Field(min_length=1, max_length=30)
    loser: str = Field(min_length=1, max_length=30)
    score: str = Field(pattern=r"^2-[01]$")
    place: str = Field(max_length=30)


@app.get("/", response_class=HTMLResponse)
def game():
    html = (FRONT / "index.html").read_text(encoding="utf-8")
    return html.replace('<script src="sounds.js">', '<script>window.API=1</script>\n<script src="sounds.js">')


@app.post("/api/matches", status_code=201)
def save_match(m: Match):
    query("INSERT INTO matches(winner, loser, score, place) VALUES (?,?,?,?)",
          (m.winner, m.loser, m.score, m.place))
    return {"saved": True}


@app.get("/api/matches")
def history():
    return query("SELECT * FROM matches ORDER BY id DESC LIMIT 20")


@app.get("/api/leaderboard")
def leaderboard():
    return query("""SELECT winner AS name, COUNT(*) AS wins FROM matches
        GROUP BY winner ORDER BY wins DESC LIMIT 10""")


# Keep this last so the API routes above are matched first.
app.mount("/", StaticFiles(directory=FRONT), name="frontend")
