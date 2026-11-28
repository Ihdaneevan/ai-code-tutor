import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

load_dotenv()
app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")}})

SYSTEM_PROMPT = """You are CodeBuddy, a patient and encouraging programming tutor for beginners. Explain in simple English. Use short steps, define technical terms, and include small examples when useful. Help the learner understand rather than merely copy. When reviewing code, identify the relevant lines and explain why a change helps. Never claim code was executed unless an execution service actually ran it. If the user asks for unsafe or harmful code, refuse briefly and redirect to safe learning."""


def demo_response(language, code, task, mode):
    if mode.lower() == "debug" or "debug" in task.lower() or "error" in task.lower():
        return (f"Demo mode — Debug review for {language}:\n\n"
                "1. I received your code and can review its structure.\n"
                "2. Check that variable names are consistent and that brackets, quotes, and indentation are balanced.\n"
                "3. Try the program with a small input first.\n\n"
                "To get a real line-by-line diagnosis, add your LLM API key in backend/.env and restart the server. This demo has not executed your code.")
    if mode.lower() == "optimize" or "optim" in task.lower():
        return ("Demo mode — Code improvement checklist:\n\n"
                "• Use descriptive variable and function names.\n"
                "• Keep each function focused on one task.\n"
                "• Remove repeated code where a reusable function would help.\n"
                "• Add comments for the reason behind a tricky step, not for every obvious line.\n\n"
                "Configure an LLM API key for code-specific recommendations.")
    if mode.lower() == "generate" or "generate" in task.lower():
        return ("Demo mode — I can help plan a beginner-friendly solution.\n\n"
                "1. Identify the input.\n2. Decide what result is required.\n3. Break the task into small steps.\n4. Write and test one step at a time.\n\n"
                "Add an LLM API key to enable generated code tailored to your prompt.")
    return (f"Demo mode — Let's understand your {language} code.\n\n"
            "1. Start by identifying the input: what values does the program receive?\n"
            "2. Look at the main operation: what calculation or decision happens?\n"
            "3. Find the output: what does the program display or return?\n\n"
            "Learning tip: change one value, predict the result, and then test your prediction.\n\n"
            "This is a sample tutor response, not an analysis of each submitted line. Add OPENAI_API_KEY in backend/.env for real LLM-powered explanations.")


@app.get("/api/health")
def health():
    return jsonify({"status": "ok", "mode": "live" if os.getenv("OPENAI_API_KEY") else "demo"})


@app.post("/api/tutor")
def tutor():
    payload = request.get_json(silent=True) or {}
    language = str(payload.get("language", "python"))[:30]
    code = str(payload.get("code", ""))[:12000]
    task = str(payload.get("task", "Explain this code step by step."))[:3000]
    mode = str(payload.get("mode", "Explain"))[:30]
    if not task.strip():
        return jsonify({"error": "Please enter a question for your tutor."}), 400
    api_key = os.getenv("OPENAI_API_KEY", "").strip()
    if not api_key:
        return jsonify({"response": demo_response(language, code, task, mode), "mode": "demo"})
    try:
        from openai import OpenAI
        client = OpenAI(api_key=api_key)
        user_prompt = f"Mode: {mode}\nLanguage: {language}\nStudent request: {task}\n\nCode (may be empty):\n```{language}\n{code}\n```"
        completion = client.chat.completions.create(
            model=os.getenv("OPENAI_MODEL", "gpt-4o-mini"),
            messages=[{"role": "system", "content": SYSTEM_PROMPT}, {"role": "user", "content": user_prompt}],
            temperature=0.4,
        )
        answer = completion.choices[0].message.content or "I couldn't form an answer. Please try again."
        return jsonify({"response": answer, "mode": "live"})
    except Exception as exc:
        app.logger.exception("LLM request failed")
        return jsonify({"error": "The AI service is temporarily unavailable. Check the backend API key/model configuration and try again."}), 502


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", "5000")), debug=True)
