const en = {
  levels: 'Levels',
  solvedCount: (solved: number, total: number) => `${solved} / ${total} levels solved`,
  level: (n: number) => `Level ${n}`,
  moves: 'Moves',
  pushes: 'Pushes',
  undo: 'Undo',
  restart: 'Restart',
  back: 'Back to levels',
  locked: 'Locked',
  solvedMark: 'Solved',
  hintTouch: 'Swipe to move',
  hintKeys: 'Arrow keys or WASD · Z undo · R restart',
  solved: 'Level solved',
  best: 'Best',
  next: 'Next level',
  allDone: 'You solved every level',
};

export type Strings = typeof en;

const tr: Strings = {
  levels: 'Bölümler',
  solvedCount: (solved, total) => `${solved} / ${total} bölüm tamam`,
  level: (n) => `Bölüm ${n}`,
  moves: 'Hamle',
  pushes: 'İtme',
  undo: 'Geri al',
  restart: 'Baştan',
  back: 'Bölümlere dön',
  locked: 'Kilitli',
  solvedMark: 'Tamamlandı',
  hintTouch: 'Kaydırarak hareket et',
  hintKeys: 'Ok tuşları veya WASD · Z geri al · R baştan',
  solved: 'Bölüm tamam',
  best: 'En iyi',
  next: 'Sonraki bölüm',
  allDone: 'Bütün bölümleri bitirdin',
};

export function pickStrings(language: string): { lang: string; t: Strings } {
  return language.toLowerCase().startsWith('tr') ? { lang: 'tr', t: tr } : { lang: 'en', t: en };
}
