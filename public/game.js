import { createRenderer } from './render.mjs';
import { createProfilePanels, cultivationProgress, firstGearOffer, gearConfirmation, profileSkillState } from './profile-panels.mjs';
import { endgameLedger } from './final-realms-scene.mjs';
import { mountBestiary } from './bestiary.mjs';
import { paintSkillIcon } from './skill-art.mjs';
import { expandFrame, PACKED_ACTORS } from './network-frame.mjs';
import { ascension, fieldObjective, firstTrialGuide, firstTrialTransition, routeObjective, trialBand,
  breakthroughGuide, fixedChoicePoint, guideMove, pinnedQuest, questChoicePoint, questTarget, questPlan, sameAction, routeCheck, stepKey } from './quest-guide.mjs';
import { createLinhLoPanel } from './linh-lo-panel.mjs';
import { createHudChat } from './hud-chat.mjs';
import { createFieldHud } from './field-hud.mjs';
import { isWalkGate } from './motion.mjs';

const byId = id => document.getElementById(id);
const canvas = byId('scene');
const field = byId('field');
const characterHud = byId('character-hud');
const skillHud = byId('skill-hud');
const characterName = byId('character-name');
const mapButton = byId('open-map');
const settlementTravelButton = byId('settlement-travel');
const renderer = createRenderer(canvas, byId('minimap'));
const form = byId('join-form');
const entry = byId('entry');
const error = byId('error');
const connection = byId('connection');
const profileSelect = byId('saved-profile');
const tabs = [...document.querySelectorAll('[data-panel]')];
const fieldNavigation = byId('field-navigation');
const journeyPanel = byId('journey-panel');
const journeyOpeners = [...document.querySelectorAll('[data-open-journey]')];
const questLauncher = byId('open-journey');
const questCardBox = byId('quest-card');
let hudPlan, choicePrompt, lastArrival, nextQuestClick = 0;
// Vitals, buffs, practice and first-item offers vary in height between snapshots.
new ResizeObserver(([entry]) => {
  field.style.setProperty('--status-height', Math.ceil(entry.contentRect.height) + 'px');
}).observe(document.querySelector('.field-status'));
const profileDock = byId('profile-shortcuts');
const pathChoiceButton = byId('open-path-choice');
const profileDialog = byId('profile-dialog');
const profileTabs = [...profileDialog.querySelectorAll('[data-profile-tab]')];
const profileOpeners = [...document.querySelectorAll('[data-open-profile]')];
const profileKeys = { KeyC: 'character', KeyI: 'bag', KeyK: 'skills', KeyB: 'bestiary' };
const hotbar = document.querySelector('.skills');
const skills = [...hotbar.querySelectorAll('button[data-skill]')];
const aimPanel = byId('skill-aim');
const aimLabel = byId('skill-aim-label');
const aimSelf = byId('skill-aim-self');
const keys = new Set();
const movementKeys = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
const weaponKeys = Object.fromEntries(skills.filter(button => button.dataset.skill !== 'basic')
  .map(button => ['Digit' + button.getAttribute('aria-keyshortcuts'), button]));
const shortcutEditor = byId('shortcut-editor');
const fieldHud = createFieldHud({
  renderer, canvas, sendAction, feedback: showFieldFeedback, weaponKeys,
  prepareEditor() {
    closeJourney();
    cancelGroundAim();
    stopBasic();
    if (keys.size) {
      keys.clear();
      sendDirection();
    }
  },
});
const fixedChoiceActions = new Set(['chooseSpillRoute', 'chooseDuocThuyenRoute']);
const retryActions = new Set(['interact', 'pickup', 'startTrial', 'teleport', 'chooseEscortRoute', ...fixedChoiceActions, 'equipMartial', 'learnManual', 'slotManual', 'chooseDivine']);
const playerColors = ['#c6a87b', '#82cbbb', '#a3b0dc', '#d09382'];
const fieldRange = 70;
const markerReach = marker => marker.interactionRange ?? fieldRange;
const withinMarkerReach = (self, marker) => Boolean(marker && distance(self, marker) <= markerReach(marker));
const interactionVerbs = { npc: 'Nói chuyện', resource: 'Thu thập', station: 'Mở bàn', shrine: 'Xem',
  gate: 'Kiểm tra', teleport: 'Mở Truyền Tống Trận', loot: 'Nhặt' };
const profileStorageKey = 'linh-khe-characters-v1';
const formatCount = new Intl.NumberFormat('vi-VN');
const phamGioiLocations = {
  'loi-te-phong': [53, 8],
  'thien-mon-dai': [26, 16],
  'hop-luu-son': [48, 26],
  'vo-khich-son': [18, 34],
  'an-vu-linh-khe': [29, 46],
  'ngoai-hai-thach-than': [83, 32],
  'hai-tram': [65, 47],
  'vuc-cuu-trieu': [81, 61],
  'thon-pham-dang': [59, 68],
  'tram-tinh-mon': [40, 58],
  'thanh-vong-tinh': [22, 69],
  'coc-lam-vu': [42, 82],
  'lam-vu-thon': [17, 89],
};
let token;
let stream;
let streamEpoch = 0;
let streamReady = false;
let state;
let seq = 0;
let selected;
let groundAim;
let basicHeld = false;
let pendingRoute;
let preferredFieldMarker;
let pinnedQuestId;
let closeMarker;
let lastRoster = '';
let lastFeed = '';
let lastFieldEvent = 0;
let fieldFeedbackTimer, ascensionTimer;
const victory = byId('ascension');
const reminders = byId('craft-reminder');
reminders.addEventListener('click', () => {
  reminders.setAttribute('aria-expanded', String(reminders.getAttribute('aria-expanded') !== 'true'));
  syncQuestObjective(state, localPlayer(), state.monsters.find(m => m.id === selected));
});
const gearOffer = byId('first-gear');
const viewedGear = new Set();
let gearStatus;
let gearRequest;
let gearTimer;
let activePanel = 'journal';
let teleportOrigin;
let pendingPath, viewedPath;
let panelSignature = '';
let dialogueSignature = '';
let lastDismissedDialogue = '';
let sending = Promise.resolve();
let activeProfile = 'character';
let bestiary;
let bestiaryRegion;
let queuedFieldTravel;

const hudChat = createHudChat(byId('game-chat'), {
  compact: window.matchMedia('(max-width: 959px), (max-height: 530px)'),
  focusInput: () => {
    cancelGroundAim();
    stopBasic();
    if (keys.size) {
      keys.clear();
      sendDirection();
    }
  },
  exitInput: () => canvas.focus({ preventScroll: true }),
  submit: async text => {
    try {
      const response = await fetch('/api/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, text, mapId: state?.map.id }),
      });
      if (response.ok) return '';
      const result = await response.json();
      return typeof result.error === 'string' ? result.error : 'Chưa gửi được tin nhắn.';
    } catch {
      return 'Chưa kết nối được kênh Vùng.';
    }
  },
});

const linhLo = createLinhLoPanel(byId('panel-workshop'), {
  visible: () => !journeyPanel.hidden && activePanel === 'workshop' && Boolean(state?.campaign?.linhLo),
  dispatch: send,
  station: id => {
    const marker = markerFor(id);
    if (marker) guideToMarker(marker);
  },
  source: guideLinhLoSource,
  changeGear,
  gearStatus: () => gearStatus,
  showItem: item => profileView.openSlot(item.slot, item.id),
});

const profileView = createProfilePanels({
  character: byId('panel-character'),
  bag: byId('panel-bag'),
  skills: byId('panel-skills'),
}, {
  paintPortrait: renderer.paintPortrait?.bind(renderer),
  canOpenJournal: () => !field.classList.contains('quest-danger'),
  trialAction() {
    const q = firstTrialGuide(state.campaign);
    if (!q) return;
    const plan = currentPlan(q);
    return { plan, label: plan.label, status: plan.title, details: plan.hint,
      target: plan.kind === 'paths' ? 'paths' : 'field' };
  },
  guideBreakthrough(plan) {
    if (!streamReady || !state) return;
    const { campaign } = state;
    const guide = breakthroughGuide(campaign);
    profileDialog.close();
    if (plan) return actOnQuest(plan);
    if (guide?.target === 'paths') return setPanel('paths', true);
    if (guide?.target === 'field') return closeJourney(true);
    if (guide?.target === 'marker') {
      const { mapId, pointId, status } = campaign.breakthrough;
      if (mapId !== state.map.id) return travelToRegion(mapId, { markerId: pointId });
      guideToQuestPoint(trialMarker(state));
      if (status === 'ready') showFieldFeedback('Nhấn E hoặc chạm nút vào ải tại bia.');
      return;
    }
    if (campaign.breakthrough?.status === 'quest') pinQuest(undefined);
    setPanel('journal', true);
  },
  showRequirements: () => {
    profileDialog.close();
    setPanel('journal', true);
  },
  showPaths: () => {
    profileDialog.close();
    setPanel('paths', true);
  },
  showBag: () => openProfile('bag', true),
  showCharacter: () => openProfile('character', true),
  showSkills: () => openProfile('skills', true),
  showWorkshop: () => {
    profileDialog.close();
    setPanel('workshop', true);
  },
  showUpgrade: id => {
    profileDialog.close();
    linhLo.select('nang', id, true);
    setPanel('workshop', true);
  },
  sendAction, changeGear,
  gearStatus: () => gearStatus,
  getVendor: scene => vendorMarker(scene.campaign),
  gotoVendor: marker => {
    profileDialog.close();
    guideToMarker(marker);
  },
  gotoSource: guideToSource,
  useSkill: id => {
    if (!useSkill(id)) return;
    profileDialog.close();
    if (groundAim) canvas.focus({ preventScroll: true });
  },
});

function create(tag, className, content) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (content !== undefined) element.textContent = content;
  return element;
}

function listHeading(text) {
  return create('h3', 'section-title', text);
}

function actionButton(label, action, { disabled = false, primary = false } = {}) {
  const button = create('button', 'action-button' + (primary ? ' action-primary' : ''), label);
  button.type = 'button';
  button.disabled = disabled;
  button.addEventListener('click', action);
  return button;
}

function detailRow(title, note, description, action) {
  const row = create('article', 'detail-row');
  const header = create('header');
  header.append(create('strong', '', title));
  if (note) header.append(create('small', 'item-count', note));
  row.append(header);
  if (description) row.append(create('p', '', description));
  if (action) row.append(action);
  return row;
}

function counts(value) {
  return formatCount.format(value ?? 0);
}

function setConnection(text, live = false) {
  const label = ' ' + text;
  if (connection.textContent === label && connection.classList.contains('live') === live &&
      field.classList.contains('sync-pending') === (!live && !streamReady)) return;
  for (const panel of document.querySelectorAll('#field > :not(#entry), #profile-dialog .profile-panel')) {
    panel.inert = !live && !streamReady;
  }
  field.classList.toggle('sync-pending', !live && !streamReady);
  byId('profile-connection').hidden = live || streamReady;
  connection.replaceChildren(document.createElement('i'), label);
  connection.classList.toggle('live', live);
}

function showError(text) {
  error.textContent = text;
  error.hidden = !text;
}

function setBar(id, ratio) {
  byId(id).style.width = Math.max(0, Math.min(1, ratio)) * 100 + '%';
}

function profilesFromStorage() {
  try {
    const profiles = JSON.parse(localStorage.getItem(profileStorageKey) || '[]');
    return Array.isArray(profiles) ? profiles.filter(profile =>
      typeof profile?.name === 'string' && typeof profile?.saveKey === 'string') : [];
  } catch {
    return [];
  }
}

let profiles = profilesFromStorage();

function showProfiles() {
  byId('saved-character').hidden = profiles.length === 0;
  profileSelect.replaceChildren(...profiles.map((profile, index) => {
    const option = create('option', '', profile.name);
    option.value = index;
    return option;
  }));
}

function rememberProfile(joined, name) {
  if (typeof joined.saveKey !== 'string') return;
  profiles = [{ name, saveKey: joined.saveKey }, ...profilesFromStorage()
    .filter(profile => profile.saveKey !== joined.saveKey)].slice(0, 12);
  try {
    localStorage.setItem(profileStorageKey, JSON.stringify(profiles));
  } catch {
    // Current play still works when the browser blocks local storage.
  }
  showProfiles();
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function localPlayer(scene = state) {
  return scene?.players.find(player => player.id === scene.self);
}

function clearRoute(keepTravel = false) {
  if (!keepTravel) queuedFieldTravel = undefined;
  if (pendingRoute?.quest) renderer.markGround(undefined);
  pendingRoute = undefined;
  preferredFieldMarker = undefined;
  renderer.selectMarker?.(undefined);
  byId('walking-guide').hidden = true;
}

function cancelRoute() {
  const self = localPlayer();
  if (pendingRoute && self && !self.reviveIn && pendingRoute.mapId === state.map.id) send({ destination: { x: self.x, y: self.y } });
  clearRoute();
  renderer.markGround(undefined);
  canvas.focus({ preventScroll: true });
}

function clearTarget() {
  stopBasic();
  selected = undefined;
  renderer.select(undefined);
}

function send(command) {
  if (!token || !state || !streamReady) return;
  const activeToken = token;
  const requestEpoch = streamEpoch;
  const body = JSON.stringify({ seq: ++seq, ...command });
  sending = sending.then(async () => {
    if (!streamReady || token !== activeToken || requestEpoch !== streamEpoch) return;
    const accepted = await fetch('/api/input', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + activeToken },
      body,
    }).then(response => response.ok, () => false);
    if (token === activeToken && !accepted && retryActions.has(command.action)) {
      const feedback = 'Chưa nhận được phản hồi. Kiểm tra mục tiêu trước khi thử lại.';
      if (command.action === 'teleport' && teleportOrigin) showTeleportFeedback(feedback);
      else showFieldFeedback(feedback);
    }
    if (token !== activeToken || requestEpoch !== streamEpoch ||
        !streamReady || stream?.readyState !== EventSource.OPEN) return;
    if (!accepted) pauseInputs();
    setConnection(accepted ? 'Đang chơi' : 'Đang nối lại', accepted);
    return accepted;
  });
  return sending;
}

function stopBasic() {
  if (!basicHeld) return;
  basicHeld = false;
  const button = skills.find(skill => skill.dataset.skill === 'basic');
  button.classList.remove('held');
  send({ basicMode: 'stop' });
}

function startBasic() {
  if (basicHeld || localPlayer()?.reviveIn || state.campaign?.trial?.status === 'active') return;
  cancelGroundAim();
  clearRoute();
  basicHeld = true;
  const button = skills.find(skill => skill.dataset.skill === 'basic');
  button.classList.add('held');
  send({ basicMode: 'start', target: selected });
}

function sendAction(action, target) {
  if (action === 'interact' || action === 'startTrial') lastDismissedDialogue = '';
  return send({ action, target });
}

// The HTTP acknowledgement only means input was received. Wait for the
// authoritative slot change, even if the response itself was lost.
function changeGear(item, removing = false) {
  if (!streamReady || gearStatus?.pending || !state) return;
  const request = { item, removing, before: state.campaign };
  gearRequest = request;
  gearStatus = { id: item.id, pending: true };
  clearTimeout(gearTimer);
  gearTimer = setTimeout(() => {
    if (gearRequest !== request) return;
    gearStatus = { id: item.id, error: true };
    renderPanel();
    renderProfile(state);
  }, 3500);
  sendAction(removing ? 'unequip' : 'equip', removing ? item.slot : item.id);
  renderPanel();
  renderProfile(state);
}

function observeGear(campaign) {
  if (!gearRequest) return;
  const { before, item, removing } = gearRequest;
  const confirmed = gearConfirmation(before, campaign, item, removing);
  if (!confirmed) return;
  clearTimeout(gearTimer);
  gearRequest = undefined;
  viewedGear.add(item.id);
  gearStatus = { id: item.id, ...confirmed };
  gearTimer = setTimeout(() => {
    gearStatus = undefined;
    renderPanel();
    renderProfile(state);
  }, 10000);
}

gearOffer.addEventListener('click', () => {
  if (gearOffer.dataset.item === 'wolf-hint') {
    viewedGear.add('wolf-hint');
    gearOffer.hidden = true;
    const wolf = state.monsters.filter(m => m.kind === 'wolf' && !m.story && !m.mirage && m.hp > 0)
      .sort((a,b) => distance(localPlayer(), a) - distance(localPlayer(), b))[0];
    if (wolf) {
      guideToQuestPoint({ ...wolf, hunt: true });
      showFieldFeedback('Thử đánh thường rồi dùng Lạc Diệp. Đòn có thể hụt hoặc bạo kích.');
    } else showFieldFeedback('Chưa có Lang Sương ở gần. Có thể tiếp tục nhiệm vụ.');
    return;
  }
  const item = firstGearOffer(state.campaign);
  if (!item) return;
  viewedGear.add(item.id);
  gearOffer.hidden = true;
  profileView.openSlot(item.slot ?? item.kind, item.id);
});

function trialMarker(scene) {
  const trial = scene?.campaign?.trial;
  if (scene?.campaign?.breakthrough?.pathMissing) return;
  if (trial?.status !== 'ready') return undefined;
  return scene.campaign.markers.find(marker =>
    trial.pointId ? marker.id === trial.pointId : marker.kind === 'shrine');
}

function actionForMarker(marker) {
  if (marker.kind === 'loot') return 'pickup';
  return trialMarker(state)?.id === marker.id ? 'startTrial' : 'interact';
}

function performInteraction(marker, action) {
  if (marker.returnArray && marker.kind === 'teleport') return openTeleportMap(marker);
  if (action === 'interact') {
    if (marker.kind === 'station') setPanel('workshop');
    if (marker.merchant === true && marker.kind !== 'station') {
      openProfile('bag', true);
      profileView.openTrade();
    }
    if (marker.id === 'bia-thu-phai' && state.campaign.pathAvailable) setPanel('paths', true);
  }
  sendAction(action, marker.id);
}

function guideToMarker(marker, action) {
  const self = localPlayer();
  if (!self || self.reviveIn || !marker || marker.nonInteractive) return;
  if (pendingRoute?.quest) cancelRoute();
  else clearRoute();
  clearTarget();
  const walkThrough = isWalkGate(marker);
  const inRange = walkThrough ? distance(self, marker) <= marker.walkRadius : withinMarkerReach(self, marker);
  action ??= actionForMarker(marker);
  if (marker.kind !== 'station' || !inRange) closeJourney(true);
  // A click on a distant shrine may guide the player but cannot opt into the trial.
  const gate = action === 'startTrial' && firstTrialGuide(state.campaign);
  if (gate) return actOnQuest(currentPlan(gate));
  if (inRange) {
    performInteraction(marker, action);
    return;
  }
  keys.clear();
  const destination = { x: marker.x, y: marker.y };
  pendingRoute = walkThrough ? { destination, mapId: state.map.id } : { marker, action, mapId: state.map.id };
  renderer.markGround(marker);
  renderer.selectMarker?.(marker.id);
  byId('walking-status').textContent = 'Đang đến ' + marker.name;
  byId('walking-guide').hidden = false;
  send({ destination });
}

function guideToQuestPoint(point, quest) {
  if (!point || !canNavigate()) return;
  if (!quest && isWalkGate(point)) return guideToMarker(point);
  const self = localPlayer();
  cancelRoute();
  clearTarget();
  keys.clear();
  closeJourney(true);
  cancelGroundAim();
  const markerId = point.hunt ? undefined : point.id;
  const stopDistance = point.hunt && !point.id ? 0 : 68;
  const command = guideMove(self, point, isWalkGate(point) ? { range: point.walkRadius, stopDistance: 0 }
    : point.hunt ? { stopDistance, range: stopDistance } : undefined);
  if (!command) {
    preferredFieldMarker = point.nonInteractive ? undefined : markerId;
    renderer.selectMarker?.(preferredFieldMarker);
    refreshFieldControls(state, self);
    return;
  }
  const now = Date.now();
  pendingRoute = { mapId: state.map.id, destination: command.destination,
    quest: quest && { ...quest, mapId: state.map.id, destination: command.destination,
      huntId: point.hunt ? point.id : undefined,
      last: { x: self.x, y: self.y }, moved: now, expires: now + 30000 },
    fieldMarker: point.nonInteractive ? undefined : markerId };
  renderer.markGround(command.destination);
  renderer.selectMarker?.(markerId);
  byId('walking-status').textContent = point.label ?? ('Đang đến ' + point.name);
  byId('walking-guide').hidden = Boolean(quest);
  send(command);
}

function refreshFieldControls(scene, self) {
  refreshQuestWalk(scene, self);
  if (pendingRoute && (pendingRoute.mapId !== scene.map.id || self.reviveIn)) clearRoute();
  if (pendingRoute) {
    if (pendingRoute.destination && distance(self, pendingRoute.destination) <= 4) {
      const { fieldMarker } = pendingRoute;
      clearRoute();
      renderer.markGround(undefined);
      preferredFieldMarker = fieldMarker;
      renderer.selectMarker?.(fieldMarker);
    } else if (pendingRoute.marker && distance(self, pendingRoute.marker) <= markerReach(pendingRoute.marker)) {
      const { marker, action } = pendingRoute;
      clearRoute();
      performInteraction(marker, action);
    }
  }
  const markers = scene.campaign?.trial?.status === 'active' ? [] : scene.campaign?.markers ?? [];
  let shortest = Infinity;
  closeMarker = undefined;
  if (!self.reviveIn && !pendingRoute && !queuedFieldTravel) {
    const tracked = fieldObjective(scene.campaign, pinnedQuestId);
    const plan = tracked && currentPlan(tracked);
    const preferredId = plan && ['interact','choices','craft','enter'].includes(plan.kind) ? plan.point?.id : preferredFieldMarker;
    const preferred = markers.find(marker =>
      marker.id === preferredId && !marker.nonInteractive && !isWalkGate(marker));
    if (preferred && withinMarkerReach(self, preferred)) closeMarker = preferred;
    else if (preferredFieldMarker) clearRoute();
    if (!closeMarker) {
      for (const marker of markers) {
        // Leave the previous objective on the map, not as the E prompt in combat.
        if (plan?.point?.hunt && marker.kind !== 'loot' && !marker.highlight) continue;
        if (marker.nonInteractive || isWalkGate(marker)) continue;
        const gap = distance(self, marker);
        if (gap <= markerReach(marker) && gap <= shortest) {
          shortest = gap;
          closeMarker = marker;
        }
      }
    }
  }
  const interact = byId('interact');
  interact.hidden = !closeMarker;
  if (closeMarker) {
    const trial = actionForMarker(closeMarker) === 'startTrial';
    const gate = scene.campaign?.endgame?.nodes?.find(node => node.id === closeMarker.id && node.open === false);
    const verb = trial ? 'Vào ' + scene.campaign.trial.name
      : gate ? 'Đang khép' : closeMarker.interactionVerb ||
        (closeMarker.merchant && closeMarker.kind !== 'station' ? 'Giao dịch' : interactionVerbs[closeMarker.kind]) || 'Tương tác';
    interact.querySelector('span').textContent = ' ' + (trial || closeMarker.returnArray ? verb : verb + ' · ' + closeMarker.name);
  }
  byId('field-interact').hidden = !closeMarker && (!pendingRoute || Boolean(pendingRoute.quest));

  const trial = scene.campaign?.trial;
  const band = byId('trial-band');
  band.hidden = trial?.status !== 'active';
  const water = trialBand(scene.campaign);
  field.classList.toggle('water-trial', Boolean(water));
  if (!band.hidden) {
    byId('trial-name').textContent = water?.title ??
      [trial.name, 'Đợt ' + trial.round + '/' + trial.rounds, trial.rhythm].filter(Boolean).join(' · ');
    byId('trial-timer').textContent = water?.timer ?? (Number.isFinite(trial.remainingMs)
      ? Math.ceil(trial.remainingMs / 1000) + ' giây' : '');
    const warning = byId('trial-warning');
    warning.hidden = !water?.warning;
    if (warning.textContent !== (water?.warning || '')) warning.textContent = water?.warning || '';
    const hint = byId('trial-hint');
    const instruction = water?.hint ?? trial.hint;
    hint.hidden = !instruction;
    if (instruction && hint.textContent !== instruction) hint.textContent = instruction;
  }
}

function syncDialogue(dialogue) {
  if (choicePrompt) {
    const q = state.campaign.quests.find(q => stepKey(q) === choicePrompt.key);
    if (q && currentPlan(q).kind === 'choices') dialogue = choicePrompt.dialog;
    else choicePrompt = undefined;
  }
  const signature = dialogue ? JSON.stringify([dialogue.speaker, dialogue.text, dialogue.choices]) : '';
  const panel = byId('dialogue');
  panel.hidden = !signature || signature === lastDismissedDialogue;
  const choices = byId('dialogue-choices');
  const firstChoice = dialogue?.choices?.[0];
  const choiceQuest = firstChoice && state.campaign.quests.find(quest => quest.choices?.some(choice =>
    choice.id === firstChoice.id && choice.action === firstChoice.action));
  const self = localPlayer();
  const choicePoint = questChoicePoint(choiceQuest, state, self);
  choices.hidden = !dialogue?.choices?.length || !withinMarkerReach(self, choicePoint);
  if (signature === dialogueSignature) return;
  dialogueSignature = signature;
  if (dialogue) {
    byId('dialogue-speaker').textContent = dialogue.speaker;
    byId('dialogue-text').textContent = dialogue.text;
  }
  choices.replaceChildren(...routeChoiceButtons(dialogue?.choices));
}

function syncRoster(scene) {
  byId('player-count').textContent = scene.playerCount ?? scene.players.length;
  const roster = scene.players.map(player => [player.id, player.name, player.realmName, player.level]).join('|');
  if (roster !== lastRoster) {
    lastRoster = roster;
    byId('players').replaceChildren(...scene.players.map(player => {
      const li = create('li', 'player-row');
      const sigil = create('span', 'player-sigil', '✧');
      sigil.style.color = playerColors[player.number % playerColors.length];
      const name = create('strong', '', player.name + (player.id === scene.self ? ' (bạn)' : ''));
      const rank = create('small', '', 'Tầng ' + player.level);
      if (player.realmName) rank.title = player.realmName;
      li.append(sigil, name, rank);
      return li;
    }));
  }
  const feed = scene.feed.map(event => event.id).join(',');
  if (feed !== lastFeed) {
    lastFeed = feed;
    byId('feed').replaceChildren(...[...scene.feed].reverse().map(event => create('li', '', event.text)));
    const latest = scene.feed[scene.feed.length - 1]?.text;
    byId('activity-preview').textContent = latest ?? 'Chưa có hoạt động.';
    const notes = scene.feed.filter(event => event.id > lastFieldEvent).reverse();
    if (queuedFieldTravel?.quest && notes.some(event => /^(Chờ hết giao tranh để chuyển vùng|Hoàn thành mục tiêu trước|Hãy dẫn Thợ Nêm|Quay lại Cọc trắng)/.test(event.text))) {
      clearRoute();
      renderer.markGround(undefined);
    }
    const fieldEvent = notes.find(event => event.code === 'skill-blocked' ||
      /^(Hộ Mạch Đan · |Thu được |Nhặt được |Đến gần để nhặt đồ|Nguồn tài nguyên đang hồi lại|Hãy đến gần|Chọn đường tại |Hoàn thành |Chờ hết giao tranh để chuyển vùng|Hãy dẫn Thợ Nêm|Đợi Thợ Nêm|Quay lại Cọc trắng)/.test(event.text));
    if (teleportOrigin) {
      const warning = notes.find(event =>
        /^(Chờ hết giao tranh để chuyển vùng|Hãy tới gần Truyền Tống Trận|Chỉ truyền tống tới bản đồ đã từng ghé|Hãy dẫn Thợ Nêm)/.test(event.text));
      if (warning) showTeleportFeedback(warning.text);
    }
    if (scene.feed.length) lastFieldEvent = Math.max(lastFieldEvent, scene.feed.at(-1).id);
    if (fieldEvent) showFieldFeedback(fieldEvent.text);
  }
}

function showFieldFeedback(text) {
  const feedback = byId('field-feedback');
  feedback.firstElementChild.textContent = text;
  feedback.hidden = false;
  clearTimeout(fieldFeedbackTimer);
  fieldFeedbackTimer = setTimeout(() => { feedback.hidden = true; }, 2700);
}

function showTeleportFeedback(text = '') {
  const feedback = byId('teleport-feedback');
  feedback.textContent = text;
  feedback.hidden = !text;
}

function syncWorldBoss(scene, self) {
  const personalStory = scene.campaign?.duocThuyen?.bossStory ?? scene.campaign?.endgame?.boss?.story;
  const bosses = scene.monsters.filter(monster => !monster.mirage &&
    (['world-boss', 'regional-boss'].includes(monster.rank) || monster.story === 'coast-true-guard' ||
      personalStory && monster.story === personalStory) &&
    distance(self, monster) <= 430);
  const boss = bosses.find(monster => personalStory && monster.story === personalStory) ??
    bosses.reduce((closest, monster) => !closest || distance(self, monster) < distance(self, closest)
      ? monster : closest, null);
  byId('world-boss').hidden = !boss || boss.id === selected;
  if (!boss) return;
  byId('world-boss-name').textContent = boss.name;
  const phaseCount = boss.phaseCount || (boss.rank === 'world-boss' ? 3 : 2);
  const phase = personalStory && boss.story === personalStory && boss.phaseName
    ? boss.phaseName : 'Pha ' + (boss.phase || 1) + '/' + phaseCount;
  if (boss.id === selected) return phase;
  byId('world-boss-phase').textContent = phase + (boss.armored ? ' · Hộ giáp' : boss.exposedFor > 0 ? ' · Sơ hở' : '');
  byId('world-boss-health').textContent = counts(boss.hp) + ' / ' + counts(boss.maxHp) + ' HP';
  setBar('world-boss-hp', boss.hp / boss.maxHp);
}

function syncHud(scene) {
  const self = localPlayer(scene);
  if (!self) return;
  const campaign = scene.campaign;
  field.classList.toggle('p0c', Boolean(campaign?.p0c));
  characterHud.hidden = !campaign;
  skillHud.hidden = !campaign;
  if (characterName.textContent !== self.name) characterName.textContent = self.name;
  hudChat.sync(scene.map.id, scene.feed);
  const portrait = byId('profile-portrait');
  if (portrait.dataset.portrait !== (self.path || '')) {
    portrait.dataset.portrait = self.path || '';
    portrait.hidden = !self.path;
    portrait.parentElement.classList.toggle('has-portrait', Boolean(self.path));
    if (self.path) renderer.paintPortrait?.(portrait, self.path);
  }
  const { level, xp, ceiling, floor, atCap, nextTierLabel } = cultivationProgress(campaign, self);
  byId('region-name').textContent = scene.map.name;
  mapButton.title = 'Bản đồ vùng · ' + scene.map.name;
  const location = campaign?.realmName ?? 'Phàm giới';
  byId('field-location').textContent = scene.map.settlement ? 'Khu an toàn · ' + location : location;
  byId('rank').textContent = (campaign?.realmName ?? 'Luyện Khí') + ' · Tầng ' + level;
  byId('hp-text').textContent = self.hp + ' / ' + self.maxHp + ' HP';
  const energyMax = campaign?.attributes?.energyMax ?? 100;
  byId('qi-text').textContent = self.energy + ' / ' + energyMax + ' Linh lực';
  byId('xp-text').textContent = atCap ? 'Viên mãn · ' + counts(xp) + ' tu vi' : nextTierLabel;
  fieldNavigation.hidden = !campaign;
  syncSettlementTravel(scene, self);
  profileDock.hidden = !campaign;
  const practice = campaign?.practice?.choices;
  pathChoiceButton.hidden = !campaign?.pathAvailable && !practice;
  const pathLabel = practice ? 'Công pháp' : 'Chọn đường tu';
  if (pathChoiceButton.textContent !== pathLabel) pathChoiceButton.textContent = pathLabel;
  setBar('hp-fill', self.hp / self.maxHp);
  setBar('qi-fill', self.energy / energyMax);
  for (const button of profileOpeners) button.disabled = !campaign;
  setBar('xp-fill', atCap ? 1 : (xp - floor) / Math.max(1, ceiling - floor));
  syncRoster(scene);
  const selectedPhase = syncWorldBoss(scene, self);
  const divine = campaign?.martial?.divine;
  const divineOpen = Boolean(campaign?.skills?.divine?.name);
  const divineState = divineOpen ? profileSkillState(scene, self, 'divine') : undefined;
  const divineReady = divineState?.code === 'ready';
  const divineCue = byId('divine-cue');
  const divineStatus = divineReady ? 'Đủ thế phát động · Phím 5' : divineState?.message;
  divineCue.hidden = !divineOpen;
  divineCue.dataset.ready = String(divineReady && !(scene.cooldowns.divine > 0));
  const divineText = divine?.practice ? 'Diễn tập · ' + divineStatus : divineStatus;
  if (divineCue.textContent !== divineText) divineCue.textContent = divineText;
  hotbar.classList.toggle('expanded', Boolean(campaign?.martial?.slots?.length));
  const fifth = weaponKeys.Digit5;
  const fifthSlot = divineOpen ? 'divine' : 'slot5';
  if (fifth.dataset.skill !== fifthSlot) {
    if (groundAim?.slot === fifth.dataset.skill) cancelGroundAim();
    fifth.dataset.skill = fifthSlot;
    fifth.classList.toggle('skill-divine', divineOpen);
    if (divineOpen) fifth.setAttribute('aria-describedby', 'divine-cue');
    else {
      fifth.removeAttribute('aria-describedby');
      delete fifth.dataset.ready;
    }
  }
  for (const button of skills) {
    const slot = button.dataset.skill;
    const skill = campaign?.skills?.[slot];
    const remaining = scene.cooldowns[slot] ?? 0;
    const badge = button.querySelector('.cooldown');
    const icon = button.querySelector('.slot-icon');
    const name = button.querySelector('.skill-name');
    if (skill?.recast) button.dataset.recast = 'true';
    else delete button.dataset.recast;
    button.hidden = !skill?.name && !campaign?.martial?.slots?.some(entry => entry.id === slot);
    if (slot === 'divine') button.dataset.ready = String(divineReady && remaining <= 0);
    const status = skill?.name ? profileSkillState(scene, self, slot) : undefined;
    button.classList.toggle('empty', !skill?.name);
    if (skill?.name) {
      paintSkillIcon(icon, skill.icon);
      name.textContent = skill.name;
      button.title = slot === 'basic'
        ? (skill.technique || skill.name) + ' · Giữ phím cách để đánh liên tục'
        : skill.name + (skill.cost ? ' · ' + skill.cost + ' linh lực' : '') + (skill.aim === 'ground' ? ' · Chọn điểm thi triển' : skill.aim === 'ally' ? ' · Chọn người nhận' : '');
      if (skill.healing) button.title += ' · Hồi ' + skill.healing + ' HP';
      if (slot === 'divine') button.title += ' · ' + divineStatus;
      else if (status.code !== 'ready') button.title += ' · ' + status.message;
      if (skill.recast) button.title += ' · ' + secondCastHint(skill);
    } else if (!button.hidden) {
      if (icon.dataset.skillIcon) {
        delete icon.dataset.skillIcon;
        icon.removeAttribute('style');
      }
      name.textContent = campaign.martial.canEdit ? 'Gán chiêu' : 'Ô trống';
      button.title = 'Ô kỹ năng ' + button.getAttribute('aria-keyshortcuts') + ' · Mở K tại vòng nghỉ để gán chiêu';
    }
    const fullHealth = status?.code === 'full-health';
    button.disabled = status ? status.code !== 'ready' : !campaign?.martial?.canEdit;
    badge.hidden = !skill?.name || (remaining <= 0 && !fullHealth);
    badge.classList.toggle('full-health', fullHealth);
    if (groundAim?.slot === slot && skill?.aim === 'ally') {
      const targets = scene.skillRestrictions?.healTargets;
      aimSelf.hidden = skill.id === 'heal' && targets && !targets.includes(self.id);
    }
    if (!badge.hidden) badge.textContent = remaining > 0 ? (remaining / 1000).toFixed(1) : 'Đầy HP';
    if (groundAim?.slot === slot && (button.disabled || skill?.aim !== groundAim.mode || skill.id !== groundAim.id)) cancelGroundAim();
    if (skill?.aim === 'ground' || skill?.aim === 'ally') button.setAttribute('aria-pressed', String(groundAim?.slot === slot));
    else button.removeAttribute('aria-pressed');
  }
  const target = scene.monsters.find(monster => monster.id === selected);
  fieldHud.sync(scene, self, target);
  byId('target').hidden = !target;
  if (target) {
    const uncertain = (target.mirage || target.mirageHidden) && !(target.revealedFor > 0);
    byId('target-fill').parentElement.hidden = uncertain;
    if (!uncertain) setBar('target-fill', target.hp / target.maxHp);
    const health = counts(target.hp) + ' / ' + counts(target.maxHp) + ' HP';
    byId('target-health').textContent = uncertain ? target.name : [target.name, target.element, selectedPhase, health].filter(Boolean).join(' · ');
    const cue = byId('target-intent');
    const exposed = !uncertain && target.exposedFor > 0;
    cue.textContent = target.intent ? [target.intent.name, target.intent.hint].filter(Boolean).join(' · ')
      : uncertain ? 'Chưa rõ thật giả' : exposed ? 'Sơ hở · Phản công' : target.bossHint || '';
    cue.hidden = !cue.textContent;
    cue.classList.toggle('exposed', exposed && !target.intent);
  } else if (selected) clearTarget();
  if (self.reviveIn || campaign?.trial?.status === 'active') stopBasic();
  byId('defeat').hidden = !self.reviveIn;
  if (self.reviveIn) byId('defeat').textContent = 'Hồi sinh tại lối vào sau ' + Math.ceil(self.reviveIn / 1000) + ' giây';
  if (campaign) {
    observeGear(campaign);
    linhLo.observe(scene);
    if (teleportOrigin && !canUseTeleportOrigin(scene, self)) closeJourney(true);
    refreshFieldControls(scene, self);
    syncDialogue(trialBand(campaign) ? null : campaign.dialogue);
    syncQuestObjective(scene, self, target);
    renderPanel();
    renderProfile(scene);
  }
}

function setPanel(panel, focusTab = false) {
  cancelGroundAim();
  if (!state?.campaign || !entry.hidden) return;
  const workshop = panel === 'workshop' && Boolean(state.campaign.linhLo);
  const teleport = panel === 'teleport';
  if ((panel === 'journal' || workshop) && byId('field').classList.contains('quest-danger')) return;
  if (journeyPanel.hidden) {
    stopBasic();
    if (keys.size) {
      keys.clear();
      sendDirection();
    }
  }
  journeyPanel.hidden = false;
  journeyPanel.dataset.view = panel;
  journeyPanel.dataset.linhLo = String(workshop);
  activePanel = panel;
  if (!teleport) teleportOrigin = undefined;
  panelSignature = '';
  for (const opener of journeyOpeners) {
    opener.setAttribute('aria-expanded', String(opener.dataset.openJourney === panel));
  }
  for (const tab of tabs) {
    const active = tab.dataset.panel === panel;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    byId(tab.getAttribute('aria-controls')).hidden = !active;
    if (active) byId('journey-title').textContent = workshop ? 'Linh Lô' : tab.textContent;
    if (active && focusTab && panel !== 'journal') {
      const focus = tab.getClientRects().length ? tab : byId('close-journey');
      focus.focus({ preventScroll: true });
    }
  }
  if (state.campaign.p0c && panel === 'paths') hideAscension();
  if (panel === 'journal' && focusTab) byId('close-journey').focus({ preventScroll: true });
  byId('panel-teleport').hidden = !teleport;
  if (teleport) {
    byId('journey-title').textContent = 'Bản đồ Phàm giới';
    if (focusTab) byId('close-journey').focus({ preventScroll: true });
  } else showTeleportFeedback();
  renderPanel();
  byId('panel-' + panel).scrollTop = 0;
}

function closeJourney(focusCanvas = false) {
  if (journeyPanel.hidden) return;
  journeyPanel.hidden = true;
  pendingPath = viewedPath = undefined;
  teleportOrigin = undefined;
  showTeleportFeedback();
  for (const opener of journeyOpeners) opener.setAttribute('aria-expanded', 'false');
  if (focusCanvas) canvas.focus({ preventScroll: true });
}

function renderProfile(scene) {
  if (!profileDialog.open || !scene?.campaign) return;
  if (activeProfile !== 'bestiary') {
    profileView.render(activeProfile, scene);
    return;
  }
  if (!bestiary) {
    bestiaryRegion = scene.map.id;
    bestiary = mountBestiary(byId('panel-bestiary'), {
      currentRegion: bestiaryRegion,
      isRegionOpen,
      onLocate: locateBestiaryEntry,
    });
  } else if (bestiaryRegion !== scene.map.id) {
    bestiaryRegion = scene.map.id;
    bestiary.setRegion(bestiaryRegion);
  } else {
    bestiary.refresh?.();
  }
}

function openProfile(tab, focusTab = false) {
  if (!state?.campaign || !entry.hidden) return;
  cancelGroundAim();
  closeJourney();
  activeProfile = tab;
  profileView.closeDetail();
  for (const button of profileTabs) {
    const selected = button.dataset.profileTab === tab;
    button.setAttribute('aria-selected', String(selected));
    button.tabIndex = selected ? 0 : -1;
    const panel = byId(button.getAttribute('aria-controls'));
    panel.hidden = !selected;
    if (!selected) continue;
    byId('profile-title').textContent = button.textContent;
  }
  if (!profileDialog.open) {
    stopBasic();
    if (keys.size) {
      keys.clear();
      sendDirection();
    }
    profileDialog.showModal();
  }
  renderProfile(state);
  // A closed dialog has no layout box. Reset scrolling once the selected panel is visible.
  byId('panel-' + tab).scrollTop = 0;
  if (focusTab) profileTabs.find(button => button.dataset.profileTab === tab)?.focus({ preventScroll: true });
}

function hideAscension() {
  clearTimeout(ascensionTimer);
  victory.hidden = true;
}

function celebrate(campaign) {
  victory.querySelector('strong').textContent = campaign.realmName + ' · Tầng ' + campaign.level;
  victory.querySelector('span').textContent = 'Đã mở ' + campaign.paths.length + ' môn phái';
  victory.hidden = false;
  ascensionTimer = setTimeout(hideAscension, 3600);
}

function resetPanels() {
  hideAscension();
  reminders.setAttribute('aria-expanded', 'false');
  field.classList.remove('p0c', 'water-trial');
  clearTimeout(gearTimer);
  gearStatus = gearRequest = undefined;
  viewedGear.clear();
  gearOffer.hidden = true;
  if (profileDialog.open) profileDialog.close();
  closeJourney();
  fieldNavigation.hidden = true;
  questCardBox.hidden = true;
  hudPlan = choicePrompt = lastArrival = undefined;
  nextQuestClick = 0;
  pinnedQuestId = undefined;
  profileDock.hidden = true;
  characterHud.hidden = true;
  skillHud.hidden = true;
  delete field.dataset.inGame;
  fieldHud.reset();
  hudChat.reset();
  for (const button of profileOpeners) button.disabled = true;
  bestiary?.destroy?.();
  bestiary = undefined;
  queuedFieldTravel = undefined;
  profileView.reset();
}

function isRegionOpen(regionId) {
  return state?.map.id === regionId || Boolean(state?.campaign.regions.find(region => region.id === regionId)?.open);
}

function canNavigate() {
  return Boolean(streamReady && state && !localPlayer()?.reviveIn && state.campaign?.trial?.status !== 'active');
}

function canUseTeleportOrigin(scene, self) {
  if (!teleportOrigin || teleportOrigin.mapId !== scene?.map.id || !self || self.reviveIn ||
      scene.campaign?.trial?.status === 'active') return false;
  const point = scene.campaign?.markers.find(marker =>
    marker.id === teleportOrigin.id && marker.kind === 'teleport' && marker.returnArray);
  return withinMarkerReach(self, point);
}

function openTeleportMap(marker) {
  teleportOrigin = { id: marker.id, mapId: state.map.id };
  if (!canUseTeleportOrigin(state, localPlayer())) {
    teleportOrigin = undefined;
    return;
  }
  showTeleportFeedback();
  setPanel('teleport', true);
}

function teleportToRegion(mapId) {
  if (activePanel !== 'teleport' || journeyPanel.hidden) return;
  if (!canUseTeleportOrigin(state, localPlayer())) return closeJourney(true);
  const destination = state.campaign.regions.find(region => region.id === mapId);
  if (!destination?.visited || mapId === state.map.id) return;
  showTeleportFeedback();
  sendAction('teleport', mapId);
}

function settlementDestination(scene) {
  const { map, campaign } = scene;
  if (!campaign) return undefined;
  const id = map.settlement ? map.huntMapId : map.townMapId ?? campaign.homeTownId;
  return campaign.regions.find(region => region.id === id && region.open && region.id !== map.id);
}

function syncSettlementTravel(scene, self) {
  const destination = settlementDestination(scene);
  settlementTravelButton.hidden = !destination;
  if (!destination) return;
  const goingHunting = scene.map.settlement;
  const label = goingHunting ? 'Ra bãi săn · ' + destination.name : 'Về ' + destination.name;
  if (settlementTravelButton.title !== label) {
    settlementTravelButton.title = label;
    settlementTravelButton.setAttribute('aria-label', label);
    settlementTravelButton.dataset.mode = goingHunting ? 'hunt' : 'settlement';
  }
  settlementTravelButton.disabled = Boolean(self.reviveIn || scene.campaign.trial?.status === 'active');
}

function useSettlementTravel() {
  if (!canNavigate()) return;
  const destination = settlementDestination(state);
  if (!destination) return;
  const gate = state.campaign.markers.find(marker => marker.kind === 'gate' && marker.travelTo === destination.id);
  const escort = gate && state.campaign.quests.find(quest => quest.mapId === state.map.id && quest.target === gate.id);
  if (escort?.escortRecovery) guideToQuestPoint(questTarget(escort, state, localPlayer()));
  else if (escort) guideToMarker(gate);
  else travelToRegion(destination.id);
}

function walkToPoint(point) {
  if (!canNavigate() || !Number.isFinite(point?.x) || !Number.isFinite(point?.y)) return false;
  closeJourney(true);
  clearRoute();
  clearTarget();
  keys.clear();
  const { x, y } = point;
  renderer.markGround({ x, y });
  send({ destination: { x, y } });
  return true;
}

function locateBestiaryEntry(point) {
  if (!canNavigate() || !isRegionOpen(point.regionId)) return;
  if (state.map.id === point.regionId) {
    if (walkToPoint(point)) profileDialog.close();
    return;
  }
  travelToRegion(point.regionId, { point });
}

function guideToSource(source) {
  if (!source || !canNavigate()) return;
  const { mapId, id } = source;
  if (!isRegionOpen(mapId)) {
    profileDialog.close();
    showFieldFeedback('Hoàn thành chính tuyến để mở vùng có nguồn võ học.');
    return;
  }
  if (state.map.id !== mapId) {
    travelToRegion(mapId, { markerId: id });
    return;
  }
  profileDialog.close();
  const marker = markerFor(id);
  if (marker) guideToQuestPoint(marker);
  else showFieldFeedback('Nguồn võ học chưa xuất hiện. Xem bước đang làm trong Nhiệm vụ.');
}

function guideLinhLoSource(route) {
  if (!route || !canNavigate()) return;
  if (state.map.id !== route.mapId) {
    travelToRegion(route.mapId, { ...route, materialSource: true });
  } else if (route.point) {
    guideToQuestPoint(route.point);
  } else {
    const marker = markerFor(route.markerId);
    if (marker) guideToQuestPoint(marker);
    else showFieldFeedback('Nguồn này chưa xuất hiện. Xem điều kiện trong Nhiệm vụ.');
  }
}

function travelToRegion(mapId, destination) {
  if (!canNavigate() || state.map.id === mapId || !isRegionOpen(mapId)) return;
  profileDialog.close();
  cancelGroundAim();
  closeJourney(true);
  cancelRoute();
  // On a hunting ground, walk back inside the return gate first. Only a server
  // transition can resume this route. A combat refusal needs a fresh user tap.
  const self = localPlayer();
  const gate = destination?.quest && !state.map.settlement &&
    state.campaign.markers.find(m => isWalkGate(m) && m.travelTo === mapId);
  const viaGate = gate && distance(self, gate) > gate.walkRadius &&
    (!state.map.sanctuary || distance(self, state.map.sanctuary) > state.map.sanctuary.radius);
  if (viaGate) guideToQuestPoint(gate, { ...destination.quest, name: gate.name });
  const expires = Date.now() + (viaGate ? 30000 : 8000);
  queuedFieldTravel = destination && { ...destination, mapId, expires,
    quest: destination.quest && { ...destination.quest, from: state.map.id, mapId, expires } };
  renderer.markGround(undefined);
  clearTarget();
  if (keys.size) {
    keys.clear();
    sendDirection();
  }
  canvas.focus({ preventScroll: true });
  if (!viaGate) sendAction('travel', mapId);
}

function markerFor(target) {
  return state.campaign.markers.find(marker => marker.id === target);
}

function buildTravelAction(mapId, label, destination) {
  const region = state.campaign.regions.find(region => region.id === mapId);
  return actionButton(label ?? ('Đến ' + (region?.name ?? 'vùng nhiệm vụ')),
    () => travelToRegion(mapId, destination), { disabled: !region?.open, primary: true });
}

function syncQuestObjective(scene, self, selectedEnemy) {
  const { campaign } = scene;
  const waterPhase = campaign.story?.water?.phase;
  const danger = self.reviveIn || campaign.trial?.status === 'active' || selectedEnemy?.intent ||
    waterPhase === 'warning' || waterPhase === 'active' || campaign.duocThuyen?.wave?.remainingMs > 0 ||
    scene.monsters.some(monster => monster.intent && distance(self, monster) <= 430);
  byId('field').classList.toggle('quest-danger', Boolean(danger));
  for (const opener of journeyOpeners) {
    const name = opener.dataset.openJourney;
    if (name === 'journal' || name === 'workshop') opener.disabled = Boolean(danger && (name === 'journal' || campaign.linhLo));
  }
  if (danger && (activePanel === 'journal' || (activePanel === 'workshop' && campaign.linhLo))) closeJourney(true);
  questCardBox.hidden = Boolean(self.reviveIn || campaign.trial?.status === 'active');
  const offer = !danger && firstGearOffer(campaign);
  gearOffer.hidden = !offer || viewedGear.has(offer.id) || Boolean(gearStatus?.pending);
  if (!gearOffer.hidden) {
    gearOffer.dataset.item = offer.id;
    const text = offer.heal ? (self.hp >= self.maxHp ? 'Đã đầy sinh lực · Giữ đan để dùng sau'
      : offer.name + ' · Hồi ' + Math.min(offer.heal, self.maxHp - self.hp) + ' HP ›') : 'So sánh ' + offer.name + ' ›';
    if (gearOffer.textContent !== text) gearOffer.textContent = text;
  }
  if (!danger && !offer && campaign.playtest?.swordHint && campaign.realm === 0 &&
      campaign.equipment.weapon?.id === 'phan-luu-doan-kiem' && scene.map.id === 'coc-lam-vu' &&
      !viewedGear.has('wolf-hint')) {
    gearOffer.hidden = false;
    if (gearOffer.dataset.item !== 'wolf-hint') {
      gearOffer.dataset.item = 'wolf-hint';
      gearOffer.textContent = 'Thử kiếm trên Lang Sương ›';
    }
  }
  const quest = fieldObjective(campaign, pinnedQuestId);
  const plan = quest && currentPlan(quest);
  hudPlan = plan;
  const guideQuest = firstTrialGuide(campaign);
  const guiding = guideQuest && quest?.id === guideQuest.id;
  // Keep both secondary actions accessible without stacking over the objective and dialogue.
  const folded = campaign.p0c && campaign.realm === 0 && !danger && !gearOffer.hidden && campaign.practice?.choices;
  reminders.hidden = !folded;
  if (folded) {
    const open = reminders.getAttribute('aria-expanded') === 'true';
    const text = open ? 'Thu gọn' : offer?.heal && self.hp >= self.maxHp
      ? 'Đã đầy sinh lực · Giữ đan để dùng sau ▾' : (offer?.heal ? 'Đan' : 'Trang bị') + ' · Công pháp  ▾';
    if (reminders.textContent !== text) reminders.textContent = text;
    pathChoiceButton.hidden = gearOffer.hidden = !open;
  } else if (campaign.p0c) {
    pathChoiceButton.hidden = Boolean(guideQuest || danger || (!campaign.pathAvailable && !campaign.practice?.choices));
  }
  const walking = pendingRoute?.quest ?? queuedFieldTravel?.quest;
  if (guideQuest && !guiding && walking?.id === guideQuest.id) {
    // A side pin must survive navigation started in Đường tu. Keep a separate Stop in this case.
    byId('walking-status').textContent = currentPlan(guideQuest).title;
    byId('field-interact').hidden = byId('walking-guide').hidden = false;
  }
  questCardBox.classList.toggle('breakthrough', Boolean(guiding));
  questCardBox.classList.toggle('retry', Boolean(guiding && quest.failed));
  const guide = pinnedQuestId !== null && breakthroughGuide(campaign);
  const title = plan?.title || (campaign.finished ? 'Ký lục Phàm giới' :
    guide ? guide.status : pinnedQuestId === null ? 'Chưa ghim nhiệm vụ' : campaign.endgame?.objective || 'Nhiệm vụ');
  const kind = plan?.kind ?? 'details';
  const step = quest?.stepTotal ? ' · Bước ' + quest.stepNumber + '/' + quest.stepTotal : '';
  const branch = quest?.side || quest?.optional ? 'Việc phụ' : 'Chính tuyến';
  const update = (id, value) => {
    if (byId(id).textContent !== value) byId(id).textContent = value;
  };
  update('quest-step', !guiding ? branch + step : quest.type === 'path' ? 'Đường tu' :
    quest.failed ? 'Thử Mạch · Trúng 2 đợt nước' : 'Đột phá · Luyện Khí → Trúc Cơ');
  update('quest-objective', title);
  update('quest-hint', guiding && quest.failed && kind !== 'enter' ? 'Ra khỏi cả hai vòng' :
    plan?.hint || guide?.label || 'Mở nhật ký');
  update('quest-cta', plan?.label || 'Chi tiết');
  questLauncher.dataset.kind = kind;
  questLauncher.title = title;
  questLauncher.disabled = !canNavigate() || kind === 'wait' || (danger && ['details','craft','choices'].includes(kind));
  const arrival = ['select','choices','interact','craft','enter'].includes(kind) && plan?.point ? plan.key + kind + plan.point.id : '';
  if (arrival !== lastArrival) {
    lastArrival = arrival;
    if (arrival && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      byId('quest-cta').animate([{boxShadow:'0 0 0 1px #ffdf94'}, {boxShadow:'0 0 0 7px #ffdf9400'}], {duration:680});
    }
  }
  renderer.guideQuest(questCardBox.hidden ? undefined : plan?.point);
  // Keep the physical E binding, with only one visible action for the same marker.
  if (closeMarker && closeMarker.id === plan?.point?.id && ['interact','choices','craft','enter'].includes(kind)) {
    byId('interact').hidden = byId('field-interact').hidden = true;
  }
}

function currentPlan(quest, markerId) {
  return questPlan(quest, state, localPlayer(), { walking: pendingRoute?.quest ?? queuedFieldTravel?.quest, selected, markerId });
}

function pinQuest(id) {
  cancelRoute();
  choicePrompt = undefined;
  pinnedQuestId = id;
  syncQuestObjective(state, localPlayer(), state.monsters.find(m => m.id === selected));
  panelSignature = '';
  renderPanel();
  byId('panel-journal').scrollTop = 0;
}

function actOnQuest(displayed, markerId) {
  if (!canNavigate()) return;
  const q = routeObjective(state.campaign, displayed?.id);
  const plan = q && currentPlan(q, markerId);
  if (!sameAction(displayed, plan)) return;
  const { point, kind } = plan;
  if (kind === 'stop') {
    cancelRoute();
    closeJourney(true);
    syncQuestObjective(state, localPlayer(), state.monsters.find(m => m.id === selected));
    return;
  }
  if (kind === 'wait' || performance.now() < nextQuestClick) return;
  if (field.classList.contains('quest-danger') && ['details','choices','craft'].includes(kind)) return;
  nextQuestClick = performance.now() + 350;
  if (kind === 'paths') return setPanel('paths', true);
  if (kind === 'enter') {
    if (state.campaign.breakthrough.status !== 'ready' || trialMarker(state) !== point ||
        !withinMarkerReach(localPlayer(), point)) return;
    closeJourney(true);
    clearRoute();
    clearTarget();
    return sendAction('startTrial', point.id);
  }
  if (kind === 'details') return setPanel('journal', true);
  if (kind === 'choices') {
    closeJourney(true);
    lastDismissedDialogue = dialogueSignature = '';
    const dialog = { speaker: point.name, text: q.text, choices: q.choices };
    choicePrompt = { key: plan.key, dialog };
    syncDialogue(dialog);
    byId('dialogue-choices').querySelector('button')?.focus({preventScroll:true});
    return;
  }
  if (kind === 'craft') return setPanel('workshop', true);
  if (kind === 'interact') {
    if (point.nonInteractive || !withinMarkerReach(localPlayer(), point) || markerFor(point.id) !== point) return;
    if (!markerId && closeMarker && closeMarker.id !== point.id && !isWalkGate(point)) {
      showFieldFeedback('Hãy đến đúng ' + point.name + '.');
      return;
    }
    return guideToMarker(point);
  }
  if (kind === 'select') {
    if (!state.monsters.some(m => m.id === point.id && m.hp > 0 && !m.mirage)) return;
    cancelRoute();
    closeJourney(true);
    stopBasic();
    selected = point.id;
    renderer.select(selected);
    return;
  }
  if (q.id !== firstTrialGuide(state.campaign)?.id && fieldObjective(state.campaign, pinnedQuestId)?.id !== q.id) pinQuest(q.id);
  const route = { key: plan.key, id: q.id, name: point?.name ?? q.title };
  if (kind === 'travel') {
    if (isRegionOpen(plan.region)) travelToRegion(plan.region, { quest: route });
  } else if (kind === 'walk') {
    guideToQuestPoint(point, route);
  }
  syncQuestObjective(state, localPlayer(), state.monsters.find(m => m.id === selected));
}

function useFieldAction() {
  if (hudPlan && ['interact','craft','choices','enter'].includes(hudPlan.kind)) return actOnQuest(hudPlan);
  if (closeMarker && canNavigate()) guideToMarker(closeMarker);
}

function refreshQuestWalk(scene, self) {
  const route = pendingRoute?.quest ?? queuedFieldTravel?.quest;
  if (!route) return;
  const now = Date.now();
  const status = routeCheck(route, scene, self, now);
  if (status === 'moving') {
    route.moved = now;
    route.last = { x: self.x, y: self.y };
  } else if (status === 'continue') {
    queuedFieldTravel = undefined;
    const quest = routeObjective(scene.campaign, route.id);
    const next = currentPlan(quest);
    if (next.kind === 'walk') guideToQuestPoint(next.point, { id: quest.id, name: next.point.name, key: next.key });
    else if (next.kind === 'details') showFieldFeedback('Chưa thấy mục tiêu ở vùng này. Xem Chi tiết.');
  } else if (status === 'cancel' || status === 'expired' || status === 'stuck') {
    cancelRoute();
    if (status !== 'cancel') showFieldFeedback((status === 'stuck' ? 'Đã dừng vì đứng yên.' : 'Đã hết thời gian chờ.') + ' Nhấn Tự đi để thử lại.');
  }
}

function routeChoiceButtons(choices = []) {
  return choices.map(choice => {
    const action = fixedChoiceActions.has(choice.action) ? choice.action : 'chooseEscortRoute';
    const button = actionButton(choice.label, () => {
      if (!canNavigate() || button.disabled) return;
      const quest = state.campaign.quests.find(q => q.choices?.some(c => c.id === choice.id && c.action === choice.action));
      if (!withinMarkerReach(localPlayer(), questChoicePoint(quest, state, localPlayer()))) return;
      choicePrompt = undefined;
      button.disabled = true;
      sendAction(action, choice.id);
      setTimeout(() => { button.disabled = false; }, 600);
    }, { primary: true });
    if (choice.description) button.title = choice.description;
    return button;
  });
}

function questAction(quest, markerId) {
  const plan = currentPlan(quest, markerId);
  if (plan.kind === 'details' || plan.kind === 'choices' || (markerId && plan.kind === 'stop')) return;
  return actionButton(markerId ? plan.point.name : plan.label, () => actOnQuest(plan, markerId),
    { disabled: plan.kind === 'wait', primary: !markerId });
}

function questRewards(reward, title) {
  if (!reward) return undefined;
  const rewards = [];
  if (reward.xp) rewards.push(counts(reward.xp) + ' tu vi');
  if (reward.coins) rewards.push(counts(reward.coins) + ' linh thạch');
  for (const item of reward.items ?? []) rewards.push(item.name + ' ×' + counts(item.count));
  if (rewards.length) return create('p', 'quest-rewards', [title, ...rewards].filter(Boolean).join(' · '));
  return undefined;
}

function journalDetail(key, title, caption, openDetails) {
  const details = create('details', 'quest-clue');
  details.dataset.detail = key;
  details.open = openDetails.has(key);
  details.append(create('summary', '', title), create('p', '', caption));
  return details;
}

function questCard(quest, scene, isPinned, openDetails) {
  const card = create('article', 'objective');
  card.dataset.status = quest.status;
  card.dataset.pinned = String(isPinned);
  const plan = currentPlan(quest);
  const { point, title: text } = plan;
  const head = create('header', 'quest-card-head');
  const heading = create('div', 'quest-heading');
  if (text) heading.append(create('p', 'quest-next', text));
  heading.append(create('h3', '', quest.title));
  head.append(heading);
  if (quest.stepNumber) {
    const step = create('small', 'quest-step', 'Bước ' + quest.stepNumber + '/' + quest.stepTotal);
    step.setAttribute('aria-label', 'Bước ' + quest.stepNumber + ' trên ' + quest.stepTotal);
    head.append(step);
  }
  card.append(head);
  const controls = create('div', 'quest-card-controls');
  const action = questAction(quest);
  if (action) controls.append(action);
  controls.append(actionButton(isPinned ? 'Gỡ ghim' : 'Ghim mục tiêu', () => pinQuest(isPinned ? null : quest.id)));
  card.append(controls);
  if (quest.text && quest.text !== text) card.append(journalDetail('text:' + quest.id, 'Nội dung', quest.text, openDetails));
  if (point?.label && quest.escortRecovery) card.append(create('p', 'quest-condition', 'Thợ Nêm đang đợi ở ' + point.name + '.'));
  if (point?.respawning || (quest.type === 'kill' && !point && quest.mapId === scene.map.id)) {
    card.append(create('p', 'quest-condition', (point?.name ?? 'Quái mục tiêu') + ' chưa xuất hiện lại.'));
  }
  if (quest.rule) card.append(journalDetail('rule:' + quest.id, 'Xem gợi ý', quest.rule, openDetails));
  const cycle = scene.campaign.endgame?.cycle;
  if (quest.lateBeat && cycle && quest.mapId === scene.map.id) {
    card.append(create('p', 'quest-timer', cycle.label + ' · đổi nhịp sau ' + Math.ceil(cycle.remainingMs / 1000) + ' giây'));
  }
  if (quest.holdRemaining > 0) card.append(create('p', 'quest-timer', 'Giữ vị trí thêm ' + Math.ceil(quest.holdRemaining / 1000) + ' giây'));
  if (quest.summary) card.append(journalDetail('clue:' + quest.id, 'Manh mối', quest.summary, openDetails));
  if (quest.choices?.length) {
    const choicePoint = questChoicePoint(quest, scene, localPlayer(scene));
    if (withinMarkerReach(localPlayer(scene), choicePoint) && !quest.escortRecovery) {
      const choices = create('div', 'quest-choices');
      for (const [index, button] of routeChoiceButtons(quest.choices).entries()) {
        const option = create('div', 'quest-choice');
        option.append(button);
        if (quest.choices[index].description) option.append(create('p', '', quest.choices[index].description));
        choices.append(option);
      }
      card.append(choices);
    } else if (choicePoint && (fixedChoicePoint(quest) || !scene.campaign.story?.escort?.route)) {
      card.append(create('p', 'quest-condition', 'Đến gần ' + choicePoint.name + ' để chọn lối.'));
    }
  }
  if (quest.count > 1) {
    const countLabel = quest.countLabel ?? (quest.type === 'kill' ? 'Mục tiêu đã hạ' : quest.markerIds?.length ? 'Dấu đã tìm' : 'Lượt đã làm');
    card.append(create('p', 'quest-count', countLabel + ' ' + (quest.progress ?? 0) + '/' + quest.count));
    const bar = create('div', 'quest-bar');
    const fill = create('i');
    fill.style.width = Math.min(1, (quest.progress ?? 0) / quest.count) * 100 + '%';
    bar.append(fill);
    card.append(bar);
  }
  if (quest.markerIds?.length && quest.mapId === scene.map.id) {
    const options = create('details', 'quest-clue');
    options.dataset.detail = 'points:' + quest.id;
    options.open = openDetails.has(options.dataset.detail);
    options.append(create('summary', '', 'Các mốc có thể chọn'));
    for (const id of quest.markerIds) {
      if (id === point?.id) continue;
      const option = questAction(quest, id);
      if (option) options.append(option);
    }
    card.append(options);
  }
  const reward = questRewards(quest.reward);
  if (reward) card.append(reward);
  return card;
}

function trialRow(campaign) {
  const quest = firstTrialGuide(campaign);
  const gate = campaign.breakthrough;
  const source = gate.source;
  const message = gate.status === 'xp' && source ?
    source.mapName + ' · ' + source.name + ' · ' + source.xp + ' tu vi mỗi lần · Cần hạ ' + source.count :
    gate.status === 'path' ? 'Công pháp Luyện Khí đã kết thúc.' :
    quest.failed ? 'Trúng 2 đợt nước. Hãy ra khỏi cả hai vòng.' :
    gate.mapName + ' · ' + gate.pointName + ' · Vào ải được hồi đầy sinh lực và linh lực.';
  return detailRow('Đột phá · Luyện Khí → Trúc Cơ', currentPlan(quest).title, message, questAction(quest));
}

function journalRows(scene) {
  const campaign = scene.campaign;
  const gate = campaign.breakthrough;
  const guide = breakthroughGuide(campaign);
  const opened = new Set([...byId('panel-journal').querySelectorAll('details[open]')].map(details => details.dataset.detail));
  const tracked = pinnedQuest(campaign.quests, pinnedQuestId);
  const rows = [];
  if (tracked) {
    rows.push(listHeading(tracked.side || tracked.optional ? 'Việc phụ đang ghim' : 'Chính tuyến đang ghim'));
    rows.push(questCard(tracked, scene, true, opened));
  }
  const main = campaign.quests.find(q => !q.side && !q.optional);
  if (main && main !== tracked) {
    rows.push(actionButton('Theo chính tuyến', () => pinQuest(undefined), {primary: true}));
  }
  const dialogue = campaign.dialogue;
  if (dialogue && !byId('dialogue').hidden) {
    rows.push(journalDetail('speaker', 'Hội thoại · ' + dialogue.speaker, dialogue.text, opened));
  }
  const ledger = endgameLedger(campaign);
  if (ledger) {
    const ending = create('article', 'final-card');
    ending.append(create('h3', '', ledger.title), create('p', 'final-passage', ledger.epilogue));
    const route = create('ol', 'final-route');
    for (const { name, trial } of ledger.milestones) {
      const milestone = create('li', '');
      milestone.append(create('strong', '', name), create('span', '', trial));
      route.append(milestone);
    }
    ending.append(route);
    rows.push(ending);
  } else if (firstTrialGuide(campaign)) {
    rows.push(trialRow(campaign));
  } else if (gate?.status === 'path') {
    rows.push(detailRow('Đột phá', guide.label, guide.details, actionButton(guide.label, () => setPanel('paths', true))));
  } else if (gate?.status === 'xp' && gate.source) {
    const source = gate.source;
    rows.push(detailRow('Nguồn tu luyện', guide.status, source.mapName + ' · ' + source.name +
      ' · ' + source.xp + ' tu vi mỗi lần · Cần hạ ' + source.count,
      actionButton('Chỉ đường đến bãi', () => guideLinhLoSource(source), { primary: true })));
  } else if (campaign.trial?.status === 'ready') {
    const marker = trialMarker(scene);
    const go = marker
      ? actionButton('Chỉ đường đến ' + marker.name, () => guideToQuestPoint(trialMarker(state)), { primary: true })
      : campaign.trial.mapId && campaign.trial.mapId !== scene.map.id
        ? buildTravelAction(campaign.trial.mapId, undefined, campaign.trial.pointId && { markerId: campaign.trial.pointId })
        : undefined;
    const instruction = marker && withinMarkerReach(localPlayer(scene), marker)
      ? 'Bấm E hoặc chọn ' + marker.name + ' ở hiện trường để vào ải.' : 'Đến ' + (marker?.name ?? 'điểm đột phá') + ' để bắt đầu.';
    rows.push(detailRow(campaign.trial.name, 'Đã sẵn sàng', instruction, tracked ? go : undefined));
    if (!tracked && go) actions.append(go);
  } else if (campaign.trial?.status === 'active') {
    rows.push(detailRow(campaign.trial.name, campaign.trial.rhythm || 'Đang độ kiếp',
      campaign.trial.hint || 'Quan sát dấu báo trên mặt đất và rời vùng nguy hiểm.'));
  }
  const sides = campaign.quests.filter(q => (q.side || q.optional) && q !== tracked);
  function compact(quest) {
    const row = create('details', 'quest-row');
    row.dataset.detail = 'row:' + quest.id;
    row.open = opened.has(row.dataset.detail);
    const heading = create('summary', '', quest.title);
    if (quest.stepTotal) heading.append(create('small', '', 'Bước ' + quest.stepNumber + '/' + quest.stepTotal));
    row.append(heading, questCard(quest, scene, false, opened));
    return row;
  }
  if (main && main !== tracked) rows.push(compact(main));
  if (sides.length) {
    const section = create('details', 'side-quests');
    section.dataset.detail = 'sides';
    section.open = opened.has('sides');
    section.append(create('summary', '', 'Việc phụ (' + sides.length + ')'), ...sides.map(compact));
    rows.push(section);
  }
  if (campaign.trialLocked && gate?.status !== 'path') {
    const { name, questTitle, xpMissing } = campaign.trialLocked;
    const conditions = [];
    if (questTitle) conditions.push('Hoàn thành ' + questTitle);
    if (xpMissing > 0) conditions.push('Còn thiếu ' + counts(xpMissing) + ' tu vi');
    if (conditions.length) rows.push(detailRow(name, 'Điều kiện', guide?.details || conditions.join(' · ')));
  }
  if (!rows.length) rows.push(create('p', 'muted', 'Chưa có nhiệm vụ mới.'));
  if (campaign.completedQuests?.length) {
    const history = create('details', 'quest-history');
    history.dataset.detail = 'history';
    history.open = opened.has('history');
    history.append(create('summary', '', 'Đã hoàn thành (' + counts(campaign.completedQuests.length) + ')'));
    const list = create('ul', 'quest-history-list');
    for (const quest of [...campaign.completedQuests].reverse()) {
      const item = create('li');
      item.append(create('strong', '', quest.title));
      if (quest.summary) item.append(journalDetail('result:' + quest.id, 'Kết quả', quest.summary, opened));
      const reward = questRewards(quest.reward, 'Đã nhận');
      if (reward) item.append(reward);
      list.append(item);
    }
    history.append(list);
    rows.push(history);
  }
  return rows;
}

function vendorMarker(campaign) {
  return campaign.markers.find(marker => marker.merchant || marker.vendor || marker.kind === 'merchant')
    ?? campaign.markers.find(marker => marker.kind === 'station');
}

function workshopRows(scene) {
  const campaign = scene.campaign;
  const stations = campaign.markers.filter(marker => marker.kind === 'station');
  const self = localPlayer(scene);
  const nearest = stations.reduce((best, marker) => !best || distance(self, marker) < distance(self, best) ? marker : best, null);
  const canCraftHere = Boolean(nearest && distance(self, nearest) <= fieldRange);
  const rows = [];
  if (!canCraftHere) rows.push(detailRow('Bàn chế tác', '', nearest ? 'Đến gần bàn để luyện đan hoặc rèn khí.' : 'Tìm bàn chế tác ở vùng đã mở.',
    nearest ? actionButton('Đến ' + nearest.name, () => guideToMarker(nearest), { primary: true }) : undefined));
  const recipes = campaign.recipes.filter(recipe => (recipe.realm ?? 0) <= campaign.realm);
  const groups = [
    { name: 'Luyện đan', recipes: recipes.filter(recipe => recipe.kind === 'consumable') },
    { name: 'Rèn khí', recipes: recipes.filter(recipe => recipe.kind !== 'consumable') },
  ];
  for (const group of groups) {
    if (!group.recipes.length) continue;
    rows.push(listHeading(group.name));
    for (const recipe of group.recipes) {
      const createItem = actionButton(group.name, () => sendAction(recipe.questCraft ? 'craftQuest' : 'craft', recipe.id),
        { disabled: !canCraftHere || !recipe.available, primary: true });
      const row = detailRow(recipe.name, counts(recipe.coins) + ' linh thạch');
      const materials = create('ul', 'materials');
      for (const material of recipe.materials) {
        materials.append(create('li', material.owned < material.count ? 'missing' : '',
          material.name + ' ' + material.owned + '/' + material.count));
      }
      row.append(materials, createItem);
      rows.push(row);
    }
  }
  if (!recipes.length) rows.push(create('p', 'muted', 'Chưa học công thức chế tác.'));
  const refinable = campaign.inventory.filter(item => item.kind === 'gear' && Number.isFinite(item.refineCost));
  if (refinable.length) {
    rows.push(listHeading('Tinh luyện'));
    for (const item of refinable) {
      const level = item.refineLevel || 0;
      const refine = actionButton('Tinh luyện lên +' + (level + 1), () => sendAction('refine', item.id),
        { disabled: !campaign.canRefine || item.refineCost > campaign.coins, primary: true });
      rows.push(detailRow(item.name + (level ? ' +' + level : ''), counts(item.refineCost) + ' linh thạch', '', refine));
    }
  }
  return rows;
}

function practicePanel(practice) {
  const panel = create('section', 'early-practice');
  panel.append(create('h3', '', 'Công pháp Luyện Khí'));
  if (!practice.choices) {
    panel.append(create('p', '', practice.history ? 'Đã cất · ' + practice.history + ' · Không còn hiệu lực' : practice.reason));
    return panel;
  }
  const labels = create('div', 'practice-line practice-labels');
  for (const title of ['Chọn một', 'Lạc Diệp', 'Chưởng', 'Từ 3 đích', 'Bán kính']) labels.append(create('span', '', title));
  panel.append(labels);
  const base = practice.choices[0];
  for (const choice of practice.choices) {
    const active = choice.id === practice.selected;
    const row = create('button', 'practice-line');
    row.type = 'button';
    row.dataset.practice = choice.id;
    row.setAttribute('aria-pressed', String(active));
    row.disabled = active || Boolean(practice.reason);
    const name = create('strong', '', choice.name);
    name.append(create('small', '', active ? '✓ Đang dùng' : practice.reason ? 'Tạm khóa' : 'Chọn'));
    row.append(name);
    for (const key of ['strike', 'pulse', 'group', 'radius']) {
      const delta = choice[key] - base[key];
      const value = create('span', delta > 0 ? 'higher' : delta < 0 ? 'lower' : '',
        (delta > 0 ? '↑' : delta < 0 ? '↓' : '') + choice[key].toLocaleString('vi-VN', { maximumFractionDigits: 1 }));
      row.append(value);
    }
    row.addEventListener('click', () => sendAction('choosePractice', choice.id));
    panel.append(row);
  }
  panel.append(create('p', 'practice-status', practice.reason ?? 'Đổi miễn phí ngoài giao tranh và ngoài ải.'));
  const wind = practice.choices.find(c => c.repeatDamage);
  const cloud = practice.choices.find(c => c.echoMs);
  if (wind && cloud) {
    panel.append(
      create('p', '', 'Tụ Phong · Lạc Diệp ' + wind.strike + ' → ' + wind.repeatDamage +
        ' nếu tiếp tục đánh cùng địch trong ' + wind.focusMs / 1000 + ' giây. Chưởng yếu hơn từ ' + wind.minimum + ' đích.'),
      create('p', '', 'Tán Vân · Trúng từ ' + cloud.minimum + ' đích, Chưởng gây ' + cloud.pulse + ' ngay và thêm ' +
        (cloud.group - cloud.pulse) + ' sau ' + cloud.echoMs + ' ms nếu địch còn trong vòng xanh.'),
      create('p', '', 'Dự kiến mỗi đích trước giáp và bạo kích. Cột “Từ 3 đích” là tổng hai nhịp của Tán Vân.'));
  } else {
    panel.append(create('p', '', 'Sát thương dự kiến trên mỗi mục tiêu. Tán Vân tăng sức Tụ Khí Chưởng khi trúng ít nhất 3 đích.'));
  }
  panel.append(create('p', '', 'Giữ nguyên linh lực và hồi chiêu. Công pháp hết hiệu lực khi lên Trúc Cơ.'));
  return panel;
}

function pathsRows(campaign) {
  const rows = [];
  if (campaign.p0c && campaign.realm === 0) {
    const gate = campaign.breakthrough;
    if (firstTrialGuide(campaign)) rows.push(trialRow(campaign));
    else if (gate.status === 'quest') {
      const main = pinnedQuest(campaign.quests);
      rows.push(detailRow('Đột phá · Luyện Khí → Trúc Cơ', gate.questTitle,
        breakthroughGuide(campaign).details, main && questAction(main)));
    }
  }
  const choosing = campaign.p0c && campaign.realm === 1 && campaign.pathAvailable;
  if (campaign.practice && !choosing) rows.push(practicePanel(campaign.practice));
  const introduction = campaign.pathLocked
    ? 'Đường tu đã được xác lập.'
    : choosing ? 'Chọn môn phái · Xem chiêu trước khi xác nhận'
    : campaign.pathAvailable ? 'Chọn một đường tu để học bộ chiêu riêng và theo đến cuối Phàm giới.'
      : 'Luyện Khí dùng bộ chiêu Nhập Môn. Đạt Trúc Cơ để chọn một đường tu chính.';
  rows.push(create('p', 'path-guide', introduction));
  const trialMarker = campaign.markers.find(marker => marker.id === 'bia-thu-phai');
  const nearbyTrial = trialMarker && distance(localPlayer(), trialMarker) <= fieldRange;
  if (campaign.pathPreview) {
    const stop = actionButton('Kết thúc thử chiêu', () => sendAction('leavePathPreview', 'bia-thu-phai'));
    rows.push(detailRow('Đang thử ' + campaign.pathPreview.name, '',
      'Bộ chiêu chỉ dùng trong sân tập. Ra khỏi sân sẽ trở lại bộ đang dùng.', stop));
  } else if (campaign.pathAvailable && trialMarker && !nearbyTrial) {
    rows.push(actionButton('Chỉ đường đến Bia Thử Phái', () => guideToQuestPoint(trialMarker)));
  } else if (campaign.pathAvailable && state.map.id !== campaign.practiceMapId && isRegionOpen(campaign.practiceMapId)) {
    rows.push(buildTravelAction(campaign.practiceMapId, 'Đến Bia Thử Phái ở Thành Vọng Tinh', { markerId: 'bia-thu-phai' }));
  }
  if (choosing) {
    const options = create('div', 'school-options');
    options.setAttribute('role', 'group');
    options.setAttribute('aria-label', 'Xem đặc trưng môn phái');
    const current = viewedPath ?? campaign.pathPreview?.id ?? campaign.paths[0].id;
    for (const path of campaign.paths) {
      const view = actionButton(path.name, () => {
        pendingPath = undefined;
        viewedPath = path.id;
        renderPanel();
        byId('panel-paths').querySelector('[data-school="' + path.id + '"]')?.focus({ preventScroll: true });
      });
      view.dataset.school = path.id;
      view.setAttribute('aria-pressed', String(current === path.id));
      options.append(view);
    }
    // Put optional training and the retired practice below the actual choice.
    const extras = rows.splice(1);
    rows.push(options);
    if (campaign.practice) extras.push(practicePanel(campaign.practice));
    return [...rows, ...pathCards(campaign, nearbyTrial, current), ...extras];
  }
  return [...rows, ...pathCards(campaign, nearbyTrial)];
}

function pathCards(campaign, nearbyTrial, current) {
  const rows = [];
  for (const path of campaign.paths) {
    if (current && current !== path.id) continue;
    const active = path.selected || path.id === campaign.path;
    const canChoose = campaign.pathAvailable && path.available !== false;
    const confirm = canChoose && pendingPath === path.id;
    const row = detailRow(path.name, active ? 'Đang theo' : '', path.description);
    row.classList.add('path-row');
    row.classList.toggle('is-current', Boolean(active));
    const portrait = create('canvas', 'path-portrait');
    portrait.width = 54;
    portrait.height = 61;
    portrait.dataset.portrait = path.id;
    portrait.setAttribute('aria-hidden', 'true');
    renderer.paintPortrait?.(portrait, path.id);
    row.prepend(portrait);
    const preview = create('ul', 'path-skill-preview');
    for (const skill of Object.values(path.skills ?? {})) {
      const item = create('li');
      const icon = create('span', 'path-skill-icon');
      icon.setAttribute('aria-hidden', 'true');
      paintSkillIcon(icon, skill.icon);
      item.append(icon, create('span', '', skill.name));
      preview.append(item);
    }
    if (preview.childElementCount) row.append(preview);
    if (canChoose) {
      const actions = create('div', 'path-choice-actions');
      if (confirm) {
        const warning = create('p', 'path-choice-note', 'Chỉ được xác nhận đường tu một lần cho nhân vật này.');
        row.append(warning);
        const accept = actionButton('Xác nhận ' + path.name, () => {
          accept.disabled = true;
          sendAction('choosePath', path.id);
        }, { primary: true });
        accept.dataset.pathConfirm = '';
        actions.append(accept, actionButton('Quay lại', () => {
          pendingPath = undefined;
          renderPanel();
          byId('panel-paths').querySelector('[data-path-choice="' + path.id + '"]')?.focus();
        }));
      } else {
        const choose = actionButton('Chọn ' + path.name, () => {
          pendingPath = path.id;
          renderPanel();
          byId('panel-paths').querySelector('[data-path-confirm]')?.focus();
        }, { primary: true });
        choose.dataset.pathChoice = path.id;
        if (nearbyTrial && campaign.pathPreview?.id !== path.id) {
          actions.append(actionButton('Thử bộ chiêu', () => {
            clearTarget();
            sendAction('previewPath', path.id);
            closeJourney();
          }));
        }
        actions.append(choose);
      }
      row.append(actions);
    }
    rows.push(row);
  }
  return rows;
}

function worldRows(scene) {
  const rows = [listHeading('Điểm đến trong vùng')];
  for (const district of scene.map.districts ?? []) {
    const bossType = { arena: 'Boss thế giới', boss: 'Boss vùng' }[district.style];
    const go = actionButton('Đi tới', () => {
      const entrance = bossType && state?.campaign.markers.find(marker => marker.id === district.id + '-bia');
      walkToPoint(district.approach || entrance || district);
    });
    rows.push(detailRow(district.name, bossType || '',
      bossType ? 'Đi tới bia cảnh báo ở ngoài đấu trường.' : district.description, go));
  }
  const returnArrays = scene.campaign.markers.filter(marker => marker.returnArray);
  if (returnArrays.length) {
    rows.push(listHeading('Truyền tống'));
    for (const marker of returnArrays) {
      const go = actionButton('Đi tới', () => guideToQuestPoint(markerFor(marker.id)));
      go.setAttribute('aria-label', 'Đi tới ' + marker.name);
      rows.push(detailRow(marker.name, marker.interactionVerb, undefined, go));
    }
  }
  rows.push(listHeading('Chuyển vùng'));
  return [...rows, ...scene.campaign.regions.map(region => {
    const current = scene.map.id === region.id;
    const button = current ? undefined : buildTravelAction(region.id, region.open ? 'Di chuyển' : 'Chưa mở');
    const status = [current && 'Đang ở', region.settlement && 'Khu an toàn'].filter(Boolean).join(' · ');
    const row = detailRow(region.name, status, region.description, button);
    row.classList.toggle('is-current', current);
    return row;
  })];
}

function teleportPin(kind) {
  const pin = create('span', 'teleport-pin');
  pin.dataset.kind = kind;
  pin.setAttribute('aria-hidden', 'true');
  return pin;
}

function teleportMap(scene) {
  const terrain = create('div', 'teleport-atlas');
  for (const region of scene.campaign.regions) {
    const location = phamGioiLocations[region.id];
    if (!location) continue;
    const [x, y] = location;
    const current = region.id === scene.map.id;
    const status = current ? 'Đang ở' : region.visited ? 'Dịch chuyển' : 'Chưa khám phá';
    const button = create('button', 'teleport-destination');
    button.type = 'button';
    button.disabled = current || !region.visited;
    button.dataset.teleportDestination = region.id;
    button.dataset.state = current ? 'current' : region.visited ? 'visited' : 'unvisited';
    button.style.setProperty('--pin-x', x + '%');
    button.style.setProperty('--pin-y', y + '%');
    button.title = region.name + ' · ' + status;
    if (current) button.setAttribute('aria-current', 'location');
    button.append(teleportPin(region.settlement ? 'settlement' : 'hunt'), create('span', 'teleport-place', region.name),
      create('span', 'visually-hidden', ' · ' + status));
    button.addEventListener('click', () => teleportToRegion(region.id));
    terrain.append(button);
  }
  const legend = create('ul', 'teleport-legend');
  for (const [kind, label] of [
    ['settlement', 'Thành trấn'], ['hunt', 'Bãi săn'], ['current', 'Đang ở'], ['unvisited', 'Chưa khám phá'],
  ]) {
    const item = create('li');
    item.append(teleportPin(kind), label);
    legend.append(item);
  }
  return [terrain, legend];
}

function renderPanel() {
  if (!state?.campaign || journeyPanel.hidden || activePanel === 'community') return;
  const { campaign, map } = state;
  const self = localPlayer();
  if (activePanel === 'workshop' && campaign.linhLo) {
    const self = localPlayer();
    const next = JSON.stringify([map.id, campaign.linhLo, campaign.coins, campaign.inventory, campaign.regions,
      gearStatus, self?.hp >= self?.maxHp]);
    if (next !== panelSignature) {
      panelSignature = next;
      linhLo.render(state);
    }
    return;
  }
  const guide = firstTrialGuide(campaign);
  const trialStep = guide && currentPlan(guide).kind;
  const mainQuest = campaign.p0c && campaign.realm === 0 && pinnedQuest(campaign.quests);
  const mainPlan = mainQuest && currentPlan(mainQuest);
  const signature = {
    journal: () => [map.id, campaign.quests, campaign.completedQuests, campaign.finished, campaign.epilogue, campaign.endgame?.ending, campaign.trial?.status,
      campaign.endgame?.cycle?.key, Math.ceil((campaign.endgame?.cycle?.remainingMs ?? 0) / 1000),
      campaign.trial?.mapId, campaign.trial?.pointId, campaign.markers.map(marker => marker.id),
      campaign.trialLocked, campaign.breakthrough, trialStep, state.monsters.map(monster => monster.id), campaign.regions.map(region => region.open),
      pinnedQuestId === null ? false : pinnedQuestId, byId('dialogue').hidden ? null : campaign.dialogue,
      campaign.quests.map(q => currentPlan(q).kind),
      campaign.quests.filter(quest => quest.choices?.length)
        .map(quest => withinMarkerReach(self, questChoicePoint(quest, state, self))),
      withinMarkerReach(self, trialMarker(state))],
    workshop: () => [map.id, campaign.realm, campaign.recipes, campaign.canRefine, campaign.inventory, campaign.coins,
      campaign.markers.filter(marker => marker.kind === 'station').map(marker => distance(self, marker) <= fieldRange)],
    paths: () => [map.id, trialStep, mainPlan && [mainPlan.key, mainPlan.kind, mainPlan.point?.id],
      campaign.p0c && campaign.realm === 0 && campaign.breakthrough,
      campaign.practice, campaign.paths, campaign.path, campaign.pathLocked, campaign.pathAvailable, campaign.pathPreview,
      campaign.practiceMapId, isRegionOpen(campaign.practiceMapId),
      campaign.markers.some(marker => marker.id === 'bia-thu-phai' && distance(self, marker) <= fieldRange), pendingPath, viewedPath],
    world: () => [map.id, map.districts, campaign.regions],
    teleport: () => [map.id, campaign.regions],
  };
  const next = JSON.stringify(signature[activePanel]());
  if (next === panelSignature) return;
  panelSignature = next;
  const panels = {
    journal: () => journalRows(state),
    workshop: () => workshopRows(state),
    paths: () => pathsRows(campaign),
    world: () => worldRows(state),
    teleport: () => teleportMap(state),
  };
  byId('panel-' + activePanel).replaceChildren(...panels[activePanel]());
}

function pauseInputs() {
  streamReady = false;
  hudChat.setReady(false);
  stopBasic();
  keys.clear();
  clearRoute();
  choicePrompt = hudPlan = undefined;
  renderer.guideQuest(undefined);
  questLauncher.disabled = true;
  cancelGroundAim();
  streamEpoch++;
}

function connect(joined) {
  stream?.close();
  streamReady = false;
  cancelGroundAim();
  resetPanels();
  linhLo.scope(joined.saveKey);
  fieldHud.scope(joined.saveKey);
  token = joined.token;
  seq = 0;
  state = undefined;
  keys.clear();
  clearTarget();
  clearRoute();
  sending = Promise.resolve();
  lastRoster = '';
  lastFeed = '';
  lastFieldEvent = 0;
  clearTimeout(fieldFeedbackTimer);
  byId('field-feedback').hidden = true;
  panelSignature = '';
  dialogueSignature = '';
  lastDismissedDialogue = '';
  renderer.reset();
  setConnection('Đang kết nối');
  const source = new EventSource('/api/events?token=' + encodeURIComponent(token) + '&actors=' + PACKED_ACTORS);
  stream = source;
  source.addEventListener('chat', event => {
    if (stream === source) hudChat.receive(JSON.parse(event.data));
  });
  source.addEventListener('message', event => {
    if (stream !== source) return;
    const frame = expandFrame(JSON.parse(event.data));
    if (state && frame.tick <= state.tick) return;
    if (!frame.campaign && (!streamReady || !state || state.map.id !== frame.map.id)) return;
    const incoming = frame.campaign ? frame : {
      ...frame, feed: frame.feed ?? state.feed,
      campaign: { ...state.campaign, dialogue: frame.dialogue === undefined ? state.campaign.dialogue : frame.dialogue },
    };
    if (!incoming.players.some(player => player.id === joined.id)) return;
    if (!streamReady || !connection.classList.contains('live')) {
      streamReady = true;
      hudChat.setReady(true);
      setConnection('Đang chơi', true);
    }
    if (!state || !entry.hidden) {
      entry.hidden = true;
      field.dataset.inGame = 'true';
      byId('scene').focus({ preventScroll: true });
    }
    const changedMap = state?.map.id !== incoming.map.id;
    if (state && changedMap) {
      closeJourney(true);
      cancelGroundAim();
      keys.clear();
      clearRoute(true); // Keep only the transfer until its destination is verified below.
      clearTarget();
      renderer.markGround(undefined);
    }
    const justOpenedPath = state?.campaign?.realm === 0 && incoming.campaign?.pathAvailable;
    const won = ascension(state?.campaign, incoming.campaign);
    const transition = firstTrialTransition(state?.campaign, incoming.campaign, pinnedQuestId);
    if (transition.pathChosen) {
      pinnedQuestId = transition.pin;
      hideAscension();
      closeJourney(true);
    }
    if (incoming.campaign?.pathLocked) pendingPath = viewedPath = undefined;
    state = incoming;
    renderer.sync(incoming);
    syncHud(incoming);
    if (changedMap && incoming.map.settlement && byId('field-feedback').hidden) {
      showFieldFeedback(incoming.map.name + ' · Khu an toàn');
    }
    if (transition.feedback) showFieldFeedback(transition.feedback);
    if (won) celebrate(incoming.campaign);
    else if (justOpenedPath && !incoming.campaign?.p0c && !profileDialog.open) setPanel('paths');
    if (queuedFieldTravel && !queuedFieldTravel.quest) {
      const { mapId, point, markerId, materialSource, expires } = queuedFieldTravel;
      if (Date.now() > expires) queuedFieldTravel = undefined;
      else if (incoming.map.id === mapId) {
        queuedFieldTravel = undefined;
        if (materialSource) guideLinhLoSource({ mapId, point, markerId });
        else if (point) walkToPoint(point);
        else if (markerId) {
          const marker = markerFor(markerId);
          if (marker) guideToQuestPoint(marker);
          else showFieldFeedback('Điểm đến chưa xuất hiện. Xem bước đang làm trong Nhiệm vụ.');
        }
      }
    }
  });
  source.addEventListener('error', () => {
    if (stream !== source) return;
    hideAscension();
    renderer.suspendGraphics();
    pauseInputs();
    if (source.readyState !== EventSource.CLOSED) {
      setConnection('Đang nối lại');
      return;
    }
    source.close();
    stopBasic();
    token = undefined;
    state = undefined;
    resetPanels();
    renderer.reset();
    entry.hidden = false;
    setJoinBusy(false);
    setConnection('Chưa kết nối');
    showError('Phiên chơi đã gián đoạn. Hãy vào lại bằng nhân vật đã lưu.');
  });
}

function setJoinBusy(busy) {
  form.querySelector('button').disabled = busy;
  byId('resume').disabled = busy;
}

async function join(name, saveKey) {
  showError('');
  setJoinBusy(true);
  try {
    const response = await fetch('/api/join', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, saveKey }),
    });
    const joined = await response.json();
    if (!response.ok) throw new Error(joined.error);
    rememberProfile(joined, name.trim().replace(/\s+/g, ' '));
    connect(joined);
  } catch (failure) {
    showError(failure.message || 'Chưa kết nối được với máy chủ.');
    setJoinBusy(false);
  }
}

function sendDirection() {
  const either = (...values) => Number(values.some(value => keys.has(value)));
  send({ direction: {
    x: either('KeyD', 'ArrowRight') - either('KeyA', 'ArrowLeft'),
    y: either('KeyS', 'ArrowDown') - either('KeyW', 'ArrowUp'),
  } });
}

function cancelGroundAim() {
  if (!groundAim) return;
  const button = skills.find(skill => skill.dataset.skill === groundAim.slot);
  button?.setAttribute('aria-pressed', 'false');
  groundAim = undefined;
  aimPanel.hidden = true;
  canvas.classList.remove('aiming');
  canvas.removeAttribute('aria-describedby');
}

function secondCastHint(skill) {
  switch (skill.id.split(':').at(-1)) {
    case 'tinh_hoa_giao_lien': return 'Chọn tâm thứ hai trong tầm.';
    case 'hoan_nhan_tran': return 'Chọn vị trí mới cho đỉnh trận.';
    case 'dan_lo_lenh': return 'Chọn địch trong tầm rồi gọi linh điêu.';
    default: return 'Chọn điểm để nối trận.';
  }
}

function confirmGroundAim(point, ally) {
  const { slot, mode } = groundAim;
  const skill = state.campaign.skills[slot];
  const self = localPlayer();
  const receiver = mode === 'ally' ? state.players.find(player => player.id === ally) ?? (!point ? self : undefined) : undefined;
  if (mode === 'ally' && !receiver) {
    aimLabel.textContent = skill.name + ' · Chạm một đạo hữu hoặc dùng lên mình.';
    return;
  }
  const targets = skill.id === 'heal' && receiver ? state.skillRestrictions?.healTargets : undefined;
  if (targets && !targets.includes(receiver.id)) {
    const reason = receiver === self ? state.skillRestrictions.selfHeal?.message : 'Chọn đạo hữu đang bị làm chậm trong tầm.';
    aimLabel.textContent = skill.name + ' · ' + (reason ?? 'Chọn người nhận.');
    return;
  }
  const checkPosition = receiver ?? point;
  if (!targets && checkPosition && skill.range > 0 && distance(self, checkPosition) > skill.range) {
    aimLabel.textContent = skill.name + ' · Chọn điểm gần hơn (tầm ' + counts(skill.range) + ').';
    return;
  }
  cancelGroundAim();
  clearRoute();
  renderer.markGround(undefined);
  if (receiver) send({ skill: slot, target: receiver.id });
  else send({ skill: slot, target: selected, aim: point });
}

function useSkill(slot) {
  const button = skills.find(item => item.dataset.skill === slot);
  if (!button || button.disabled || button.hidden) return false;
  const skill = state.campaign?.skills?.[slot];
  if (!skill) {
    openProfile('skills', true);
    return false;
  }
  const cancelOnly = groundAim?.slot === slot;
  cancelGroundAim();
  if (cancelOnly) return true;
  if (skill?.aim === 'ground' || skill?.aim === 'ally') {
    groundAim = { slot, id: skill.id, mode: skill.aim };
    const targets = skill.id === 'heal' ? state.skillRestrictions?.healTargets : undefined;
    aimSelf.hidden = skill.aim !== 'ally' || (targets && !targets.includes(state.self));
    aimPanel.dataset.mode = skill.aim;
    const instruction = skill.recast ? secondCastHint(skill)
      : skill.aim === 'ground' ? 'Chọn điểm trong tầm hoặc nhấn Enter.' : 'Chọn người nhận.';
    aimLabel.textContent = skill.name + ' · ' + instruction;
    aimPanel.hidden = false;
    button.setAttribute('aria-pressed', 'true');
    canvas.classList.add('aiming');
    canvas.setAttribute('aria-describedby', aimLabel.id);
    canvas.focus({ preventScroll: true });
  } else send({ skill: slot, target: selected });
  return true;
}

function dismissDialogue() {
  // Reading the last seal and closing Mộc Tầm's text are two separate user actions.
  // An immediate travel tap must not be eaten by the preceding interaction debounce.
  if (!byId('dialogue').hidden && firstTrialGuide(state?.campaign ?? {}) && hudPlan?.kind === 'walk') nextQuestClick = 0;
  lastDismissedDialogue = dialogueSignature;
  byId('dialogue').hidden = true;
}

form.addEventListener('submit', event => {
  event.preventDefault();
  join(byId('name').value);
});
byId('resume').addEventListener('click', () => {
  const profile = profiles[Number(profileSelect.value)];
  if (profile) join(profile.name, profile.saveKey);
});
// A kill or arrival may change the card between pressing and releasing it.
let pressedPlan;
questLauncher.addEventListener('pointerdown', () => {
  pressedPlan = (state?.campaign?.p0c || ['select', 'walk', 'stop'].includes(hudPlan?.kind)) ? hudPlan : undefined;
});
questLauncher.addEventListener('keydown', event => {
  if (state?.campaign?.p0c && !event.repeat && ['Space', 'Enter'].includes(event.code)) pressedPlan = hudPlan;
});
questLauncher.addEventListener('pointercancel', () => { pressedPlan = undefined; });
questLauncher.addEventListener('click', event => {
  const pressed = pressedPlan;
  pressedPlan = undefined;
  if ((event.detail || state?.campaign?.p0c) && pressed && !sameAction(pressed, hudPlan)) {
    // Keep Stop available when the nearest monster changes along the same route.
    if (pressed.kind !== 'stop' || hudPlan?.kind !== 'stop' ||
        pressed.key !== hudPlan.key || pressed.map !== hudPlan.map) return;
  }
  if (!hudPlan) return setPanel('journal', true);
  if (fieldObjective(state.campaign, pinnedQuestId)?.id === hudPlan.id) actOnQuest(hudPlan);
});
for (const opener of journeyOpeners) {
  opener.addEventListener('click', () => {
    const panel = opener.dataset.openJourney;
    if (!journeyPanel.hidden && activePanel === panel) {
      closeJourney();
      opener.focus({ preventScroll: true });
    } else setPanel(panel, true);
  });
}
byId('close-journey').addEventListener('click', () => closeJourney(true));
byId('cancel-walking').addEventListener('click', cancelRoute);
byId('cancel-skill-aim').addEventListener('click', () => {
  cancelGroundAim();
  canvas.focus({ preventScroll: true });
});
aimSelf.addEventListener('click', () => {
  if (groundAim?.mode !== 'ally') return;
  confirmGroundAim();
  canvas.focus({ preventScroll: true });
});
pathChoiceButton.addEventListener('click', () => setPanel('paths', true));
settlementTravelButton.addEventListener('click', useSettlementTravel);
const pixelQuality = byId('pixel-quality');
try {
  const savedQuality = localStorage.getItem('linh-khe-pixel-quality');
  if (['economy', 'balanced', 'sharp'].includes(savedQuality)) pixelQuality.value = savedQuality;
} catch {
  // The game remains usable when browser storage is unavailable.
}
renderer.setPixelQuality?.(pixelQuality.value);
// Explicit opt-in per page. Never transmit graphics choices or write them to a save.
const graphicsTrial = new URLSearchParams(location.search).get('gfx');
if (['compare', 'b', 'c', 'low'].includes(graphicsTrial)) {
  const label = create('label', 'pixel-quality', 'Cốc Lam Vụ · F8');
  const switcher = document.createElement('select');
  switcher.id = 'gfx-mode';
  for (const [id, title] of [['base','Gốc'], ['low','Nhẹ · PixelFX'], ['b','B · Ngọc lam'], ['c','B + C']]) {
    switcher.add(new Option(title, id));
  }
  label.append(switcher);
  pixelQuality.closest('.dossier-footer').append(label);
  function setGraphics(mode) {
    switcher.value = mode;
    renderer.setGraphics(mode, (active, message) => {
      switcher.value = active;
      if (state) showFieldFeedback(message || 'Đồ họa · ' + switcher.selectedOptions[0].textContent);
    });
  }
  switcher.addEventListener('change', () => setGraphics(switcher.value));
  window.addEventListener('keydown', event => {
    if (event.code !== 'F8' || event.repeat || !state) return;
    event.preventDefault();
    setGraphics(({ base: 'b', b: 'c', c: 'base', low: 'base' })[switcher.value]);
  });
  setGraphics(graphicsTrial === 'compare' ? 'base' : graphicsTrial);
}
pixelQuality.addEventListener('change', () => {
  renderer.setPixelQuality?.(pixelQuality.value);
  try { localStorage.setItem('linh-khe-pixel-quality', pixelQuality.value); } catch { /* Tab-only choice. */ }
});
byId('interact').addEventListener('click', useFieldAction);
byId('dismiss-dialogue').addEventListener('click', dismissDialogue);
byId('leave-trial').addEventListener('click', () => sendAction('leaveTrial'));
for (const tab of tabs) {
  tab.addEventListener('click', () => setPanel(tab.dataset.panel));
  tab.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const visible = tabs.filter(tab => !tab.hidden);
    const current = visible.indexOf(tab);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? visible.length - 1
      : (current + (event.key === 'ArrowLeft' ? -1 : 1) + visible.length) % visible.length;
    setPanel(visible[next].dataset.panel, true);
  });
}

for (const button of profileOpeners) {
  button.addEventListener('click', () => openProfile(button.dataset.openProfile, true));
}
byId('portrait-opener')?.addEventListener('click', () => openProfile('character', true));
byId('profile-close').addEventListener('click', () => profileDialog.close());
for (const tab of profileTabs) {
  tab.addEventListener('click', () => openProfile(tab.dataset.profileTab));
  tab.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const current = profileTabs.indexOf(tab);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? profileTabs.length - 1
      : (current + (event.key === 'ArrowLeft' ? -1 : 1) + profileTabs.length) % profileTabs.length;
    openProfile(profileTabs[next].dataset.profileTab, true);
  });
}

window.addEventListener('keydown', event => {
  if (!streamReady || !state || !entry.hidden || shortcutEditor.open) return;
  if (groundAim && event.key === 'Escape') {
    event.preventDefault();
    cancelGroundAim();
    canvas.focus({ preventScroll: true });
    return;
  }
  if (event.key === 'Escape' && !profileDialog.open && !journeyPanel.hidden) {
    event.preventDefault();
    closeJourney(true);
    return;
  }
  if (event.target.closest?.('input, select, textarea, [contenteditable="true"]')) return;
  if (event.code.startsWith('Arrow') && event.target.closest?.('#panel-teleport')) return;
  if (event.ctrlKey || event.metaKey) return;
  if (event.altKey) {
    if (!profileDialog.open && !event.shiftKey && /^Digit[1-4]$/.test(event.code)) {
      event.preventDefault();
      if (!event.repeat) fieldHud.activateShortcut(Number(event.code.at(-1)) - 1);
    }
    return;
  }
  const profile = profileKeys[event.code];
  if (profile && !event.repeat) {
    event.preventDefault();
    if (profileDialog.open && activeProfile === profile) profileDialog.close();
    else openProfile(profile, true);
    return;
  }
  if (profileDialog.open || event.target.closest?.('[role="tab"], .linh-lo')) return;
  if (groundAim && event.key === 'Enter' && !event.target.closest?.('button, a')) {
    event.preventDefault();
    if (!event.repeat) confirmGroundAim();
  } else if (movementKeys.has(event.code)) {
    event.preventDefault();
    cancelGroundAim();
    if (!event.repeat && !keys.has(event.code)) {
      keys.add(event.code);
      clearRoute();
      renderer.markGround(undefined);
      sendDirection();
    }
  } else if (event.code === 'Space' && !event.target.closest?.('button, a')) {
    event.preventDefault();
    if (!event.repeat) startBasic();
  } else if (weaponKeys[event.code] && !event.repeat) {
    event.preventDefault();
    useSkill(weaponKeys[event.code].dataset.skill);
  } else if (event.code === 'KeyE' && !event.repeat && (closeMarker || ['interact', 'enter'].includes(hudPlan?.kind))) {
    useFieldAction();
  } else if (event.code === 'Escape') {
    dismissDialogue();
  }
});
window.addEventListener('keyup', event => {
  if (event.code === 'Space') stopBasic();
  if (keys.delete(event.code)) sendDirection();
});
window.addEventListener('blur', () => {
  stopBasic();
  if (keys.size) {
    keys.clear();
    sendDirection();
  }
});
setInterval(() => {
  if (keys.size) sendDirection();
  if (basicHeld) send({ basicMode: 'keep' });
}, 250);
for (const button of skills) button.addEventListener('click', () => useSkill(button.dataset.skill));

canvas.addEventListener('pointermove', event => {
  if (groundAim) return;
  if (!state || state.campaign?.trial?.status === 'active') return;
  const { marker, target } = renderer.pointer(event.clientX, event.clientY);
  canvas.classList.toggle('has-pointer-target', Boolean(marker || target));
});
canvas.addEventListener('pointerleave', () => canvas.classList.remove('has-pointer-target'));
canvas.addEventListener('pointerdown', event => {
  if (!state || !entry.hidden || event.button !== 0) return;
  closeJourney();
  const { point, target, marker, ally } = renderer.pointer(event.clientX, event.clientY, groundAim?.mode);
  canvas.focus({ preventScroll: true });
  if (groundAim) {
    confirmGroundAim(point, ally);
    return;
  }
  if (marker && state.campaign?.trial?.status !== 'active') {
    const entry = markerFor(marker);
    if (entry && !entry.nonInteractive) { guideToMarker(entry); return; }
  }
  if (target && pendingRoute?.quest) cancelRoute();
  else clearRoute();
  if (target) {
    if (target !== selected) stopBasic();
    selected = target;
    renderer.select(target);
  } else {
    renderer.markGround(point);
    send({ destination: point });
  }
});

showProfiles();
setConnection('Chưa kết nối');
