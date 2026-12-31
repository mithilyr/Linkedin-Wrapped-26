"""Run this after you change prompt.txt. It writes the two copies: PROMPT.md (for GitHub) and prompt.js (for the page)."""
import json
text = open("prompt.txt", encoding="utf-8").read().strip()
open("prompt.js", "w", encoding="utf-8", newline="\n").write("window.PROMPT = " + json.dumps(text, ensure_ascii=False) + ";\n")
open("PROMPT.md", "w", encoding="utf-8", newline="\n").write(
    "# The prompt\n\nCopy everything in the box, paste it into a new chat with your AI chatbot, and send it.\n\n~~~text\n" + text + "\n~~~\n")
