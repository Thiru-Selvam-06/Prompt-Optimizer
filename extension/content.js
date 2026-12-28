// Floating button, independent of each site's layout.
const button = document.createElement('button');
button.type = 'button';
button.textContent = 'Optimize prompt';
button.style.cssText = 'position:fixed;right:16px;bottom:96px;z-index:2147483647;padding:8px 14px;border:0;border-radius:18px;background:#c2410c;color:#fff;font:600 14px system-ui,sans-serif;cursor:pointer';
document.body.appendChild(button);

const findInput = () => document.querySelector('#prompt-textarea, div.ProseMirror[contenteditable="true"]');

// Keep the cursor in the text box when the button is pressed.
button.addEventListener('mousedown', (e) => e.preventDefault());

button.addEventListener('click', async () => {
  const input = findInput();
  const text = input?.innerText.trim();
  if (!text) return alert('Type a prompt in the box first.');
  button.disabled = true;
  button.textContent = 'Optimizing…';
  try {
    const { result, error } = await chrome.runtime.sendMessage({ text });
    if (error) throw new Error(error);
    if (input.innerText.trim() !== text) throw new Error('The text changed while optimizing, so nothing was replaced.');
    input.focus();
    document.execCommand('selectAll');
    document.execCommand('insertText', false, result);
  } catch (err) {
    alert(err.message);
  } finally {
    button.disabled = false;
    button.textContent = 'Optimize prompt';
  }
});
