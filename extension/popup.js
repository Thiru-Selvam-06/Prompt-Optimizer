const $ = (id) => document.getElementById(id);
const FIELDS = ['baseUrl', 'model', 'apiKey'];

chrome.storage.local.get(FIELDS).then((saved) => FIELDS.forEach((f) => ($(f).value = saved[f] || '')));

$('form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const values = Object.fromEntries(FIELDS.map((f) => [f, $(f).value.trim()]));
  values.baseUrl = values.baseUrl.replace(/\/+$/, '');
  const url = new URL(values.baseUrl);
  // Save first: the permission prompt can close this popup.
  const saving = chrome.storage.local.set(values);
  try {
    const granted = await chrome.permissions.request({ origins: [`${url.protocol}//${url.hostname}/*`] });
    await saving;
    $('status').textContent = granted ? 'Saved. Reload your ChatGPT or Claude tab.' : 'Permission was denied, so the model cannot be called.';
  } catch {
    $('status').textContent = 'Use an https address, or http only for localhost.';
  }
});
