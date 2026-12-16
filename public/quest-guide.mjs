const interactionRange = 70;

// Navigation only. Entry always requires a separate interaction at the marker.
export function breakthroughGuide({ breakthrough: b }) {
  if (!b) return;
  const details = [
    b.pathMissing && 'Chọn đường tu',
    b.questsLeft && ('Còn ' + b.questsLeft + ' nhiệm vụ · ' + b.questTitle),
    b.xpMissing && ('Còn ' + b.xpMissing + ' tu vi'),
    b.atPoint === false && (b.pointName + ' · ' + b.mapName),
  ].filter(Boolean).join(' · ');
  switch (b.status) {
    case 'finished': return { status: 'Đã vượt Kiếp Phi Thăng', label: 'Xem kết truyện', target: 'journal' };
    case 'active': return { status: b.name + ' · Đợt ' + b.round + '/' + b.rounds, label: 'Trở lại trận', target: 'field' };
    case 'path': return { status: 'Chưa chọn phái', label: 'Chọn đường tu', target: 'paths', details };
    case 'quest': return { status: (b.xpMissing ? 'Thiếu ' + b.xpMissing + ' tu vi' : 'Đã viên mãn') +
      ' · Còn ' + b.questsLeft + ' nhiệm vụ', label: 'Theo dõi nhiệm vụ', target: 'journal', details };
    case 'xp': return { status: 'Còn ' + b.xpMissing + ' tu vi', label: 'Nguồn tu luyện', target: 'journal', details };
    case 'travel': return { status: 'Đã viên mãn', label: 'Đến bia thử thách', target: 'marker', details };
    case 'ready': return { status: 'Tương tác tại ' + b.pointName, label: 'Bắt đầu thử thách', target: 'marker' };
  }
}

export function pinnedQuest(quests, pin) {
  if (pin === null) return undefined;
  return quests.find(quest => quest.id === pin) ?? quests.find(quest => !quest.side && !quest.optional);
}

// An objective for routing only. Never send this id as a quest or as a marker.
const trialObjective = '@thu-mach';
export function firstTrialGuide(campaign) {
  const b = campaign.breakthrough;
  if (!campaign.p0c || !b) return;
  const base = { id: trialObjective, type: 'interact', stepNumber: 1 };
  if (campaign.realm === 1 && b.status === 'path') {
    return { ...base, title: 'Đã lên Trúc Cơ · Chọn môn phái', type: 'path' };
  }
  if (campaign.realm !== 0) return;
  if (b.status === 'xp') {
    return { ...base, type: 'xp', mapId: b.source?.mapId, target: b.source?.name,
      title: 'Thiếu ' + b.xpMissing + ' tu vi' };
  }
  if (!['ready', 'travel'].includes(b.status)) return;
  const failed = campaign.trialResult?.result === 'failed';
  return { ...base, mapId: b.mapId, target: b.pointId, progress: campaign.trialResult?.attemptId,
    title: 'Đến ' + b.pointName, failed };
}

export function fieldObjective(campaign, pin) {
  const quest = pinnedQuest(campaign.quests, pin);
  if (quest?.side || quest?.optional) return quest;
  return firstTrialGuide(campaign) ?? quest;
}

export function routeObjective(campaign, id) {
  return id === trialObjective ? firstTrialGuide(campaign) : campaign.quests.find(q => q.id === id);
}

function firstTrialResult(before, after) {
  if (before?.p0c && after?.p0c && before.realm === 0 && before.trial?.status === 'active' &&
      before.trial.attemptId && before.trial.attemptId === after.trialResult?.attemptId) {
    return after.trialResult.result;
  }
}

export function ascension(before, after) {
  return after?.realm === 1 && firstTrialResult(before, after) === 'won';
}

export function firstTrialTransition(before, after, pin) {
  const pathChosen = after?.p0c && before?.pathAvailable && after.pathLocked;
  if (pathChosen && pin === null) pin = undefined;
  let feedback;
  if (after?.realm === 0 && firstTrialResult(before, after) === 'failed') {
    const card = fieldObjective(after, pin);
    if (card?.side || card?.optional) feedback = 'Trúng 2 đợt nước. Hãy ra khỏi cả hai vòng.';
  }
  return { pathChosen, pin, feedback };
}

export function trialBand({ p0c, realm, trial }) {
  if (!p0c || realm !== 0 || trial?.status !== 'active') return;
  const count = trial.hazards.length;
  return {
    title: trial.name + ' · Đợt ' + trial.round + '/' + trial.rounds + ' · Trúng ' + trial.hits + '/2',
    hint: !count ? 'Chuẩn bị đợt tiếp' : count === 1 ? 'Ra ngoài vòng nước' : 'Ra ngoài cả hai vòng',
    warning: trial.hits === 1 ? 'Trúng thêm 1 đợt sẽ thua' : '',
    timer: count ? (trial.remainingMs / 1000).toFixed(1).replace('.', ',') + ' s' : '',
  };
}

export function questTarget(quest, scene, self) {
  if (!quest || (quest.mapId && quest.mapId !== scene.map.id)) return undefined;
  const markers = scene.campaign.markers;
  if (quest.escortRecovery) {
    const checkpoint = quest.escortRecovery;
    const escort = markers.find(marker => marker.id === 'tho-nem-di-cung');
    const name = checkpoint.name ?? markers.find(marker => marker.id === checkpoint.id)?.name ?? 'bờ lau';
    return { ...checkpoint, id: escort?.id ?? checkpoint.id, name, nonInteractive: true,
      label: 'Đón Thợ Nêm ở ' + name };
  }
  if (quest.choices?.length && (fixedChoicePoint(quest) || !scene.campaign.story?.escort?.route)) return questChoicePoint(quest, scene, self);
  if (quest.type !== 'kill') return markers.find(marker => marker.id === quest.target);
  const targets = quest.huntTargets ?? [quest.target];
  const encounter = quest.encounter ?? (quest.id === 'clv_main_04' && quest.stepNumber === 2 ? 'upper-valve'
    : quest.id === 'clv_main_02' && quest.stepNumber === 2 ? 'escort' : undefined);
  const enemies = scene.monsters.filter(monster => {
    if (monster.hp <= 0) return false;
    const matchesEncounter = encounter ? monster.story === encounter : !quest.huntTargets || !monster.story;
    return matchesEncounter && (targets.includes(monster.species ?? monster.kind) || targets.includes(monster.kind));
  });
  if (enemies.some(monster => (monster.mirage || monster.mirageHidden) && !(monster.revealedFor > 0))) {
    const revealed = enemies.find(monster => monster.revealedFor > 0);
    if (revealed) return { ...revealed, hunt: true };
    return quest.huntSite && { ...quest.huntSite, hunt: true, label: 'Chỉ đường tới đấu trường' };
  }
  const enemy = enemies.reduce((nearest, monster) => !nearest || span(self, monster) < span(self, nearest) ? monster : nearest, undefined);
  if (enemy) return { ...enemy, hunt: true };
  if (quest.huntSite) return { ...quest.huntSite, hunt: true, respawning: true };
  return undefined;
}

export function fixedChoicePoint(quest) {
  return quest.choices?.some(choice => choice.action === 'chooseSpillRoute' || choice.action === 'chooseDuocThuyenRoute');
}

export function questChoicePoint(quest, scene, self) {
  if (!quest?.choices?.length || quest.mapId !== scene.map.id) return undefined;
  if (fixedChoicePoint(quest)) return scene.campaign.markers.find(marker => marker.id === quest.choicesMarkerId);
  const points = scene.campaign.markers.filter(marker =>
    marker.id === quest.choicesMarkerId || marker.id === 'coc-trang');
  return points.reduce((nearest, marker) => !nearest || span(self, marker) < span(self, nearest) ? marker : nearest, undefined)
    ?? scene.campaign.markers.find(marker => marker.id === 'tho-nem-di-cung');
}

export function guideMove(self, target, {
  range = target?.interactionRange ?? interactionRange,
  stopDistance = Math.min(50, Math.max(0, range - 6)),
} = {}) {
  if (!self || !Number.isFinite(target?.x) || !Number.isFinite(target?.y)) return undefined;
  const gap = span(self, target);
  if (gap <= range) return undefined;
  const ratio = stopDistance / gap;
  return { destination: { x: target.x + (self.x - target.x) * ratio, y: target.y + (self.y - target.y) * ratio } };
}

function span(from, to) {
  return Math.hypot(from.x - to.x, from.y - to.y);
}

// Match the current server step, including branches where the step number doesn't change.
const shortSteps = {
  clv_main_01: [
    ['interact', 'moc-tam', 'Gặp Mộc Tầm', 'Trò chuyện'],
    ['interact', 'bia-da', 'Kiểm tra Bia đá', 'Kiểm tra'],
    ['interact', 'moc-tam', 'Về gặp Mộc Tầm', 'Báo tin'],
  ],
  clv_main_02: [
    ['interact', 'tho-nem', 'Tìm Thợ Nêm', 'Trò chuyện'],
    ['interact', 'tho-nem', 'Chọn lối qua Cọc trắng', 'Chọn lối'],
    ['interact', 'moc-tam', 'Đưa Thợ Nêm về gặp Mộc Tầm', 'Trò chuyện'],
  ],
  clv_main_03: [
    ['interact', 'ba-lien', 'Gặp Bà Liên', 'Trò chuyện'],
    ['interact', 'luong-thao', 'Hái Lam Diệp Thảo', 'Hái lá'],
    ['interact', 'via-da', 'Lấy Thanh Thiết', 'Lấy mẫu'],
    ['interact', 'ban-ren', 'Đến bàn rèn', 'Mở lò'],
    ['craft', 'ho-mach-dan', 'Chọn món để chế tác', 'Chế tác'],
  ],
  clv_main_04: [
    ['interact', 'them-cong', 'Kiểm tra Thềm cống', 'Kiểm tra'],
    ['kill', 'ban-can-moc-anh', 'Hạ Bàn Căn Mộc Ảnh'],
    ['interact', 'van-tren', 'Gạt Van phụ trên', 'Gạt van'],
  ],
};
const escortBranches = {
  'coc-trang': [2, 'interact', 'Dẫn Thợ Nêm qua Cọc trắng', 'Qua cọc'],
  'bo-da-ho-tong': [2, 'interact', 'Kiểm tra lối ngắn bờ đá', 'Kiểm tra'],
  wolf: [2, 'kill', 'Hạ Lang Sương ở bờ đá'],
  'cong-ve-lam-vu': [3, 'interact', 'Đưa Thợ Nêm về gặp Mộc Tầm', 'Qua cổng'],
};
function shortStep(q) {
  const entry = shortSteps[q.id]?.[q.stepNumber - 1];
  if (entry && q.type === entry[0] && q.target === entry[1]) return entry.slice(2);
  const branch = q.id === 'clv_main_02' && escortBranches[q.target];
  if (branch && q.stepNumber === branch[0] && q.type === branch[1]) return branch.slice(2);
  return [];
}

export function stepKey(q) {
  return q && JSON.stringify([q.id, q.stepNumber, q.type, q.mapId, q.target, q.progress, q.escortRecovery?.id]);
}

// One read-only decision for the HUD, journal, keyboard and next server frame.
export function questPlan(q, scene, self, { walking, selected, markerId } = {}) {
  const { campaign, map } = scene;
  const key = stepKey(q);
  const [title, verb] = shortStep(q);
  const base = { key, id: q.id, map: map.id, title: title || q.text || q.title,
    kind: 'details', label: 'Chi tiết', hint: 'Xem nhiệm vụ' };
  if (q.id === trialObjective) {
    const b = campaign.breakthrough;
    if (!self || self.reviveIn) return base;
    if (q.type === 'path') return { ...base, kind: 'paths', label: 'Chọn phái', hint: 'Xem sáu môn phái' };
    const xp = q.type === 'xp';
    const point = q.mapId !== map.id ? undefined :
      xp ? b.source?.point : campaign.markers.find(m => m.id === q.target);
    if (b.status === 'ready' && point) {
      return { ...base, point, kind: 'enter', label: q.failed ? 'Thử lại' : 'Vào ải',
        title: 'Né ' + campaign.trial.rounds + ' đợt nước · Trúng 2 đợt sẽ thua', hint: b.pointName };
    }
    const remote = campaign.regions?.find(r => r.id === q.mapId && r.open);
    if (!point && (!remote || q.mapId === map.id)) return base;
    const hint = xp ? b.source.name : b.mapName;
    if (walking?.key === key) return { ...base, kind: 'stop', label: 'Dừng', hint,
      title: 'Đang đến ' + (xp ? b.source.name : b.pointName), point };
    if (xp && point && span(self, point) <= 45) {
      return { ...base, point, kind: 'wait', label: 'Dùng chiêu', hint: 'Hạ ' + hint };
    }
    return { ...base, point, kind: point ? 'walk' : 'travel', region: q.mapId, hint,
      label: xp ? 'Tới bãi' : q.failed ? 'Về bia' : 'Tự đi' };
  }
  // Repeatable hunts expose a server target list and counter instead of numbered steps.
  const hunt = q.type === 'kill' && q.huntTargets?.includes(q.target);
  if (!q.target || !q.mapId || (!q.stepNumber && !hunt) || !self || self.reviveIn || campaign.trial?.status === 'active') return base;
  const remote = campaign.regions?.find(r => r.id === q.mapId);
  const moving = walking?.key === key;
  const stop = (name, hint) => ({ ...base, kind: 'stop', label: 'Dừng', title: 'Đang đến ' + name, hint });
  if (moving && map.id !== q.mapId) return walking.from
    ? stop(remote?.name || q.title, 'Chuyển vùng…')
    : stop(walking.name, remote?.name);
  if (!['travel','craft','interact','kill'].includes(q.type) || (markerId && !q.markerIds?.includes(markerId))) return base;
  if (q.mapId !== map.id) {
    if (!remote?.open || markerId) return { ...base, hint: remote ? 'Vùng chưa mở' : base.hint };
    return { ...base, kind: 'travel', label: 'Tự đi', hint: remote.name, region: remote.id };
  }
  if (q.type === 'travel') return base;
  if (q.type === 'craft' && !title) return { ...base, kind: 'craft', label: 'Chế tác', hint: 'Chọn công thức' };
  const markers = campaign.markers;
  const point = markerId ? markers.find(m => m.id === markerId)
    : q.type === 'craft' ? markers.find(m => m.kind === 'station' && m.id === 'ban-ren')
    : questTarget(q, scene, self);
  if (moving) return { ...stop(walking.name || q.title, map.name), point };
  if (!Number.isFinite(point?.x) || !Number.isFinite(point?.y)) return base;
  base.point = point;
  if (q.escortRecovery) base.title = point.label;
  const gap = span(self, point);
  const walk = { ...base, kind: 'walk', label: 'Tự đi',
    hint: point.respawning ? 'Chờ quái xuất hiện' : point.hunt ? 'Tới bãi quái' : 'Theo dấu vàng' };
  if (point.hunt) {
    if (gap > (point.id ? 92 : 45)) return walk;
    if (!point.id) return { ...base, kind: 'wait', label: 'Chờ', hint: point.respawning ? 'Chờ quái xuất hiện' : 'Quan sát trận địa' };
    const picked = selected === point.id;
    return { ...base, kind: picked ? 'wait' : 'select', label: picked ? 'Dùng kỹ năng' : 'Chọn quái',
      hint: q.target === 'ban-can-moc-anh' ? 'Né vệt báo, đánh khi rễ hạ' : 'Tự dùng kỹ năng' };
  }
  if (q.escortRecovery) return gap > 70 ? walk : { ...base, kind: 'wait', label: 'Chờ', hint: 'Đợi Thợ Nêm theo kịp' };
  if (point.nonInteractive) return base;
  if (gap > (point.walkRadius ?? point.interactionRange ?? interactionRange)) return walk;
  if (q.choices?.length && (fixedChoicePoint(q) || !campaign.story?.escort?.route)) {
    return { ...base, kind: 'choices', label: 'Chọn lối', hint: 'Chọn đường đi' };
  }
  if (q.type === 'craft') return { ...base, kind: 'craft', label: 'Chế tác', hint: 'Tự chọn món' };
  if (q.holdRemaining > 0) return { ...base, kind: 'wait', label: 'Chờ', hint: 'Giữ vị trí' };
  return { ...base, kind: 'interact', label: markerId ? 'Chạm' : verb || point.interactionVerb ||
    (point.kind === 'npc' ? 'Trò chuyện' : point.kind === 'station' ? 'Mở lò' : 'Kiểm tra'), hint: 'Đã đến nơi' };
}

export function sameAction(a, b) {
  return Boolean(a && b && a.key === b.key && a.map === b.map && a.kind === b.kind && a.point?.id === b.point?.id);
}

export function routeCheck(route, scene, self, now) {
  const q = routeObjective(scene.campaign, route.id);
  if (!self || self.reviveIn || scene.campaign.trial?.status === 'active' || stepKey(q) !== route.key) return 'cancel';
  if (now > route.expires) return 'expired';
  if (route.from) {
    if (scene.map.id === route.mapId) return 'continue';
    if (scene.map.id !== route.from || !scene.campaign.regions.some(r => r.id === route.mapId && r.open)) return 'cancel';
    return 'pending';
  }
  if (scene.map.id !== route.mapId) return 'cancel';
  // Do not finish walking to an old spawn, or follow a replacement without a click.
  if (route.huntId && !scene.monsters.some(m => m.id === route.huntId && m.hp > 0)) return 'cancel';
  if (span(self, route.destination) <= 4) return 'arrived';
  if (span(self, route.last) >= 3) return 'moving';
  return now - route.moved > 2200 ? 'stuck' : 'pending';
}
