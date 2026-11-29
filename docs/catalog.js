// Tabs: every [role="tablist"] works on its own (arrows, Home, End).
function selectTab(tab) {
  const list = tab.closest('[role="tablist"]');
  for (const other of list.querySelectorAll('[role="tab"]')) {
    const active = other === tab;
    other.setAttribute('aria-selected', String(active));
    other.tabIndex = active ? 0 : -1;
    const panel = document.getElementById(other.getAttribute('aria-controls'));
    if (panel) panel.hidden = !active;
  }
}

for (const list of document.querySelectorAll('[role="tablist"]')) {
  const tabs = [...list.querySelectorAll('[role="tab"]')];
  for (const [index, tab] of tabs.entries()) {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', (event) => {
      const target = { ArrowLeft: tabs[(index - 1 + tabs.length) % tabs.length], ArrowRight: tabs[(index + 1) % tabs.length], Home: tabs[0], End: tabs[tabs.length - 1] }[event.key];
      if (!target) return;
      event.preventDefault();
      selectTab(target);
      target.focus();
    });
  }
}

// Links to #id: show the target where it is (switch tab, open the skill) and scroll to it. No popups.
function reveal(hash) {
  const target = hash.length > 1 && document.getElementById(decodeURIComponent(hash.slice(1)));
  if (!target) return false;
  const panel = target.closest('[role="tabpanel"]');
  if (panel) selectTab(document.querySelector(`[aria-controls="${panel.id}"]`));
  if (target.matches('details')) target.open = true;
  target.scrollIntoView({ block: 'start' });
  return true;
}

document.addEventListener('click', (event) => {
  if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const link = event.target.closest('a[href^="#"]');
  if (!link || link.getAttribute('href') === '#') return;
  if (reveal(link.getAttribute('href'))) {
    event.preventDefault();
    history.pushState(null, '', link.getAttribute('href'));
  }
});
addEventListener('hashchange', () => reveal(location.hash));
reveal(location.hash);

function setupInstall() {
  const hostNotes = {
    codex: 'Mở task mới trong repo sản phẩm, chọn skill start của ak và gửi việc cần làm.',
    claude: 'Tải lại plugin, mở repo sản phẩm rồi gọi /ak với việc cần làm.',
    cursor: 'Tải lại Cursor, mở repo sản phẩm rồi gọi /ak với việc cần làm.',
    agy: 'Cần có agy trên PATH. Sau khi cài, tải lại Antigravity và chọn skill start của ak.',
  };

  const command = document.getElementById('install-command');
  const note = document.getElementById('host-note');
  const status = document.getElementById('copy-status');
  const copy = document.getElementById('copy-command');
  if (!command || !copy) return;
  const setup = command.textContent.split('\n').slice(0, -1).join('\n');

  for (const input of document.querySelectorAll('input[name="host"]')) {
    input.addEventListener('change', () => {
      if (!input.checked) return;
      command.textContent = `${setup}\nbash install.sh --${input.value}`;
      note.textContent = hostNotes[input.value];
      status.textContent = '';
    });
  }

  copy.addEventListener('click', async () => {
    const selectedCommand = command.textContent;
    try {
      await navigator.clipboard.writeText(selectedCommand);
      if (command.textContent === selectedCommand) status.textContent = 'Đã sao chép lệnh cài đặt.';
    } catch {
      if (command.textContent !== selectedCommand) return;
      const range = document.createRange();
      range.selectNodeContents(command);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Lệnh đã được chọn. Dùng phím tắt sao chép.';
    }
  });
}

setupInstall();
