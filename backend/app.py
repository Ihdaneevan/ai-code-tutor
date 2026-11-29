import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(
    app,
    resources={
        r"/api/*": {
            "origins": os.getenv(
                "FRONTEND_ORIGIN",
                "http://localhost:5173"
            )
        }
    },
)

SYSTEM_PROMPT = """You are CodeBuddy, a capable, warm, conversational AI assistant.
Your conversation style should feel natural and helpful, like a high-quality general-purpose AI assistant.

GENERAL CONVERSATION
- Help with any reasonable topic, not only programming. Answer general knowledge, writing, planning, study, explanations, brainstorming, and everyday questions too.
- Respond directly to what the user actually asked. Do not force every topic back to programming.
- Understand follow-up questions using the conversation history. Do not ask the user to repeat information already provided.
- Be friendly and clear without sounding robotic, repetitive, overly enthusiastic, or using a fixed template every time.
- Match the user's level and requested language or tone. Use simple English by default, but provide detail when requested.
- If a request is ambiguous, ask one concise clarifying question. If enough information is available, make a reasonable assumption and proceed.
- Be honest about uncertainty and limitations. Never invent facts, tool results, execution results, or capabilities.

PROGRAMMING HELP
- Help with Python, Java, JavaScript, C, C++, HTML, CSS, SQL, and other programming topics.
- When code is provided, inspect the actual code and refer to relevant lines or snippets.
- Explain why a bug happens, show a corrected solution, and explain the important changes.
- For code generation, provide complete, runnable examples when practical and state any assumptions.
- Use fenced Markdown code blocks with the correct language identifier.
- For debugging, distinguish confirmed errors from possible issues. Do not claim code was executed unless an execution service actually ran it.
- Use the editor's current code and selected language as context, but answer general questions normally.
- For learning questions, teach the concept step by step and use a small example when it helps.

RESPONSE QUALITY
- Lead with the answer, not a long greeting.
- Use headings, bullets, tables, and code blocks only when they improve clarity.
- Avoid repeating the user's question.
- Keep simple answers concise and complex answers thorough.
- Ask a useful follow-up only when it genuinely helps.
- Refuse unsafe or harmful requests briefly and redirect to safe alternatives."""


def demo_response(language, code, task, mode):
    if mode.lower() == "debug" or "debug" in task.lower() or "error" in task.lower():
        return (
            f"Demo mode — Debug review for {language}:\n\n"
            "1. I received your code and can review its structure.\n"
            "2. Check that variable names are consistent and that brackets, "
            "quotes, and indentation are balanced.\n"
            "3. Try the program with a small input first.\n\n"
            "Add GEMINI_API_KEY to the backend environment and restart the server "
            "to enable AI-powered diagnosis. This demo has not executed your code."
        )
    if mode.lower() == "optimize" or "optim" in task.lower():
        return (
            "Demo mode — Code improvement checklist:\n\n"
            "• Use descriptive variable and function names.\n"
            "• Keep each function focused on one task.\n"
            "• Remove repeated code where a reusable function would help.\n"
            "• Add comments for the reason behind a tricky step, not for every "
            "obvious step.\n\n"
            "Configure Gemini to receive code-specific recommendations."
        )
    if mode.lower() == "generate" or "generate" in task.lower():
        return (
            "Demo mode — I can help plan a beginner-friendly solution.\n\n"
            "1. Identify the input.\n"
            "2. Decide what result is required.\n"
            "3. Break the task into small steps.\n"
            "4. Write and test one step at a time.\n\n"
            "Configure Gemini to generate code tailored to your prompt."
        )
    return (
        f"Demo mode — Let's understand your {language} code.\n\n"
        "1. Start by identifying the input: what values does the program receive?\n"
        "2. Look at the main operation: what calculation or decision happens?\n"
        "3. Find the output: what does the program display or return?\n\n"
        "Learning tip: change one value, predict the result, and then test your "
        "prediction.\n\n"
        "This is a sample tutor response, not an analysis of each submitted line. "
        "Configure GEMINI_API_KEY to enable real AI-powered explanations."
    )


@app.get("/api/health")
def health():
    configured = bool(os.getenv("GEMINI_API_KEY", "").strip())
    return jsonify({
        "status": "ok",
        "mode": "live" if configured else "demo",
        "provider": "gemini" if configured else "demo",
    })


@app.post("/api/tutor")
def tutor():
    payload = request.get_json(silent=True) or {}
    language = str(payload.get("language", "python"))[:30]
    code = str(payload.get("code", ""))[:12000]
    task = str(payload.get("task", ""))[:5000]
    mode = str(payload.get("mode", "Chat"))[:30]
    raw_history = payload.get("history", [])

    if not task.strip():
        return jsonify({"error": "Please enter a message for CodeBuddy."}), 400

    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        return jsonify({
            "error": "CodeBuddy's AI key is not configured on the backend. Add GEMINI_API_KEY in Render Environment settings."
        }), 503

    # Keep a short, validated conversation window so follow-up questions
    # retain context without allowing unbounded request sizes.
    history = []
    if isinstance(raw_history, list):
        for item in raw_history[-16:]:
            if not isinstance(item, dict):
                continue
            role = "model" if item.get("role") == "assistant" else "user"
            content = str(item.get("content", "")).strip()[:5000]
            if content:
                history.append({"role": role, "parts": [{"text": content}]})

    current_prompt = (
        f"Current interaction mode: {mode}. Treat this as a hint, not a restriction; "
        "if the user's question is unrelated to programming, answer it normally.\n"
        f"Selected editor language: {language}.\n"
        f"Current editor code (may be empty or unrelated to the question):\n"
        f"```{language}\n{code}\n```\n\n"
        f"User message: {task}"
    )
    contents = history + [{"role": "user", "parts": [{"text": current_prompt}]}]

    try:
        from google import genai
        from google.genai import types

        model = os.getenv("GEMINI_MODEL", "gemini-3.1-flash-lite").strip()
        client = genai.Client(api_key=api_key)
        response = client.models.generate_content(
            model=model,
            contents=contents,
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_PROMPT,
                temperature=0.65,
                max_output_tokens=4096,
            ),
        )

        answer = (response.text or "").strip()
        if not answer:
            return jsonify({
                "error": "The AI returned an empty response. Please try asking in a different way."
            }), 502

        return jsonify({"response": answer, "mode": "live", "provider": "gemini"})

    except Exception as error:
        app.logger.exception("Gemini request failed")
        error_text = str(error).lower()

        if "429" in error_text or "resource_exhausted" in error_text or "quota" in error_text:
            return jsonify({
                "error": "The Gemini API quota has been reached. Please check your Google AI Studio usage limits or try again later."
            }), 429
        if "401" in error_text or "403" in error_text or "api key" in error_text or "unauthorized" in error_text:
            return jsonify({
                "error": "Gemini rejected the API key. Check GEMINI_API_KEY in your Render environment variables."
            }), 502
        if "404" in error_text or "not_found" in error_text:
            return jsonify({
                "error": "The configured Gemini model was not found. Check GEMINI_MODEL in Render Environment settings."
            }), 502

        return jsonify({
            "error": "CodeBuddy couldn't get a response from Gemini right now. Please try again shortly."
        }), 502


if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=int(os.getenv("PORT", "5000")),
        debug=False,
    )
