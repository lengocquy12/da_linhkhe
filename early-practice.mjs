// GD-02 §6. Only the internal P0b world enables these Luyện Khí modifiers.
const choices = [
  { id: 'nhap-mon', name: 'Nhập Môn', strike: 1, pulse: 1, radius: 1 },
  { id: 'tu-phong', name: 'Tụ Phong', strike: 1.15, pulse: .9, radius: 1 },
  { id: 'tan-van', name: 'Tán Vân', strike: .9, pulse: 1.12, radius: 1.15, minimum: 3 },
];

function selected(player) {
  return choices.find(c => c.id === player.progress.earlyPractice) ?? choices[0];
}

export function currentPractice(player) {
  if (!player.practiceEnabled || player.progress.realm !== 0 || player.progress.quest < 3 ||
      player.pathPreview || player.trial) return choices[0];
  return selected(player);
}

export function practiceFactor(choice, kind, targets) {
  if (kind === 'strike') return choice.strike;
  if (kind === 'pulse' && targets >= (choice.minimum ?? 1)) return choice.pulse;
  return 1;
}

function blocked(player, now) {
  if (player.progress.realm !== 0) return 'Đã lên Trúc Cơ. Công pháp Luyện Khí đã ngừng hiệu lực.';
  if (player.progress.quest < 3) return 'Hoàn thành nhiệm vụ chính thứ ba để mở công pháp.';
  if (player.trial || player.pathPreview) return 'Rời ải hoặc kết thúc thử chiêu để đổi.';
  if (player.deadUntil) return 'Chờ hồi sinh để đổi.';
  if (player.battleUntil > now || player.pendingBasic || player.basicHold) return 'Rời giao tranh để đổi công pháp.';
}

export function choosePractice(player, id, ctx) {
  if (!player.practiceEnabled) return;
  const choice = choices.find(c => c.id === id);
  if (!choice) return;
  const reason = blocked(player, ctx.now);
  if (reason) return ctx.note(reason);
  if (choice === selected(player)) return;
  player.progress.earlyPractice = id;
  ctx.commit();
  ctx.record?.('practice_selected', { practice: id });
  ctx.note('Đã chọn ' + choice.name + '.');
}

export function practiceView(player, now, strike, pulse, radius) {
  const choice = selected(player);
  if (player.progress.realm > 0) return { history: choice.name };
  const reason = blocked(player, now);
  if (player.progress.quest < 3) return { reason };
  return {
    selected: choice.id, reason,
    choices: choices.map(c => ({
      id: c.id, name: c.name, minimum: c.minimum,
      strike: Math.round(strike * c.strike),
      pulse: Math.round(pulse * practiceFactor(c, 'pulse', 1)),
      group: Math.round(pulse * c.pulse), radius: radius * c.radius,
    })),
  };
}

// Capture eligible IDs once, before the first hit changes the encounter.
export function practiceTargets(candidates, eligible) {
  const ids = new Set();
  return candidates.filter(m => {
    if (m.mirage || m.hp <= 0 || ids.has(m.id) || !eligible(m)) return false;
    ids.add(m.id);
    return true;
  });
}
