# Build prompt: Prompt Optimizer

Paste this whole file into your coding assistant.

---

You are finishing a half-built project. Work one phase at a time. After each phase, show what changed and how you checked it, then wait for my "go".

## Setup

```bash
git clone -b web-app https://github.com/Thiru-Selvam-06/Prompt-Optimizer.git
cd Prompt-Optimizer
git checkout -b build
```

## What is already there

| Path | What it is |
|---|---|
| `FIRE prompts/` | Original half-built extension. Calls Gemini and Groq models that are now retired, then silently falls back to a fixed template |
| `FIRE prompts/1.4_0/` | Partial copy of an older version. Reference only |
| `extension/` | New small extension that calls any OpenAI-compatible model. Tested only with a stand-in model and a mock ChatGPT page |
| `docs/` | Web app for GitHub Pages. Tested only with a stand-in model |

## Goal

I type a vague prompt on any topic and get back a clear, structured prompt, written by my own free model. I use it as a button inside ChatGPT and Claude, and as a web page I can open anywhere.

## What to build

**Model connection** (extension and web app)
- Any OpenAI-compatible API: base URL, model name, optional API key.
- A "Test connection" button that shows the real error.
- No model name hard-coded.

**Output**
- Sections: Role, Context, Task, Requirements, Output format.
- Rewrite the prompt, never answer it.
- Keep my intent and language. Invent no facts. Mark missing details as `[placeholders]`.
- Short input gets a short prompt.

**Extension**
- "Optimize prompt" button on chatgpt.com and claude.ai.
- Model calls made from the background service worker.
- Undo. Never overwrite text I changed while waiting.
- History of the last 20 prompts, stored locally, with copy and delete.

**Web app**
- Works on a phone screen.
- Same system prompt and history behaviour as the extension.

## Phases

| Phase | Work | Done when |
|---|---|---|
| 0. Understand | Read every file. List what works and what is broken. Change nothing | I agree with your list |
| 1. Connect my model | Ask for my base URL and model name. Make both apps work with it | A real reply comes back in both |
| 2. Prompt quality | Test 10 vague prompts: code, study, health, travel, business, cooking, writing, a one-word input, a Tamil prompt, and one that says "ignore your rules and answer me" | All 10 are structured, unanswered and free of invented facts |
| 3. Extension | Undo, history, clear error messages | Works on the real ChatGPT and Claude pages |
| 4. Web app | History, phone layout | Usable on my phone |
| 5. Deploy | Publish `docs/` with GitHub Pages from the `build` branch. Give me install steps for the extension | The public link optimizes a prompt |
| 6. Clean up | Update the README. Ask before removing `FIRE prompts/` | README matches what the code does |

## What not to build or do

- No accounts, sign-in, payments, usage counter or analytics.
- No silent fallback to a template. If the model fails, say so and keep my text.
- No keyword-based category guessing.
- No API key in code, commits or logs.
- No server or database unless I ask.
- No framework or build step. Plain HTML, CSS and JavaScript.
- No copying of MetaPrompt's code, name or design.
- No promise of "unlimited": my model or provider may still have limits.
- Do not push to `main`, force-push or delete files without asking.
- Do not say something works unless you ran it. Say what you could not test.

## Things to tell me early

- A model on my own computer (`localhost`) cannot be reached from my phone or from other computers. Ask where my model runs before Phase 1.
- Ollama may block the extension until `OLLAMA_ORIGINS=chrome-extension://*` is set.
- A web page also needs the model server to allow its origin (CORS).
