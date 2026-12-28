const PROVIDERS = {
  groq: 'https://api.groq.com/openai/v1',
  openrouter: 'https://openrouter.ai/api/v1',
  custom: ''
};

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

const $ = (id) => document.getElementById(id);
const store = {
  get(k) { try { return localStorage.getItem(k) || ''; } catch { return ''; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} },
  del(k) { try { localStorage.removeItem(k); } catch {} }
};

async function api(path, body) {
  const base = $('baseUrl').value.trim().replace(/\/+$/, '');
  if (!base) throw new Error('Enter a base URL.');
  const key = $('apiKey').value.trim();
  const headers = {};
  if (key) headers.Authorization = `Bearer ${key}`;
  if (body) headers['Content-Type'] = 'application/json';
  let res;
  try {
    res = await fetch(base + path, { method: body ? 'POST' : 'GET', headers, body: body && JSON.stringify(body) });
  } catch {
    throw new Error('Could not reach the provider. Check the base URL and your connection.');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401) throw new Error('The API key was rejected.');
    if (res.status === 429) throw new Error('Rate limit reached. Wait a moment or pick another model.');
    throw new Error(data?.error?.message || `Request failed (HTTP ${res.status}).`);
  }
  if (!data) throw new Error('The provider sent an unreadable response.');
  return data;
}

function showModels(ids, selected) {
  $('model').replaceChildren(...ids.map((id) => new Option(id, id)));
  if (ids.includes(selected)) $('model').value = selected;
  $('status').textContent = $('model').value ? `· ${$('model').value}` : '· not connected';
}

function loadProvider() {
  const p = $('provider').value;
  $('baseUrl').value = store.get(`base:${p}`) || PROVIDERS[p];
  $('baseUrl').readOnly = p !== 'custom';
  $('apiKey').value = store.get(`key:${p}`);
  const model = store.get(`model:${p}`);
  showModels(model ? [model] : [], model);
}

async function connect() {
  const p = $('provider').value;
  const data = await api('/models');
  // Hide speech, safety and embedding models, which cannot rewrite text.
  const ids = (data.data || []).map((m) => m.id)
    .filter((id) => !/whisper|tts|guard|embed|orpheus/i.test(id))
    .sort((a, b) => b.endsWith(':free') - a.endsWith(':free') || a.localeCompare(b));
  if (!ids.length) throw new Error('No chat models found at this base URL.');
  showModels(ids, store.get(`model:${p}`));
  store.set('provider', p);
  store.set(`base:${p}`, $('baseUrl').value.trim());
  store.set(`key:${p}`, $('apiKey').value.trim());
  store.set(`model:${p}`, $('model').value);
}

async function optimize() {
  const text = $('input').value.trim();
  if (!text) throw new Error('Type a prompt first.');
  if (!$('model').value) {
    $('settings').open = true;
    throw new Error('Connect a model first.');
  }
  $('result').hidden = true;
  const data = await api('/chat/completions', {
    model: $('model').value,
    temperature: 0.3,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: `<rough_prompt>\n${text}\n</rough_prompt>` }
    ]
  });
  // Some open reasoning models include their thinking in the reply.
  const out = (data.choices?.[0]?.message?.content || '').replace(/<think>[\s\S]*?<\/think>/g, '').trim();
  if (!out) throw new Error('The model returned nothing. Try another model.');
  $('output').textContent = out;
  $('result').hidden = false;
}

async function run(button, label, task) {
  const original = button.textContent;
  button.disabled = true;
  button.textContent = label;
  $('error').textContent = '';
  try { await task(); }
  catch (err) { $('error').textContent = err.message; }
  finally { button.disabled = false; button.textContent = original; }
}

$('provider').addEventListener('change', loadProvider);
$('connect').addEventListener('click', () => run($('connect'), 'Connecting…', connect));
$('optimize').addEventListener('click', () => run($('optimize'), 'Optimizing…', optimize));
$('input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !$('optimize').disabled) $('optimize').click();
});
$('model').addEventListener('change', () => {
  store.set(`model:${$('provider').value}`, $('model').value);
  $('status').textContent = `· ${$('model').value}`;
});
$('forget').addEventListener('click', () => {
  store.del(`key:${$('provider').value}`);
  $('apiKey').value = '';
});
$('copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText($('output').textContent);
    $('copy').textContent = 'Copied';
    setTimeout(() => ($('copy').textContent = 'Copy'), 1500);
  } catch {
    $('error').textContent = 'Could not copy. Select the text instead.';
  }
});

$('provider').value = PROVIDERS.hasOwnProperty(store.get('provider')) ? store.get('provider') : 'groq';
loadProvider();
$('settings').open = !$('model').value;
