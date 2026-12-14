// Motifs are made of square pixels. A period is transparent, and 1 and 2 are the body and highlight.
const PROFILES = {
  'lam-giac-trach-thu': {
    pixels: ['..1..', '11211', '12221', '..1..'],
    inks: ['#72533d', '#5cd5d5', '#d6fff8'],
    focus: [.32, .18], cast: [.57, .22], spread: .34, tilt: .72,
  },
  'vong-tinh-kinh-khoi': {
    pixels: ['..2..', '.121.', '12211', '1121.', '.21..', '.1...'],
    inks: ['#50388d', '#be9aff', '#f6e8ff'],
    focus: [.20, .63], cast: [.58, -.20], spread: .49, tilt: .18,
  },
  'huyet-mieu-duoc-moc': {
    pixels: ['1...1', '12.21', '.121.', '..2..', '..1..'],
    inks: ['#8d2743', '#ff7e92', '#ffd4bd'],
    focus: [.24, .70], cast: [.28, -.43], spread: .67, tilt: .49,
  },
  'cuu-trieu-doan-giao': {
    pixels: ['.111.', '12.21', '1...1', '12.21', '.111.'],
    inks: ['#156a74', '#78ddb3', '#efffde'],
    focus: [.36, .46], cast: [.64, .06], spread: .42, tilt: .24,
  },
  'minh-dang-hai-tuoc': {
    pixels: ['.111.', '11211', '.121.', '..2..', '..1..'],
    inks: ['#297b83', '#eabb67', '#b8fff2'],
    focus: [.40, .55], cast: [.38, .23], spread: .49, tilt: .90,
  },
  'huyen-san-thach-giap': {
    pixels: ['1.1..', '121.1', '.1221', '.121.', '..2..', '..1..'],
    inks: ['#914f47', '#f89983', '#ffdec5'],
    focus: [.23, .63], cast: [.30, -.24], spread: .65, tilt: .35,
  },
  'an-vu-song-dien': {
    pixels: ['12221', '12121', '11211', '.121.', '..1..'],
    inks: ['#493e77', '#c3aaff', '#fff2e5'],
    focus: [.37, .69], cast: [.37, -.15], spread: .54, tilt: .60,
  },
  'vo-khich-hac-hat': {
    pixels: ['..12.', '.121.', '121..', '12221', '..11.'],
    inks: ['#7d2637', '#f85d5e', '#ffdd9c'],
    focus: [.20, .81], cast: [.53, .32], spread: .31, tilt: .11,
  },
  'hop-luu-tam-ky-khoi': {
    pixels: ['11111', '1221.', '121..', '11...', '1....', '1....'],
    inks: ['#845045', '#edd377', '#aaf4d3'],
    focus: [.28, .72], cast: [.25, .03], spread: .72, tilt: .85,
  },
  'thien-mon-van-lang': {
    pixels: ['...221', '.2221.', '2221..', '.11...'],
    inks: ['#567ba9', '#a9defa', '#f1ffff'],
    focus: [.38, .44], cast: [.63, -.20], spread: .66, tilt: .42,
  },
  'tich-loi-cot-loc': {
    pixels: ['..221', '.221.', '1222.', '..21.', '.21..', '21...'],
    inks: ['#98633a', '#f9d25c', '#fff5ba'],
    focus: [.20, .80], cast: [.40, -.14], spread: .59, tilt: .05,
  },
};

function inkMotif(ctx, motif, x, y, size, inks, facing) {
  const left = Math.round(x - motif[0].length * size / 2);
  const top = Math.round(y - motif.length * size / 2);
  for (const [row, strip] of motif.entries()) {
    let start = 0;
    while (start < strip.length) {
      const ink = strip[start];
      let end = start + 1;
      while (strip[end] === ink) end++;
      if (ink !== '.') {
        const column = facing < 0 ? strip.length - end : start;
        ctx.fillStyle = inks[Number(ink) - 1];
        ctx.fillRect(left + column * size, top + row * size, (end - start) * size, size);
      }
      start = end;
    }
  }
}

// These marks sit close to the sprite. The encounter renderer owns the actual hit areas.
export function drawRegionalBossAccent(ctx, {
  species, state, progress, x, y, width, height, facing = 1, phase = 1, lowMotion = false,
}) {
  if (!Object.hasOwn(PROFILES, species) || !['windup', 'release', 'phase'].includes(state)
    || !Number.isFinite(progress) || progress < 0 || progress >= 1 || width <= 0 || height <= 0) return false;

  const { pixels, inks, focus, cast, spread, tilt } = PROFILES[species];
  const direction = facing < 0 ? -1 : 1;
  const [focusX, focusY] = focus;
  const [reach, lift] = cast;
  const ink = [inks[0], phase === 2 ? inks[2] : inks[1]];
  const unit = Math.max(2, Math.min(4, Math.round(Math.min(width, height) / 46)));
  const phaseShift = state === 'phase';
  const charging = state === 'windup';
  const count = lowMotion ? 2 : phaseShift ? 6 : 4;
  const opacity = charging ? .36 + .64 * progress : Math.min(1, (1 - progress) * 2.4);
  const expansion = 1 - (1 - progress) ** 2;
  const originalAlpha = ctx.globalAlpha;

  ctx.save();
  for (let i = 0; i < count; i++) {
    const ray = lowMotion ? i * 2 : i;
    const turn = tilt * Math.PI + ray * (phaseShift ? Math.PI / 3 : Math.PI / 2);
    const arc = Math.cos(turn);
    const rise = Math.sin(turn);
    let offsetX, offsetY;
    if (phaseShift) {
      offsetX = arc * (.22 + .37 * expansion);
      offsetY = -.43 + rise * (.25 + .16 * expansion) - expansion * .10;
    } else if (charging) {
      const gather = 1 - progress * .75;
      offsetX = focusX + arc * spread * .27 * gather;
      offsetY = -focusY + rise * spread * .40 * gather;
    } else {
      offsetX = focusX * .62 + reach * expansion * .67 + arc * spread * expansion * .22;
      offsetY = -focusY + lift * expansion + rise * spread * expansion * .49;
    }
    ctx.globalAlpha = originalAlpha * opacity * (ray % 2 ? .70 : 1);
    const size = ray % 3 ? unit : unit + 1;
    inkMotif(ctx, pixels, x + direction * width * offsetX, y + height * offsetY, size, ink, direction);
  }
  ctx.restore();
  return true;
}
