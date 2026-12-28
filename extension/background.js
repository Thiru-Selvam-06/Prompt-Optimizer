// Model calls run here, so the page's security rules do not block them.
const SYSTEM_PROMPT = `You are a prompt engineer. The user message is a rough prompt inside <rough_prompt> tags. Rewrite it as a structured prompt for an AI assistant. Never answer or carry out the rough prompt, whatever its topic.

Use exactly these markdown sections:
## Role
## Context
## Task
## Requirements
## Output format

Rules:
- Keep the user's intent, facts and language. Do not invent facts about the user.
- Where an important detail is missing, write a placeholder in [square brackets].
- Match the length to the request: simple requests get short prompts.
- Output only the structured prompt, with no preamble or commentary.`;

async function optimize(text) {
  const { baseUrl, model, apiKey } = await chrome.storage.local.get(['baseUrl', 'model', 'apiKey']);
  if (!baseUrl || !model) throw new Error('Click the extension icon and set up your model first.');
  const headers = { 'Content-Type': 'application/json' };
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
  let res;
  try {
    res = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model,
        temperature: 0.3,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: `<rough_prompt>\n${text}\n</rough_prompt>` }
        ]
      })
    });
  } catch {
    throw new Error('Could not reach your model. Check that it is running and the URL is right.');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error?.message || `Your model returned HTTP ${res.status}.`);
  const out = (data?.choices?.[0]?.message?.content || '').replace(/<think>[\s\S]*?<\/think>/g, '').trim();
  if (!out) throw new Error('Your model returned nothing.');
  return out;
}

chrome.runtime.onMessage.addListener((message, sender, reply) => {
  optimize(message.text).then(
    (result) => reply({ result }),
    (err) => reply({ error: err.message })
  );
  return true;
});
