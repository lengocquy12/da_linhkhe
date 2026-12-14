const HISTORY_LIMIT = 40;

export function createChatLog() {
  let map;
  let region = [];
  let system = [];
  let waiting = [];
  let systemId = 0;

  function enter(nextMap) {
    if (map === nextMap) return false;
    map = nextMap;
    region = waiting.filter(message => message.mapId === map);
    waiting = [];
    system = [];
    systemId = 0;
    return true;
  }

  return {
    enter,
    reset() {
      waiting = [];
      enter(undefined);
    },
    receive(message) {
      if (!map || typeof message.id !== 'string') return false;
      // A travel action can reach chat before the next snapshot catches up.
      const rows = message.mapId === map ? region : waiting;
      if (rows.some(row => row.id === message.id)) return false;
      rows.push(message);
      if (rows.length > HISTORY_LIMIT) rows.shift();
      return rows === region;
    },
    record(events) {
      const fresh = events.filter(event => event.id > systemId);
      if (!fresh.length) return false;
      systemId = fresh.at(-1).id;
      system = system.concat(fresh).slice(-HISTORY_LIMIT);
      return true;
    },
    lines: channel => channel === 'region' ? region : system,
  };
}

export function createHudChat(root, { submit, focusInput, exitInput, compact }) {
  const toggle = root.querySelector('#chat-toggle');
  const body = root.querySelector('#chat-body');
  const feed = root.querySelector('#chat-feed');
  const form = root.querySelector('#chat-form');
  const input = root.querySelector('#chat-input');
  const send = root.querySelector('#chat-send');
  const status = root.querySelector('#chat-status');
  const channels = [...root.querySelectorAll('[data-chat-channel]')];
  const log = createChatLog();
  let channel = 'region';
  let pending = false;
  let ready = false;
  let version = 0;

  function updateSend() {
    send.disabled = !ready || pending || !input.value.trim();
  }

  function paint(reset = false) {
    if (body.hidden) return;
    const atEnd = reset || feed.scrollHeight - feed.scrollTop - feed.clientHeight < 20;
    if (reset) feed.replaceChildren();
    const rows = log.lines(channel);
    const visible = new Set(rows.map(row => String(row.id)));
    const present = new Set();
    for (const item of [...feed.children]) {
      if (!visible.has(item.dataset.messageId)) item.remove();
      else present.add(item.dataset.messageId);
    }
    if (!rows.length) {
      const empty = document.createElement('li');
      empty.className = 'chat-empty';
      empty.textContent = channel === 'region' ? 'Chưa có tin nhắn trong vùng.' : 'Chưa có hoạt động.';
      feed.append(empty);
    }
    for (const row of rows) {
      if (present.has(String(row.id))) continue;
      const line = document.createElement('li');
      line.dataset.messageId = row.id;
      if (row.author) {
        const author = document.createElement('strong');
        author.textContent = row.author;
        line.append(author, ' ');
      }
      line.append(row.text);
      feed.append(line);
    }
    if (atEnd) feed.scrollTop = feed.scrollHeight;
  }

  function setChannel(next) {
    channel = next;
    for (const button of channels) button.setAttribute('aria-pressed', String(button.dataset.chatChannel === channel));
    form.hidden = channel !== 'region';
    status.textContent = '';
    paint(true);
  }

  function show(open) {
    body.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Thu gọn khung chat' : 'Mở khung chat');
    if (open) paint(true);
  }

  toggle.addEventListener('click', () => show(body.hidden));
  for (const button of channels) button.addEventListener('click', () => setChannel(button.dataset.chatChannel));
  input.addEventListener('focus', focusInput);
  input.addEventListener('input', updateSend);
  input.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    event.stopPropagation();
    exitInput();
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const draft = input.value;
    const text = draft.normalize('NFC').replace(/[\s\x00-\x1f\x7f-\x9f]+/g, ' ').trim();
    if (pending || !ready || !text) return;
    if (Array.from(text).length > 160) {
      status.textContent = 'Tin nhắn tối đa 160 ký tự.';
      return;
    }
    const current = version;
    pending = true;
    status.textContent = '';
    updateSend();
    const error = await submit(text);
    if (version !== current) return;
    pending = false;
    status.textContent = error;
    if (!error && input.value === draft) input.value = '';
    updateSend();
  });

  return {
    reset() {
      version++;
      pending = false;
      ready = false;
      root.hidden = true;
      log.reset();
      input.value = '';
      setChannel('region');
      show(!compact.matches);
      updateSend();
    },
    setReady(connected) {
      if (ready === connected) return;
      ready = connected;
      updateSend();
    },
    sync(mapId, events) {
      const changedMap = log.enter(mapId);
      const changedFeed = log.record(events);
      root.hidden = false;
      if (changedMap || (changedFeed && channel === 'system')) paint(changedMap);
    },
    receive(message) {
      if (log.receive(message) && channel === 'region') paint();
    },
  };
}
