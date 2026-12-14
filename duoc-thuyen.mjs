import {
  DUOC_MAP, DUOC_POINTS, DUOC_GUARD, DUOC_BOSS, DUOC_STORY,
  DUOC_ITEMS, DUOC_GUARD_SITE, DUOC_BOSS_SITE, isDuocThuyenStory,
} from './duoc-thuyen-data.mjs';

export { isDuocThuyenStory };

const QUEST_ID = 'clv_duoc_thuyen';
const TITLE = 'Hộ Tống Dược Thuyền';
const MASTERY_ID = 'clv_duoc_thuyen_mastery';
const MASTERY_TITLE = 'Khắc Áp Tam Van';
const HUNT_ID = 'clv_duoc_thuyen_patrol';
const HUNT_TITLE = 'Tế Dược Tuần Canh';
const HUNT_COUNT = 4;
const HUNT_TARGETS = ['wolf', 'spirit'];
const HUNT_COINS = 12;
const HUNT_HERBS = 2;
const points = new Map(DUOC_POINTS.map(point => [point.id.slice('duoc-thuyen-'.length), point]));
const survey = ['ben-dong', 'nha-benh', 'kho'];
const practiceOrder = ['tap-thuong', 'tap-ha', 'tap-trung'];
const choices = entries => entries.map(([id, label, description]) => ({ id, label, description, action: 'chooseDuocThuyenRoute' }));
const aidChoices = choices([
  ['people', 'Cứu người trước', 'Đưa túi thuốc khẩn cấp tới Bến Tế Dược.'],
  ['supplies', 'Giữ kho thuốc trước', 'Gia cố Bến Tàng Dược để giữ phần thuốc cho cả ba bến.'],
]);
const routeLine = 'Nước đã tới bậc bến. Bạn muốn mang thuốc tới người đang đợi hay giữ kho thuốc trước?';
const bankChoices = choices([
  ['left', 'Men bờ trái', 'Đọc vệt nước, lùi khỏi đường dội rồi gài nêm.'],
  ['right', 'Qua bờ phải', 'Mở cửa và hạ Mộc Ảnh đang ghìm rễ vào tay chốt.'],
]);
const routes = {
  people: {
    point: 'nha-benh', objective: 'Chuyển túi thuốc khẩn cấp tới Bến Tế Dược.',
    aid: 'Bà Liên đón túi thuốc, đưa người còn sốt lên bậc cao. Bà buộc dải vải trắng để thuyền biết bến đã có người đỡ.',
    aftermath: 'Bến Tế Dược đã phát thuốc cho những người đợi dưới mái che. Bà Liên giữ đèn trắng ở cửa trạm.',
    trophy: 'duoc-thuyen-ho-duoc-boi',
  },
  supplies: {
    point: 'kho', objective: 'Buộc dây gia cố dược khố tại Bến Tàng Dược.',
    aid: 'Dây kéo giữ được giàn gỗ. Thợ kho chuyển hòm thuốc lên tầng cao và thắp đèn hổ phách báo hàng còn khô.',
    aftermath: 'Bến Tàng Dược đã chia thuốc còn khô cho cả ba bến. Người trông kho giữ đèn hổ phách ở cửa trạm.',
    trophy: 'duoc-thuyen-ho-kho-boi',
  },
};

const steps = {
  offer: ['lenh', 'Nhận lệnh hộ tống của Mộc Tầm.', 1],
  tools: ['dung-cu', 'Nhận nêm và dây của Thợ Nêm.', 4],
  enter: ['cua', 'Vào bí cảnh Dưới cửa xả qua Dược Xả Môn.', 5],
  inspect: ['vet-nuoc', 'Xem Thạch Ngấn rồi chọn lối đi.', 6],
  bank: ['nga-re', 'Chọn né nước bờ trái hoặc đánh Mộc Ảnh bờ phải.', 6],
  leftWave: ['bo-trai', 'Thả cửa phụ rồi lùi khỏi vệt nước dội.', 7],
  leftWedge: ['bo-trai', 'Quay lại gài nêm khi nước rút.', 7],
  rightStart: ['bo-phai', 'Nhấc chốt để dụ Mộc Ảnh ra khỏi cửa.', 7],
  upper: ['chot-thuong', 'Tương tác Chốt Thượng Áp và đứng sát chốt khoảng hai giây.', 8],
  lower: ['chot-ha', 'Tương tác Chốt Hạ Áp và đứng sát chốt khoảng hai giây.', 9],
  sample: ['mau-bun', 'Lấy mẫu bùn sau khi ổn cả hai chốt.', 10],
  rope: ['day-keo', 'Luồn dây kéo qua trụ dẫn.', 11],
  rescue: ['neo-ghe', 'Kéo thuyền thuốc về phía neo cao.', 12],
  bossGate: ['dai-xa', 'Tới Đài Hộ Lưu và mở lối đưa thuyền ra.', 13],
  handin: ['tram', 'Đưa thuyền thuốc và mẫu bùn về Trạm Tế Dược.', 15],
};
const nextInteraction = {
  tools: ['enter', 'Thợ Nêm', 'Nêm gài thay một tay giữ. Dây dài dùng để đưa thuyền về neo cao. Cầm đủ rồi xuống Dược Xả Môn.'],
  enter: ['bank', 'Mộc Tầm', 'Bờ trái có nước dội, bờ phải có Mộc Ảnh. Chọn một đường ở Ngã Phân Lưu.'],
  inspect: ['bank', 'Thạch Ngấn', 'Bờ trái có lớp bạc mới từ dòng dội. Bờ phải có vết rễ to. Chọn bờ tại Ngã Phân Lưu.'],
  leftWedge: ['upper', 'Thợ Nêm', 'Nêm đã chặn cửa phụ. Gài Chốt Thượng trước. Khi chốt đứng yên thì sang Chốt Hạ.'],
  rightStart: ['guard', 'Mộc Tầm', 'Rễ đã trượt ra khỏi chốt. Hạ Mộc Ảnh rồi qua Chốt Thượng.'],
  sample: ['rope', 'Bậc Định Sa', 'Mẫu bùn đã đủ. Luồn dây kéo qua trụ để đưa thuyền khỏi vũng xoáy.'],
  rope: ['rescue', 'Mộc Tầm', 'Dây đã đi qua trụ. Giữ đầu dây và kéo tại neo cao để hông thuyền tránh rãnh sâu.'],
  rescue: ['bossGate', 'Mộc Tầm', 'Thuyền đã vào chỗ khuất dòng. Ra Đài Hộ Lưu xem thứ gì đang chặn lạch về.'],
  bossGate: ['boss', 'Mộc Tầm', 'Áp Lưu Thú đón nước ở đầu dòng. Khi nó đảo chiều, nhìn vệt báo rồi đổi bờ.'],
};
const holds = {
  upper: { duration: 1_700, next: 'lower', text: 'Chốt Thượng đã khóa. Nêm giữ được vị trí để bạn sang Chốt Hạ.' },
  lower: { duration: 2_100, next: 'sample', text: 'Cả hai chốt đã đứng. Đọc vạch trắng ở Bậc Định Sa và lấy mẫu bùn.' },
};

const stateOf = player => player.progress.duocThuyen;
const stageOf = player => stateOf(player)?.stage ?? 'offer';
const routeKey = state => state.fromNotice ? 'lenh' : 'ban-phan';
const unlocked = player => player.progress.realm >= 1;
const inCove = player => player.progress.mapId === DUOC_MAP;
const isDuocPoint = point => point.id.startsWith('duoc-thuyen-');
const pointKey = point => point.id.slice('duoc-thuyen-'.length);
const near = (player, point) => Math.hypot(player.x - point.x, player.y - point.y) <= point.interactionRange;
function speak(player, speaker, text, options) {
  player.dialogue = { speaker, text, choices: options };
}

function objective(player) {
  const state = stateOf(player);
  const stage = stageOf(player);
  if (stage === 'survey') {
    const site = survey[state.survey];
    return [site, 'Khảo sát ' + points.get(site).name + '.', 2];
  }
  if (stage === 'route') return [routeKey(state), 'Chọn cứu người hoặc giữ kho thuốc trước.', 2];
  if (stage === 'aid') {
    const route = routes[state.route];
    return [route.point, route.objective, 3];
  }
  if (stage === 'done') {
    if (!state.practice) return ['khac-ap', 'Mở bài tập ba van ở Bia Khắc Áp.', 1];
    const next = practiceOrder[state.practice - 1];
    if (next) return [next, 'Đọc vết áp và gài ' + points.get(next).name + '.', state.practice + 1];
  }
  return steps[stage];
}

function moveStage(player, stage, ctx) {
  const progress = player.progress;
  progress.duocThuyen ??= { survey: 0, practice: 0 };
  progress.duocThuyen.stage = stage;
  ctx.commit();
}

function award(player, coins, items) {
  const { progress } = player;
  progress.coins += coins;
  for (const [id, amount] of Object.entries(items)) {
    progress.inventory[id] = (progress.inventory[id] ?? 0) + amount;
  }
}

function settle(player, ctx) {
  const route = routes[stateOf(player).route];
  award(player, 36, { 'thanh-thiet': 2, 'ho-mach-dan': 2, [route.trophy]: 1 });
  moveStage(player, 'done', ctx);
  speak(player, 'Mộc Tầm', route.aftermath + ' Trạm đang nhận người tuần bến. Quay lại nếu muốn săn quái lấy thảo dược.');
  ctx.note('Đã hoàn thành Hộ Tống Dược Thuyền.');
}

function useHuntStation(player, ctx) {
  const state = stateOf(player);
  const speaker = 'Trạm Tế Dược';
  if (!state.hunt) {
    state.hunt = { count: 0 };
    speak(player, speaker, 'Quái quanh bến còn nhiều. Hạ bốn Lang Sương hoặc Mộc Ảnh thường trong Cốc rồi về nhận thưởng.');
  } else if (state.hunt.count === HUNT_COUNT) {
    award(player, HUNT_COINS, { 'lam-diep-thao': HUNT_HERBS });
    delete state.hunt;
    speak(player, speaker, 'Bờ đã yên thêm một lượt. Nhận linh thạch và thảo dược, cần thì nhận lượt mới ngay tại đây.');
    ctx.note('Đã nhận thưởng Tế Dược Tuần Canh.');
  } else {
    speak(player, speaker, 'Đã hạ ' + state.hunt.count + '/' + HUNT_COUNT + ' quái. Cứ tiếp tục tuần ở bãi gần đây.');
    return;
  }
  ctx.commit();
}

export function recordDuocThuyenHunt(player, mapId, kind, story, ctx) {
  const state = stateOf(player);
  const hunt = state?.hunt;
  if (mapId !== DUOC_MAP || story || !HUNT_TARGETS.includes(kind) ||
      state?.stage !== 'done' || !hunt || hunt.count >= HUNT_COUNT) return false;
  hunt.count++;
  if (hunt.count === HUNT_COUNT) ctx.note('Đã hạ đủ bốn quái. Về Trạm Tế Dược nhận thưởng.');
  return true;
}

function usePracticeValve(player, key, ctx) {
  const state = stateOf(player);
  if (key === 'khac-ap') {
    speak(player, 'Bia Khắc Áp', 'Khóa vết cao trước, rồi đến vết bùn thấp. Van giữa cân hai đầu nên gài sau cùng.');
    if (state.practice) return;
    state.practice = 1;
  } else if (key === practiceOrder[state.practice - 1]) {
    state.practice++;
    if (state.practice === 4) {
      award(player, 10, { 'ho-mach-dan': 1 });
      speak(player, 'Thợ Nêm', 'Cả ba tay van đứng yên. Lần sau gặp nước đổi chiều, cứ đọc vết rồi mới đặt nêm.');
      ctx.note('Đã hoàn thành Khắc Áp Tam Van.');
    } else {
      ctx.note('Đã khóa ' + points.get(key).name + '. Đọc vết ở van kế.');
    }
  } else {
    ctx.note('Van này chưa tới nhịp. Đọc lại vạch trên Bia Khắc Áp.');
    return;
  }
  ctx.commit();
}

export function duocThuyenInteract(player, point, ctx) {
  if (!isDuocPoint(point)) return false;
  if (!unlocked(player) || !inCove(player) || !near(player, point) || player.deadUntil) return true;
  const key = pointKey(point);
  const state = stateOf(player);
  const stage = stageOf(player);
  if (stage === 'done' && key === 'tram') {
    useHuntStation(player, ctx);
    return true;
  }
  if (stage === 'done' && (key === 'khac-ap' || practiceOrder.includes(key)) && state.practice < 4) {
    usePracticeValve(player, key, ctx);
    return true;
  }
  if (key !== objective(player)?.[0]) {
    if (duocPointVisible(player, point)) {
      speak(player, point.name, duocPointMarker(player, point).description ?? point.description);
    } else {
      ctx.note('Hãy làm việc đang ghi trong Nhiệm vụ.');
    }
    return true;
  }
  if (stage === 'offer') {
    player.progress.duocThuyen = { survey: 0, practice: 0, fromNotice: true };
    moveStage(player, 'route', ctx);
    speak(player, 'Mộc Tầm', routeLine, aidChoices);
  } else if (nextInteraction[stage]) {
    const [next, speaker, line] = nextInteraction[stage];
    moveStage(player, next, ctx);
    speak(player, speaker, line);
  } else if (stage === 'survey') {
    state.survey++;
    moveStage(player, state.survey === survey.length ? 'route' : 'survey', ctx);
    speak(player, point.name, point.description);
  } else if (stage === 'aid') {
    moveStage(player, 'tools', ctx);
    speak(player, point.name, routes[state.route].aid);
  } else if (stage === 'route' || stage === 'bank') {
    speak(player, stage === 'route' ? 'Mộc Tầm' : point.name, stage === 'route' ? routeLine : point.description,
      stage === 'route' ? aidChoices : bankChoices);
  } else if (stage === 'leftWave' && !player.duocActivity) {
    player.duocActivity = { stage, point, until: ctx.now + 2_400 };
    player.dialogue = null;
    ctx.note('Nước sắp dội ngang. Lùi khỏi vùng sáng rồi quay lại gài nêm.');
  } else if (holds[stage] && !player.duocActivity) {
    const { duration } = holds[stage];
    player.duocActivity = { stage, point, until: ctx.now + duration };
    player.dialogue = null;
    ctx.note('Đứng sát để giữ ' + point.name + '.');
  } else if (stage === 'handin') {
    settle(player, ctx);
  }
  return true;
}

export function chooseDuocThuyenRoute(player, id, ctx) {
  if (!unlocked(player) || !inCove(player) || player.deadUntil) return;
  const state = stateOf(player);
  const stage = stageOf(player);
  if (stage === 'route' && near(player, points.get(routeKey(state))) && aidChoices.some(choice => choice.id === id)) {
    state.route = id;
    moveStage(player, 'aid', ctx);
    speak(player, 'Mộc Tầm', routes[id].objective);
  } else if (stage === 'bank' && near(player, points.get('nga-re')) && bankChoices.some(choice => choice.id === id)) {
    state.bank = id;
    player.dialogue = null;
    moveStage(player, id === 'left' ? 'leftWave' : 'rightStart', ctx);
  }
}

function waveAt(point) {
  return { x: point.x, y: point.y, width: 186, height: 98 };
}

export function advanceDuocThuyen(player, ctx) {
  const active = player.duocActivity;
  if (!active) return;
  const { stage, point, until } = active;
  const isWave = stage === 'leftWave';
  if (!inCove(player) || player.deadUntil || player.trial || stageOf(player) !== stage ||
      (isWave ? Math.hypot(player.x - point.x, player.y - point.y) > 160 : !near(player, point))) {
    player.duocActivity = null;
    ctx.note(isWave ? 'Đã rời rãnh. Có thể thử lại khi quay lại cửa phụ.' : 'Nhịp giữ chốt bị ngắt. Tương tác lại để bắt đầu.');
    return;
  }
  if (ctx.now < until) return;
  player.duocActivity = null;
  if (isWave) {
    const wave = waveAt(point);
    const inWater = Math.abs(player.x - wave.x) < wave.width / 2 && Math.abs(player.y - wave.y) < wave.height / 2;
    if (inWater) {
      ctx.hurtDuocThuyen?.(22);
      ctx.note('Nước dội trúng chân. Thả cửa lại rồi lùi tới mép vệt sáng.');
    } else {
      moveStage(player, 'leftWedge', ctx);
      ctx.note('Nước đã rút. Quay lại rãnh để gài nêm.');
    }
    return;
  }
  moveStage(player, holds[stage].next, ctx);
  ctx.note(holds[stage].text);
}

const encounters = {
  guard: { kind: DUOC_GUARD, story: DUOC_STORY.guard, ...DUOC_GUARD_SITE },
  boss: { kind: DUOC_BOSS, story: DUOC_STORY.boss, ...DUOC_BOSS_SITE },
};
export function duocThuyenEncounter(player) {
  return inCove(player) ? encounters[stageOf(player)] ?? null : null;
}

export function duocThuyenKill(player, mapId, kind, story, ctx) {
  if (!isDuocThuyenStory(story)) return false;
  const active = duocThuyenEncounter(player);
  if (mapId !== DUOC_MAP || active?.kind !== kind || active.story !== story) return true;
  if (story === DUOC_STORY.guard) {
    moveStage(player, 'upper', ctx);
    ctx.note('Mộc Ảnh đã rời tay chốt. Tới Chốt Thượng Áp.');
  } else {
    moveStage(player, 'handin', ctx);
    speak(player, 'Mộc Tầm', 'Lạch đã thông. Ta đưa thuyền qua neo về Trạm Tế Dược. Mang mẫu bùn theo để thợ biết bờ nào cần nạo.');
  }
  return true;
}

export function duocPointVisible(player, point) {
  if (!isDuocPoint(point)) return true;
  if (!unlocked(player) || !inCove(player)) return false;
  const key = pointKey(point);
  const stage = stageOf(player);
  const state = stateOf(player);
  if (key === objective(player)?.[0] || (stage === 'done' && key === 'tram')) return true;
  if (stage === 'survey' && survey.includes(key)) return true;
  if ((stage === 'route' || stage === 'aid') && survey.includes(key)) return true;
  if (stage === 'bank' && key === 'vet-nuoc') return true;
  if ((stage === 'upper' || stage === 'lower') && ['chot-thuong', 'chot-ha'].includes(key)) return true;
  return (state?.practice > 0 && state.practice < 4 && (key === 'khac-ap' || practiceOrder.includes(key))) ||
    (stage === 'done' && key === routes[state.route].point);
}

export function duocPointMarker(player, point) {
  if (!isDuocPoint(point)) return {};
  const key = pointKey(point);
  const stage = stageOf(player);
  const state = stateOf(player);
  if (stage === 'done' && key === 'tram') {
    const interactionVerb = !state.hunt ? 'Nhận lượt tuần bến'
      : state.hunt.count === HUNT_COUNT ? 'Nhận thưởng tuần bến' : 'Xem tiến độ tuần bến';
    return { description: routes[state.route].aftermath, interactionVerb };
  }
  if (stage === 'route' && key === routeKey(state)) return { interactionVerb: 'Chọn bến cần cứu' };
  if (state?.route && key === routes[state.route].point && !['survey', 'route'].includes(stage)) {
    return {
      description: stage === 'done' ? routes[state.route].aftermath : routes[state.route].aid,
      interactionVerb: stage === 'aid' ? (state.route === 'people' ? 'Giao túi thuốc' : 'Gia cố kho') : point.interactionVerb,
    };
  }
  if (stage === 'leftWedge' && key === 'bo-trai') return { interactionVerb: 'Gài nêm vào rãnh' };
  if (stage === 'lower' && key === 'chot-thuong') {
    return { description: 'Nêm khóa đã chịu áp. Chốt này sẽ giữ trong lúc bạn làm Chốt Hạ.', interactionVerb: 'Xem nêm đã khóa' };
  }
  return { interactionVerb: point.interactionVerb, interactionRange: point.interactionRange };
}

function rewardFor(route) {
  return { xp: 0, coins: 36, items: [
    { name: 'Thanh Thiết', count: 2 }, { name: 'Hộ Mạch Đan', count: 2 },
    { name: route ? DUOC_ITEMS[route.trophy].name : 'Bội hộ dược theo lựa chọn', count: 1 },
  ] };
}
const masteryReward = { xp: 0, coins: 10, items: [{ name: 'Hộ Mạch Đan', count: 1 }] };
const huntReward = { xp: 0, coins: HUNT_COINS, items: [{ name: 'Lam Diệp Thảo', count: HUNT_HERBS }] };

function huntQuestView(hunt) {
  const hunting = hunt && hunt.count < HUNT_COUNT;
  return {
    id: HUNT_ID, title: HUNT_TITLE, side: true, mapId: DUOC_MAP,
    status: hunt ? 'active' : 'available',
    type: hunting ? 'kill' : 'interact',
    target: hunting ? HUNT_TARGETS[0] : points.get('tram').id,
    huntTargets: hunting ? HUNT_TARGETS : undefined,
    huntSite: hunting ? { x: 1000, y: 651, name: 'Bãi Lang Sương và Mộc Ảnh' } : undefined,
    text: !hunt ? 'Nhận lượt tuần bến tại Trạm Tế Dược.'
      : hunting ? 'Hạ 4 Lang Sương hoặc Mộc Ảnh thường ở Cốc Lam Vụ.'
        : 'Về Trạm Tế Dược nhận thưởng tuần bến.',
    rule: hunting ? 'Có thể đánh một mình hoặc góp sát thương cùng người chơi khác.' : undefined,
    progress: hunt?.count, count: hunt && HUNT_COUNT, countLabel: 'Quái đã hạ',
    reward: huntReward,
  };
}

export function duocThuyenView(player, now) {
  if (!unlocked(player)) return {};
  const state = stateOf(player);
  const stage = stageOf(player);
  const route = routes[state?.route];
  const choice = stage === 'route' ? aidChoices : stage === 'bank' ? bankChoices : undefined;
  const [key, instruction, stepNumber] = objective(player) ?? [];
  const target = points.get(key);
  const encounter = encounters[stage];
  const mastery = stage === 'done';
  const summary = mastery ? 'Đọc vết cao trước, vết thấp sau, giữa cân bằng cuối cùng.'
    : route ? route.aid : 'Mộc Tầm cần đưa thuốc qua cửa xả trước khi nước nhấn chìm bến.';
  const reward = rewardFor(route);
  const active = inCove(player) ? player.duocActivity : null;
  const quest = (target || encounter) && (!mastery || state.practice > 0) ? {
    id: mastery ? MASTERY_ID : QUEST_ID, title: mastery ? MASTERY_TITLE : TITLE,
    side: true, optional: mastery, mapId: DUOC_MAP,
    status: stage === 'offer' ? 'available' : 'active',
    type: encounter ? 'kill' : 'interact', target: encounter?.kind ?? target?.id, encounter: encounter?.story,
    huntSite: encounter && { x: encounter.x, y: encounter.y, name: stage === 'guard' ? 'Mộc Ảnh giữ cửa' : 'Áp Lưu Thú' },
    text: instruction ?? (stage === 'guard' ? 'Hạ Mộc Ảnh để thông đường tới hai chốt.' : 'Hạ Áp Lưu Thú để đưa thuyền thuốc ra bến.'),
    rule: holds[stage] && 'Đứng trong vòng chốt cho đến khi nêm đứng yên.',
    stepNumber: stepNumber ?? (stage === 'guard' ? 7 : 14), stepTotal: mastery ? 4 : 15,
    choices: choice, choicesMarkerId: choice && target?.id, summary, reward: mastery ? masteryReward : reward,
    holdMs: holds[stage]?.duration, holdRemaining: active && holds[stage] ? Math.max(0, active.until - now) : undefined,
    progress: stage === 'survey' ? state.survey : undefined, count: stage === 'survey' ? survey.length : undefined,
    countLabel: stage === 'survey' ? 'Bến đã khảo sát' : undefined,
  } : undefined;
  const upper = ['lower', 'sample', 'rope', 'rescue', 'bossGate', 'boss', 'handin', 'done'].includes(stage);
  const lower = upper && stage !== 'lower';
  return {
    quest,
    huntQuest: mastery ? huntQuestView(state.hunt) : undefined,
    completed: mastery ? { id: QUEST_ID, title: TITLE, side: true, summary: route.aftermath, reward } : undefined,
    masteryCompleted: mastery && state.practice === 4 ? { id: MASTERY_ID, title: MASTERY_TITLE, side: true,
      summary: 'Đọc và khóa đúng ba dấu áp tại bến.', reward: masteryReward } : undefined,
    scene: inCove(player) ? {
      stage, route: state?.route, bank: state?.bank, surveyed: state?.survey ?? 0, tools: Boolean(state && !['survey', 'route', 'aid', 'tools'].includes(stage)),
      bossStory: stage === 'boss' ? DUOC_STORY.boss : undefined,
      stakes: { upper, lower }, complete: mastery, aftermath: mastery ? route.aftermath : undefined,
      secured: ['bossGate', 'boss', 'handin', 'done'].includes(stage), practice: state?.practice ?? 0,
      wave: active?.stage === 'leftWave' ? { ...waveAt(active.point), endsAt: active.until, remainingMs: Math.max(0, active.until - now) } : null,
      hold: active && holds[stage] ? { x: active.point.x, y: active.point.y, radius: active.point.interactionRange,
        name: active.point.name, remainingMs: Math.max(0, active.until - now) } : null,
    } : null,
  };
}
