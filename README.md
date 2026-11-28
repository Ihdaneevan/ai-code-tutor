# AI Code Tutor

A responsive React + Flask starter application for an AI-powered coding tutor. It includes a purple/pink SaaS UI, multi-page navigation, local demo authentication/progress, a code workspace, and a Flask LLM API with a clearly labelled demo mode.

## Requirements
- Node.js 18+
- Python 3.10+

## Run the backend
```bash
cd backend
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python app.py
```
Backend runs at `http://localhost:5000`. Without an API key it uses a labelled demo response. To enable a real model, set `OPENAI_API_KEY` and optionally `OPENAI_MODEL` in `backend/.env`.

## Run the frontend
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL shown in the terminal. The frontend expects the Flask API at `http://localhost:5000`.

## Notes
- Demo sign-in and learning data use browser localStorage. This is for demonstrations, not production authentication.
- The API key stays on the backend. Never put it in a `VITE_` variable.
- The playground uses a safe illustrative output panel by default. Do not execute arbitrary student code on a public server without a sandbox, resource limits, and isolation.
- Before production: add Firebase Auth or another identity provider, persistent database storage, rate limiting, CSRF/CORS restrictions, monitoring, and a properly isolated code execution service.
