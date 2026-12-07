import { createRenderer } from './render.mjs';

const byId = id => document.getElementById(id);
const canvas = byId('scene');
const renderer = createRenderer(canvas, byId('minimap'));
const form = byId('join-form');
const entry = byId('entry');
const error = byId('error');
const connection = byId('connection');
const skills = [...document.querySelectorAll('button[data-skill]')];
const keys = new Set();
const movementKeys = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
const weaponKeys = { Digit1: 'strike', Digit2: 'pulse', Digit3: 'heal' };
const playerColors = ['#c6a87b', '#82cbbb', '#a3b0dc', '#d09382'];
let token;
let stream;
let state;
let seq = 0;
let selected;
let lastRoster = '';
let lastFeed = '';

function setConnection(text, live = false) {
  connection.replaceChildren(document.createElement('i'), ' ' + text);
  connection.classList.toggle('live', live);
}

function showError(text) {
  error.textContent = text;
  error.hidden = !text;
}

function setBar(id, percent) {
  byId(id).style.width = Math.max(0, Math.min(100, percent)) + '%';
}

function syncHud(scene) {
  const self = scene.players.find(player => player.id === scene.self);
  if (!self) return;
  byId('rank').textContent = 'Luyện Khí · Tầng ' + self.level;
  byId('hp-text').textContent = self.hp + ' / ' + self.maxHp + ' HP';
  byId('qi-text').textContent = self.energy + ' / 100 Linh lực';
  setBar('hp-fill', self.hp * 100 / self.maxHp);
  setBar('qi-fill', self.energy);
  setBar('progress-fill', self.kills * 20);
  byId('progress-text').textContent = self.kills >= 5 ? 'Hoàn thành' : self.kills + ' / 5 đã hạ';
  byId('essence').textContent = self.essence + ' tinh phách';
  byId('xp-text').textContent = self.xp + ' / ' + (self.level * 58) + ' Tu vi';
  setBar('xp-fill', self.xp * 100 / (self.level * 58));
  byId('player-count').textContent = scene.players.length;

  const roster = scene.players.map(player => [player.id, player.name, player.level]).join('|');
  if (roster !== lastRoster) {
    lastRoster = roster;
    byId('players').replaceChildren(...scene.players.map(player => {
      const li = document.createElement('li');
      li.className = 'player-row';
      const sigil = document.createElement('span');
      sigil.className = 'player-sigil';
      sigil.textContent = '✧';
      sigil.style.color = playerColors[player.number % playerColors.length];
      const name = document.createElement('strong');
      name.textContent = player.name + (player.id === scene.self ? ' (bạn)' : '');
      const rank = document.createElement('small');
      rank.textContent = 'Tầng ' + player.level;
      li.append(sigil, name, rank);
      return li;
    }));
  }
  const feed = scene.feed.map(event => event.id).join(',');
  if (feed !== lastFeed) {
    lastFeed = feed;
    byId('feed').replaceChildren(...[...scene.feed].reverse().map(event => {
      const li = document.createElement('li');
      li.textContent = event.text;
      return li;
    }));
  }
  for (const button of skills) {
    const remaining = scene.cooldowns[button.dataset.skill];
    const badge = button.querySelector('.cooldown');
    button.disabled = Boolean(self.reviveIn || remaining > 0);
    badge.hidden = remaining <= 0;
    if (!badge.hidden) badge.textContent = (remaining / 1000).toFixed(1);
  }
  const target = scene.monsters.find(monster => monster.id === selected);
  byId('target').hidden = !target;
  if (target) byId('target').textContent = target.name + ' · ' + target.hp + ' HP';
  else { selected = undefined; renderer.select(undefined); }
  byId('defeat').hidden = !self.reviveIn;
  if (self.reviveIn) byId('defeat').textContent = 'Quay lại lối vào sau ' + Math.ceil(self.reviveIn / 1000) + ' giây';
}

function connect(joined) {
  token = joined.token;
  seq = 0;
  state = undefined;
  selected = undefined;
  renderer.reset();
  setConnection('Đang kết nối');
  stream = new EventSource('/api/events?token=' + encodeURIComponent(token));
  stream.addEventListener('message', event => {
    const incoming = JSON.parse(event.data);
    if (state && incoming.tick <= state.tick) return;
    if (!incoming.players.some(player => player.id === joined.id)) return;
    if (!state || !entry.hidden) {
      entry.hidden = true;
      setConnection('Đang ở trong cốc', true);
    }
    state = incoming;
    renderer.sync(incoming);
    syncHud(incoming);
  });
  stream.addEventListener('open', () => {
    if (state) setConnection('Đang ở trong cốc', true);
  });
  stream.addEventListener('error', () => {
    if (stream.readyState !== EventSource.CLOSED) {
      setConnection('Đang nối lại');
      return;
    }
    stream.close();
    token = undefined;
    state = undefined;
    renderer.reset();
    entry.hidden = false;
    form.querySelector('button').disabled = false;
    setConnection('Chưa kết nối');
    showError('Phiên chơi bị gián đoạn. Hãy vào lại cốc.');
  });
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  showError('');
  const button = form.querySelector('button');
  button.disabled = true;
  try {
    const response = await fetch('/api/join', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: byId('name').value }),
    });
    const joined = await response.json();
    if (!response.ok) throw new Error(joined.error);
    connect(joined);
  } catch (failure) {
    showError(failure.message || 'Chưa kết nối được với máy chủ.');
    button.disabled = false;
  }
});

function send(command) {
  if (!token || !state) return;
  fetch('/api/input', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
    body: JSON.stringify({ seq: ++seq, ...command }),
  }).catch(() => {});
}

function sendDirection() {
  const either = (...values) => Number(values.some(value => keys.has(value)));
  send({ direction: {
    x: either('KeyD', 'ArrowRight') - either('KeyA', 'ArrowLeft'),
    y: either('KeyS', 'ArrowDown') - either('KeyW', 'ArrowUp'),
  } });
}

function useSkill(skill) {
  const button = skills.find(item => item.dataset.skill === skill);
  if (!button.disabled) send({ skill, target: selected });
}

window.addEventListener('keydown', event => {
  if (!state || !entry.hidden || event.target instanceof HTMLInputElement) return;
  if (movementKeys.has(event.code)) {
    event.preventDefault();
    if (!keys.has(event.code)) {
      keys.add(event.code);
      renderer.markGround(undefined);
      sendDirection();
    }
  } else if (weaponKeys[event.code] && !event.repeat) {
    event.preventDefault();
    useSkill(weaponKeys[event.code]);
  }
});
window.addEventListener('keyup', event => {
  if (keys.delete(event.code)) sendDirection();
});
window.addEventListener('blur', () => {
  if (keys.size) {
    keys.clear();
    sendDirection();
  }
});
setInterval(() => { if (keys.size) sendDirection(); }, 250);
for (const button of skills) button.addEventListener('click', () => useSkill(button.dataset.skill));

canvas.addEventListener('pointerdown', event => {
  if (!state || !entry.hidden) return;
  const { point, target } = renderer.pointer(event.clientX, event.clientY);
  if (target) {
    selected = target;
    renderer.select(target);
  } else {
    renderer.markGround(point);
    send({ destination: point });
  }
});

setConnection('Chưa kết nối');
