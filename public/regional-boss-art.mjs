export const BOSS_CELL = Object.freeze({ width: 160, height: 132, anchorX: 80, anchorY: 117 });
export const BOSS_ATLAS = Object.freeze({ width: BOSS_CELL.width * 4, height: BOSS_CELL.height * 2 });
export const BOSS_PHASE_MS = 800;
export const BOSS_RELEASE_MS = 420;

function sprite(species, color, options) {
  return Object.freeze({ url: '/art/region-bosses/' + species + '.png', color, ...options });
}

export const REGIONAL_BOSS_SPRITES = Object.freeze({
  'lam-giac-trach-thu': sprite('lam-giac-trach-thu', '#72d9d9', {
    scale: 1.18, cycle: 590, step: 7, lift: 3, rock: .042, rest: 0, drawBack: 8, thrust: 15, change: 6,
  }),
  'vong-tinh-kinh-khoi': sprite('vong-tinh-kinh-khoi', '#d6b0ff', {
    scale: 1.17, cycle: 1080, step: 3, lift: 8, rock: .021, rest: 4, drawBack: 3, thrust: 5, change: 14,
  }),
  'huyet-mieu-duoc-moc': sprite('huyet-mieu-duoc-moc', '#f8a099', {
    scale: 1.24, cycle: 690, step: 5, lift: 2, rock: .070, rest: 0, drawBack: 6, thrust: 8, change: 3,
  }),
  'cuu-trieu-doan-giao': sprite('cuu-trieu-doan-giao', '#8cedd6', {
    scale: 1.40, cycle: 560, step: 9, lift: 4, rock: .026, rest: 0, drawBack: 10, thrust: 19, change: 7,
  }),
  'minh-dang-hai-tuoc': sprite('minh-dang-hai-tuoc', '#ffd48d', {
    scale: 1.23, cycle: 720, step: 5, lift: 6, rock: .048, rest: 2, drawBack: 7, thrust: 12, change: 13,
  }),
  'huyen-san-thach-giap': sprite('huyen-san-thach-giap', '#ffab85', {
    scale: 1.43, cycle: 880, step: 3, lift: 2, rock: .057, rest: 0, drawBack: 11, thrust: 9, change: 5,
  }),
  'an-vu-song-dien': sprite('an-vu-song-dien', '#d7c6fd', {
    scale: 1.21, cycle: 1170, step: 4, lift: 10, rock: .064, rest: 5, drawBack: 5, thrust: 4, change: 18,
  }),
  'vo-khich-hac-hat': sprite('vo-khich-hac-hat', '#ff8772', {
    scale: 1.36, cycle: 480, step: 8, lift: 2, rock: .032, rest: 0, drawBack: 9, thrust: 14, change: 7,
  }),
  'hop-luu-tam-ky-khoi': sprite('hop-luu-tam-ky-khoi', '#ffd889', {
    scale: 1.27, cycle: 810, step: 6, lift: 3, rock: .050, rest: 0, drawBack: 4, thrust: 8, change: 11,
  }),
  'thien-mon-van-lang': sprite('thien-mon-van-lang', '#bde7ff', {
    scale: 1.40, cycle: 460, step: 10, lift: 7, rock: .053, rest: 1, drawBack: 8, thrust: 17, change: 15,
  }),
  'tich-loi-cot-loc': sprite('tich-loi-cot-loc', '#ffde93', {
    scale: 1.31, cycle: 625, step: 7, lift: 8, rock: .038, rest: 1, drawBack: 5, thrust: 10, change: 19,
  }),
});

export function regionalBossFrame(index) {
  return {
    x: (index % 4) * BOSS_CELL.width,
    y: Math.floor(index / 4) * BOSS_CELL.height,
    ...BOSS_CELL,
  };
}

const clamp01 = (value) => Math.max(0, Math.min(1, value));
const isRecent = (age, life) => age >= 0 && age < life && Number.isFinite(age);

export function regionalBossAnimation(art, {
  phase = 1, remainingMs, windupMs, castAge, phaseAge, moving, moveAge = 0, lowMotion,
}, time) {
  const row = phase === 2 ? 4 : 0;
  const transforming = phase === 2 && isRecent(phaseAge, BOSS_PHASE_MS);
  const pose = { index: row, state: 'idle', progress: 0, x: 0, y: 0, angle: 0 };
  if (Number.isFinite(remainingMs)) {
    pose.index += 1;
    pose.state = 'windup';
    pose.progress = 1 - clamp01(remainingMs / Math.max(1, windupMs || 1));
    pose.x = -pose.progress * art.drawBack;
    pose.angle = -art.rock * pose.progress;
  } else if (isRecent(castAge, BOSS_RELEASE_MS)) {
    pose.index += castAge < 174 ? 2 : 3;
    pose.state = 'release';
    pose.progress = castAge / BOSS_RELEASE_MS;
    const lunge = (1 - pose.progress) ** 2;
    pose.x = art.thrust * lunge;
    pose.angle = art.rock * 1.3 * lunge;
  } else if (transforming) {
    pose.index += phaseAge < 175 ? 1 : phaseAge < 390 ? 3 : 0;
    pose.state = 'phase';
    pose.progress = phaseAge / BOSS_PHASE_MS;
  } else if (moving) {
    pose.state = 'walk';
    const step = Math.PI * 2 * (moveAge % art.cycle) / art.cycle;
    if (!lowMotion && Math.cos(step) < .22) pose.index += 3;
    pose.x = Math.sin(step) * art.step * .54;
    pose.y = -Math.abs(Math.sin(step)) * art.lift;
    pose.angle = Math.sin(step) * art.rock;
  } else {
    pose.y = -art.rest * (.55 + Math.sin(time / art.cycle * Math.PI * 2) * .45);
  }
  if (transforming) {
    pose.y -= Math.sin(Math.PI * Math.min(1, phaseAge / BOSS_PHASE_MS * 1.45)) * art.change;
  }
  if (lowMotion) pose.x = pose.y = pose.angle = 0;
  return pose;
}
