/* global document, window -- runs in the browser (the user guide page) */
// The copy buttons of the user guide (R-WEB-11, UX RQ1): a button with `data-copy="<id>"` copies
// the text of the element with that id, as it reads on the page (○○ included), and says so on the
// button for a moment. Where the clipboard is refused, the text is selected to copy by hand.
// With `data-guide="<address>"` it copies the text of that file (llms.txt) and, after it, the
// request in `data-guide-request`: for an AI that cannot open the guide's address.
/** The guide's text with the request after it. */
async function withGuide({ guide, guideRequest }) {
  const response = await fetch(guide);
  if (!response.ok) throw new Error(`${guide}: ${String(response.status)}`);
  return `${(await response.text()).trim()}\n\n${guideRequest}\n`;
}

for (const button of document.querySelectorAll('button[data-copy]')) {
  const label = button.textContent;
  button.addEventListener('click', async () => {
    const source = document.getElementById(button.dataset.copy ?? '');
    if (source === null) return;
    const text = source.textContent.replace(/\s+/g, ' ').trim();
    const say = (words) => {
      button.textContent = words ?? label;
      setTimeout(() => {
        button.textContent = label;
      }, 1600);
    };
    if (button.dataset.guide !== undefined) {
      try {
        await navigator.clipboard.writeText(await withGuide(button.dataset));
        say(button.dataset.copied);
      } catch {
        say(button.dataset.failed);
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      say(button.dataset.copied);
    } catch {
      // No clipboard (an old browser, or permission refused): select it for Ctrl+C.
      const range = document.createRange();
      range.selectNodeContents(source);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
  });
}

// The video tabs of the tour (mouse control · shortcut control, M73): one video shows at a time; switching
// pauses the hidden one. Arrow keys move between the tabs (WAI-ARIA tabs pattern).
for (const list of document.querySelectorAll('.videos [role="tablist"]')) {
  const tabs = [...list.querySelectorAll('[role="tab"]')];
  const select = (tab) => {
    for (const other of tabs) {
      const on = other === tab;
      other.setAttribute('aria-selected', String(on));
      other.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(other.getAttribute('aria-controls') ?? '');
      if (panel === null) continue;
      panel.hidden = !on;
      if (!on) panel.querySelector('video')?.pause();
    }
  };
  for (const tab of tabs) {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (event) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (step === undefined) return;
      event.preventDefault();
      const next = tabs[(tabs.indexOf(tab) + step + tabs.length) % tabs.length];
      select(next);
      next.focus();
    });
  }
}
