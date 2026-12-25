import type { SoundSetId } from './audio/sound-sets.ts';
import type { ChapterId, Direction } from './logic/index.ts';
import type { StyleId } from './styles.ts';
import type { ThemeId } from './theme.ts';

const en = {
  games: 'Games',
  levels: 'Levels',
  opening: 'Start screen',
  begin: 'Start',
  goOn: 'Continue',
  chapterNames: {
    warmUp: 'Warm-up',
    warehouse: 'Warehouse',
    expert: 'Expert',
    master: 'Master',
    legend: 'Legend',
    iceHouse: 'Ice House',
  } satisfies Record<ChapterId, string>,
  solvedCount: (solved: number, total: number) => `${solved} of ${total} levels solved`,
  level: (n: number) => `Level ${n}`,
  moves: 'Moves',
  pushes: 'Pushes',
  score: (moves: number, pushes: number) =>
    `${moves} ${moves === 1 ? 'move' : 'moves'} · ${pushes} ${pushes === 1 ? 'push' : 'pushes'}`,
  undo: 'Undo',
  toFront: 'Back to the front',
  restart: 'Restart',
  hint: 'Hint',
  hintPush: {
    up: 'Push the marked crate up',
    down: 'Push the marked crate down',
    left: 'Push the marked crate left',
    right: 'Push the marked crate right',
  } satisfies Record<Direction, string>,
  hintStuck: (undos: number) =>
    `No way to solve it from here. Undo ${undos} ${undos === 1 ? 'time' : 'times'}`,
  locked: 'Locked',
  hintTouch: 'Tap: walk · Swipe: push · 2 fingers: look',
  hintKeys:
    'Click to walk · Arrow keys or WASD · Z undo · R restart · H hint · Two fingers or drag beside the board to look around',
  solved: 'Level solved',
  stars: (n: number) => `${n} of 3 stars`,
  starTotal: (stars: number, total: number) => `${stars} of ${total} stars`,
  starGoal: (stars: number, moves: number) =>
    `${stars} stars: ${moves} ${moves === 1 ? 'move' : 'moves'} or fewer`,
  best: 'Best',
  newBest: 'New best',
  next: 'Next level',
  allDone: 'You solved every level',
  look: 'Look and sound',
  themeNames: {
    night: 'Night',
    warehouse: 'Warehouse',
    day: 'Day',
    forest: 'Forest',
    ice: 'Ice',
    mine: 'Mine',
  } satisfies Record<ThemeId, string>,
  color: 'Color',
  style: 'Style',
  styleNames: { lowPoly: 'Low-poly', voxel: 'Voxel' } satisfies Record<StyleId, string>,
  sound: 'Sound',
  music: 'Music',
  on: 'On',
  off: 'Off',
  soundSetNames: {
    retro: 'Retro',
    wood: 'Wood',
    crystal: 'Crystal',
  } satisfies Record<SoundSetId, string>,
  noGraphics: 'This browser cannot show 3D graphics.',
  close: 'Close',
};

export type Strings = typeof en;

const tr: Strings = {
  games: 'Oyunlar',
  levels: 'Bölümler',
  opening: 'Açılış',
  begin: 'Başla',
  goOn: 'Devam',
  chapterNames: {
    warmUp: 'Isınma',
    warehouse: 'Depo',
    expert: 'Usta',
    master: 'Büyük Usta',
    legend: 'Efsane',
    iceHouse: 'Buzhane',
  },
  solvedCount: (solved, total) => `${total} bölümden ${solved} tanesi tamam`,
  level: (n) => `Bölüm ${n}`,
  moves: 'Hamle',
  pushes: 'İtme',
  score: (moves, pushes) => `${moves} hamle · ${pushes} itme`,
  undo: 'Geri al',
  toFront: 'Öne dön',
  restart: 'Baştan',
  hint: 'İpucu',
  hintPush: {
    up: 'Parlayan kasayı yukarı it',
    down: 'Parlayan kasayı aşağı it',
    left: 'Parlayan kasayı sola it',
    right: 'Parlayan kasayı sağa it',
  },
  hintStuck: (undos) => `Buradan çözülemez. ${undos} kez geri al`,
  locked: 'Kilitli',
  hintTouch: 'Dokun: yürü · Kaydır: it · 2 parmak: bak',
  hintKeys:
    'Tıkla: yürü · Ok tuşları veya WASD · Z geri al · R baştan · H ipucu · İki parmak ya da boşluğu sürükle: etrafına bak',
  solved: 'Bölüm tamam',
  stars: (n) => `3 yıldızdan ${n}`,
  starTotal: (stars, total) => `${total} yıldızdan ${stars}`,
  starGoal: (stars, moves) => `${stars} yıldız: en fazla ${moves} hamle`,
  best: 'En iyi',
  newBest: 'Yeni rekor',
  next: 'Sonraki bölüm',
  allDone: 'Bütün bölümleri bitirdin',
  look: 'Görünüm ve ses',
  themeNames: {
    night: 'Gece',
    warehouse: 'Depo',
    day: 'Gündüz',
    forest: 'Orman',
    ice: 'Buz',
    mine: 'Maden',
  },
  color: 'Renk',
  style: 'Stil',
  styleNames: { lowPoly: 'Low-poly', voxel: 'Voxel' },
  sound: 'Ses',
  music: 'Müzik',
  on: 'Açık',
  off: 'Kapalı',
  soundSetNames: { retro: 'Retro', wood: 'Ahşap', crystal: 'Kristal' },
  noGraphics: 'Bu tarayıcı 3D grafik gösteremiyor.',
  close: 'Kapat',
};

export function pickStrings(language: string): { lang: string; t: Strings } {
  return language.toLowerCase().startsWith('tr') ? { lang: 'tr', t: tr } : { lang: 'en', t: en };
}
