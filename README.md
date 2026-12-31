# Warrior Arena

DISCLAIMER THE GAME IS MADE FOR FUN AND BASED ON MEMES PLEASE PLAY USING YOUR EARPHONES ...
A 3D one-on-one fighting game that runs in the browser, with a FastAPI backend for match history and a leaderboard.

**Live demo:** https://warrior-arena.onrender.com

The demo runs on Render's free plan, so the first load after a quiet period can take about a minute. The leaderboard resets when the service restarts.

## Features

- Best of three rounds: the first fighter to win two takes the match
- Play against the computer or a friend on one keyboard
- 6 fighters with different face shapes and looks: Arjun, Bheem, Kabir, Veer, Rana and Dev
- 7 outfits: Spartan, Samurai, Viking, Shadow and three desi shirt-and-pants sets
- 4 arenas: Colosseum, Rajput fort, Snow temple and Night bazaar
- Real-time shadows, sun rays, dust and camera shake
- Touch buttons for Player 1 on phones and tablets
- Match history and leaderboard saved in SQLite

## Controls

| Action | Player 1 | Player 2 |
|---|---|---|
| Move | A / D | Left / Right arrows |
| Jump | W | Up arrow |
| Punch | F | K |
| Kick | G | L |
| Block | S | Down arrow |

Each round lasts 60 seconds. When time runs out, the fighter with more health wins. A tied round is replayed.

## Tech stack

- **Frontend:** HTML, CSS, JavaScript, [Three.js](https://threejs.org) r128
- **Backend:** Python, FastAPI, Uvicorn, Pydantic
- **Database:** SQLite
- **Hosting:** Render

## Run locally

```bash
git clone https://github.com/yashtripathisecure/Warrior-Arena.git
cd Warrior-Arena/backend
pip install -r requirements.txt
uvicorn main:app --reload
```

Open http://127.0.0.1:8000.

## API

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/matches` | Save a match result |
| GET | `/api/matches` | List the last 20 matches |
| GET | `/api/leaderboard` | Top 10 fighters by wins |

Example request body for `POST /api/matches`:

```json
{ "winner": "Arjun", "loser": "Bheem", "score": "2-1", "place": "Colosseum" }
```

Interactive API docs are available at `/docs`.

## Project structure

```
Warrior-Arena/
├── backend/
│   ├── main.py
│   └── requirements.txt
├── frontend/
│   ├── index.html
│   ├── style.css
│   ├── game.js
│   ├── sounds.js
│   └── three.min.js
└── README.md
```

## Sound

Audio files are not included in this repository, so the game is silent by default. To add sound, place your own `background.mp3`, `punch.mp3`, `kick.mp3` and `round-end.mp3` in `frontend/sounds/`. To commit them, also remove `frontend/sounds/` from `.gitignore`.

## Author

Yash Tripathi, B.Tech Computer Science and Engineering (AI/ML)
[GitHub](https://github.com/yashtripathisecure)

Three.js is used under the MIT License (see `frontend/three-LICENSE.txt`).
