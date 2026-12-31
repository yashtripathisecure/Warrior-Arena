# Warrior Arena

## Play without the backend
Open `frontend/index.html` in a browser.

## Play with match history and leaderboard
    cd backend
    pip install -r requirements.txt
    uvicorn main:app --reload
Open http://127.0.0.1:8000 (API docs at /docs).

Controls: P1 A/D, W, F punch, G kick, S block. P2 arrows, K punch, L kick, Down block.
