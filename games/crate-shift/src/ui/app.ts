import type { Platform } from '@web-games/core';
import { cuesFor, footstepCue } from '../audio/game-sounds.ts';
import { SOUND_SET_IDS, soundMakers, type SoundSetId } from '../audio/sound-sets.ts';
import { SAMPLE_RATE, type Samples } from '../audio/synth.ts';
import {
  CHAPTERS,
  LEVELS,
  MAX_STARS,
  eventsFor,
  moveLimit,
  newGame,
  planTap,
  reduce,
  starsFor,
  type Action,
  type Direction,
  type GameEvent,
  type GameState,
  type Stars,
} from '../logic/index.ts';
import type { Strings } from '../i18n.ts';
import {
  isUnlocked,
  loadProgress,
  nextLevel,
  recordSolve,
  saveProgress,
  solvedCount,
  type Progress,
  type Score,
} from '../progress.ts';
import { BoardView } from '../render/board-view.ts';
import { OpeningView } from '../render/opening-view.ts';
import { stylePreviews } from '../render/preview.ts';
import { DEFAULT_SETTINGS, loadSettings, saveSettings, type Settings } from '../settings.ts';
import { STYLE_IDS, type StyleId } from '../styles.ts';
import { reducedMotion } from '../motion.ts';
import {
  CELEBRATION_MS,
  CELEBRATION_REDUCED_MS,
  LONG_WALK_MS,
  SET_OFF_MS,
  SHORTEST_STEP_MS,
  SKIP_AFTER_MS,
  STAR_GAP_MS,
  STAR_START_MS,
  WALK_MS,
} from '../timing.ts';
import { THEMES, THEME_IDS, cssVariableName, type ThemeId } from '../theme.ts';
import { Backdrop } from './backdrop.ts';
import { Confetti } from './confetti.ts';
import { HintFinder } from './hints.ts';
import { bindKeyboard, bindPointer, type PointerHandlers } from './input.ts';
import { ICONS } from './icons.ts';
import { logo } from './logo.ts';
import { skippablePause, type Pause } from './skippable.ts';
import { levelThumbnail } from './thumbnail.ts';

const NAME = 'Crate Shift';
const IDS = LEVELS.map((l) => l.id);
/** Taps on the title that open all levels, and the milliseconds they may take. */
const UNLOCK_TAPS = 5;
const UNLOCK_WINDOW = 3000;
const CHAPTER_IDS = CHAPTERS.map(({ count }, i) => {
  const from = CHAPTERS.slice(0, i).reduce((sum, c) => sum + c.count, 0);
  return IDS.slice(from, from + count);
});
/** Quiet enough to think and to hear every step over it. */
const MUSIC_VOLUME = 0.2;
/** Holding a key against a wall repeats the move many times a second; one bump is enough. */
const BUMP_PAUSE_MS = 220;

interface PickerOption {
  readonly button: HTMLButtonElement;
  readonly preview: HTMLElement;
}

/** Switches the CSS theme and the browser's toolbar color. */
function applyTheme(id: ThemeId): void {
  document.documentElement.dataset.theme = id;
  let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'theme-color';
    document.head.append(meta);
  }
  meta.content = THEMES[id].ui.bg;
}

function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: { class?: string; text?: string; html?: string; label?: string } = {},
  ...children: (HTMLElement | SVGElement)[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (props.class) el.className = props.class;
  if (props.text !== undefined) el.textContent = props.text;
  // Only ever used with our own static icons and generated thumbnails.
  if (props.html !== undefined) el.innerHTML = props.html;
  if (props.label) el.setAttribute('aria-label', props.label);
  el.append(...children);
  return el;
}

function button(cls: string, icon: string, text: string): HTMLButtonElement {
  const b = h('button', { class: cls, html: icon });
  b.type = 'button';
  b.append(h('span', { text }));
  return b;
}

/** Three stars, the first `count` of them filled. */
function starRow(count: number, label: string): HTMLElement {
  const row = h('span', { class: 'stars', label });
  row.setAttribute('role', 'img');
  for (let i = 0; i < MAX_STARS; i++) {
    row.append(h('span', { class: i < count ? 'star on' : 'star', html: ICONS.star }));
  }
  return row;
}

/** Installed apps (home screen PWA) open the games page outside the app, so hide that link there. */
function isInstalled(): boolean {
  const nav = navigator as Navigator & { standalone?: boolean };
  return window.matchMedia('(display-mode: standalone)').matches || nav.standalone === true;
}

export class App {
  private progress: Progress = { best: {} };
  private settings: Settings = DEFAULT_SETTINGS;
  private thumbnails: string[] = [];
  private levelIndex = 0;
  /** Lets go of a board that the player has turned. */
  private endLook: () => void = () => undefined;
  /** When the title of the level list was tapped lately. */
  private titleTaps: readonly number[] = [];
  private lastPlayed: number | null = null;
  private game: GameState | null = null;
  private board: BoardView | null = null;

  private opening: OpeningView | null = null;
  /** Runs from the tap on "Continue" until the level opens, 0 otherwise. */
  private setOffTimer = 0;

  private readonly openingScreen = h('section', { class: 'screen opening' });
  private readonly openingScene = h('div', { class: 'opening-scene' });
  private readonly openingTitle = h('h1', { class: 'logo', html: logo(NAME) });
  private readonly openingStars = h('span', { class: 'opening-stars' });
  private readonly goOnButton = h('button', { class: 'go-on' });
  private readonly openingButtons = h('div', { class: 'opening-buttons' });
  private readonly levelsScreen = h('section', { class: 'screen levels' });
  private readonly gameScreen = h('section', { class: 'screen game' });
  private readonly levelLabel = h('div', { class: 'level-label' });
  private readonly levelName = h('div', { class: 'level-name' });
  private readonly moves = h('b');
  private readonly pushes = h('b');
  private readonly best = h('b');
  private readonly bestBox = h('div', { class: 'stat best', html: ICONS.trophy });
  private readonly boardEl = h('div', { class: 'board' });
  /** Shown while the board stays turned; points to the front and leads back there. */
  private readonly compass = h('button', { class: 'icon-btn compass', html: ICONS.compass });
  private readonly overlay = h('div', { class: 'overlay' });
  private readonly themeDialog = h('dialog', { class: 'theme-dialog' });
  private readonly themeOptions = new Map<ThemeId, PickerOption>();
  private readonly styleOptions = new Map<StyleId, PickerOption>();
  private readonly soundSetOptions = new Map<SoundSetId, PickerOption>();
  /** One on each screen. The one of the level list is new whenever the list is redrawn. */
  private themeButton: HTMLButtonElement | null = null;
  private gameThemeButton: HTMLButtonElement | null = null;
  private openingThemeButton: HTMLButtonElement | null = null;
  /** One on each screen. */
  private readonly soundButtons = [
    this.soundButton(),
    this.soundButton(),
    this.soundButton(),
  ] as const;
  private readonly backdrop = new Backdrop();
  private readonly confetti = new Confetti();
  /** Runs between the last push and the result panel. */
  private celebration: Pause | null = null;
  private readonly musicSwitch = h('button', { class: 'btn switch' });
  private musicWorker: Worker | null = null;
  private readonly musicReady = new Set<SoundSetId>();
  private actionCount = 0;
  private footsteps = 0;
  private lastBump = 0;
  /** Timer of the walk the player is on, 0 when standing. */
  private walkTimer = 0;
  private readonly hints = new HintFinder();
  private readonly hintButton = h('button', { class: 'btn', html: ICONS.bulb });
  /** Says how to play, or what the hint found. */
  private readonly hintLine = h('p', { class: 'hint' });
  private hintDefault = '';

  constructor(
    private readonly root: HTMLElement,
    private readonly platform: Platform,
    private readonly t: Strings,
  ) {}

  async start(): Promise<void> {
    [this.progress, this.settings] = await Promise.all([
      loadProgress(this.platform.storage),
      loadSettings(this.platform.storage),
    ]);
    applyTheme(this.settings.theme);
    this.musicSwitch.type = 'button';
    this.musicSwitch.addEventListener('click', () => void this.toggleMusic());
    this.updateSound();
    this.thumbnails = this.makeThumbnails();
    this.buildOpeningScreen();
    this.buildGameScreen();
    this.buildThemeDialog();
    this.levelsScreen.hidden = true;
    this.backdrop.setColors(THEMES[this.settings.theme].backdrop);
    this.root.append(
      this.backdrop.element,
      this.openingScreen,
      this.levelsScreen,
      this.gameScreen,
      this.themeDialog,
      this.confetti.element,
    );
    bindKeyboard(
      (a) => this.dispatch(a),
      () => void this.askHint(),
    );
    const handlers: PointerHandlers = {
      onSwipe: (dir) => this.dispatch({ type: 'move', dir }),
      onTap: (x, y) => this.tap(x, y),
      onLook: (angle, stays) => {
        this.stopWalk();
        this.board?.look(angle);
        if (stays) this.compass.hidden = false;
      },
      onLookEnd: () => this.board?.lookAhead(),
      isFree: (x, y) => this.board?.turned === true || this.board?.cellAt(x, y) === null,
      canScroll: () =>
        !this.gameScreen.hidden && this.overlay.hidden === true && !this.themeDialog.open,
    };
    this.endLook = bindPointer(this.boardEl, handlers, document.body).endLook;
    // Browser and Android back button: from a level to the level list, and from there to the start.
    history.replaceState({ screen: 'opening' }, '');
    window.addEventListener('popstate', () => {
      this.themeDialog.close();
      if (this.historyScreen === 'opening') this.showOpening();
      else this.showLevels();
    });
    // Undo, restart and the sound switch have a sound of their own.
    this.root.addEventListener('click', (e) => {
      const button = (e.target as Element).closest<HTMLElement>('button');
      if (button && !button.dataset.ownSound) this.platform.audio.play('tap');
    });
    this.showOpening();
    this.loadMusic();
    await this.loadSounds();
  }

  /** Computes the music of the chosen sound set in the background; it starts when ready. */
  private loadMusic(): void {
    this.musicWorker?.terminate();
    this.musicWorker = null;
    if (!this.settings.music || this.musicReady.has(this.settings.soundSet)) return;
    try {
      const worker = new Worker(new URL('../audio/music-worker.ts', import.meta.url), {
        type: 'module',
      });
      this.musicWorker = worker;
      worker.onmessage = ({ data }: MessageEvent<{ set: SoundSetId; samples: Samples }>) => {
        worker.terminate();
        this.musicReady.add(data.set);
        this.platform.audio.load({
          [`music-${data.set}`]: { sampleRate: SAMPLE_RATE, samples: data.samples },
        });
      };
      worker.postMessage(this.settings.soundSet);
    } catch {
      // The game works without music.
    }
  }

  private async toggleMusic(): Promise<void> {
    // Asking for music while everything is muted means: let me hear it.
    const on = !(this.settings.music && this.settings.sound);
    this.settings = { ...this.settings, music: on, sound: this.settings.sound || on };
    this.updateSound();
    if (on) this.loadMusic();
    await saveSettings(this.platform.storage, this.settings);
  }

  /**
   * Computes the chosen set's sounds one by one, letting the page respond in between.
   * Resolves to false if the player picked another set in the meantime.
   */
  private async loadSounds(): Promise<boolean> {
    const set = this.settings.soundSet;
    for (const [id, make] of Object.entries(soundMakers(set))) {
      await new Promise((resolve) => window.setTimeout(resolve));
      if (this.settings.soundSet !== set) return false;
      this.platform.audio.load({ [id]: { sampleRate: SAMPLE_RATE, samples: make() } });
    }
    return true;
  }

  private async setSoundSet(soundSet: SoundSetId): Promise<void> {
    const changed = soundSet !== this.settings.soundSet;
    // Picking a sound is a wish to hear it, so this also turns the sound on.
    this.settings = { ...this.settings, soundSet, sound: true };
    this.updateSound();
    this.updatePicker();
    void saveSettings(this.platform.storage, this.settings);
    if (changed) this.loadMusic();
    if (changed && !(await this.loadSounds())) return;
    (['dock1', 'dock3', 'dock5'] as const).forEach((id, i) =>
      this.platform.audio.play(id, { delay: i * 0.13 }),
    );
  }

  private soundButton(): HTMLButtonElement {
    const b = h('button', { class: 'icon-btn' });
    b.type = 'button';
    b.dataset.ownSound = 'true';
    b.addEventListener('click', () => void this.toggleSound());
    return b;
  }

  private lookButton(): HTMLButtonElement {
    const b = h('button', { class: 'icon-btn', html: ICONS.palette, label: this.t.look });
    b.type = 'button';
    b.title = this.t.look;
    b.setAttribute('aria-haspopup', 'dialog');
    b.addEventListener('click', () => {
      // He stands still while the player looks at something else.
      this.stopWalk();
      this.themeDialog.showModal();
      this.updateStylePictures();
    });
    return b;
  }

  private updateSound(): void {
    const { sound, music, soundSet } = this.settings;
    this.platform.audio.setEnabled(sound);
    this.platform.audio.setMusic(music ? `music-${soundSet}` : null, MUSIC_VOLUME);
    const playing = sound && music;
    this.musicSwitch.innerHTML = playing ? ICONS.musicOn : ICONS.musicOff;
    this.musicSwitch.append(h('span', { text: playing ? this.t.on : this.t.off }));
    this.musicSwitch.setAttribute('aria-label', this.t.music);
    this.musicSwitch.setAttribute('aria-pressed', String(playing));
    for (const b of this.soundButtons) {
      b.innerHTML = sound ? ICONS.soundOn : ICONS.soundOff;
      b.setAttribute('aria-label', this.t.sound);
      b.setAttribute('aria-pressed', String(sound));
    }
  }

  private async toggleSound(): Promise<void> {
    this.settings = { ...this.settings, sound: !this.settings.sound };
    this.updateSound();
    // Lets the player hear that it is on.
    this.platform.audio.play('dock3');
    await saveSettings(this.platform.storage, this.settings);
  }

  private makeThumbnails(): string[] {
    const { theme, style } = this.settings;
    return LEVELS.map((l) => levelThumbnail(l.level, THEMES[theme].board, style));
  }

  /** A picker option: a preview, a name and a check mark when it is the current choice. */
  private pickerOption(name: string, onPick: () => void): PickerOption {
    const preview = h('span', { class: 'thumb' });
    const button = h(
      'button',
      { class: 'theme-option' },
      preview,
      h('span', { class: 'theme-name', text: name }),
      h('span', { class: 'theme-check', html: ICONS.check }),
    );
    button.type = 'button';
    button.addEventListener('click', onPick);
    return { button, preview };
  }

  private buildThemeDialog(): void {
    const { t } = this;
    const dialog = this.themeDialog;
    dialog.setAttribute('aria-labelledby', 'theme-title');
    const title = h('h2', { text: t.look });
    title.id = 'theme-title';

    const colorList = h('div', { class: 'theme-list' });
    for (const id of THEME_IDS) {
      const option = this.pickerOption(t.themeNames[id], () => void this.setLook({ theme: id }));
      // Each color option is drawn in its own theme's colors, so it previews the whole look.
      for (const [key, value] of Object.entries(THEMES[id].ui)) {
        option.button.style.setProperty(cssVariableName(key), value);
      }
      this.themeOptions.set(id, option);
      colorList.append(option.button);
    }

    const styleList = h('div', { class: 'theme-list' });
    for (const id of STYLE_IDS) {
      const option = this.pickerOption(t.styleNames[id], () => void this.setLook({ style: id }));
      this.styleOptions.set(id, option);
      styleList.append(option.button);
    }

    const soundList = h('div', { class: 'theme-list sounds' });
    for (const id of SOUND_SET_IDS) {
      const option = this.pickerOption(t.soundSetNames[id], () => void this.setSoundSet(id));
      option.button.dataset.ownSound = 'true';
      option.preview.innerHTML = ICONS[id];
      this.soundSetOptions.set(id, option);
      soundList.append(option.button);
    }

    const section = (id: string, label: string, list: HTMLElement) => {
      const heading = h('h3', { class: 'picker-label', text: label });
      heading.id = id;
      list.setAttribute('aria-labelledby', heading.id);
      list.setAttribute('role', 'group');
      return h('div', { class: 'picker-section' }, heading, list);
    };

    const close = button('btn', ICONS.close, t.close);
    close.addEventListener('click', () => dialog.close());
    dialog.append(
      h(
        'div',
        { class: 'panel' },
        title,
        section('picker-color', t.color, colorList),
        section('picker-style', t.style, styleList),
        section('picker-sound', t.sound, soundList),
        section('picker-music', t.music, h('div', { class: 'theme-list music' }, this.musicSwitch)),
        h('div', { class: 'actions' }, close),
      ),
    );
    // A click outside the panel lands on the dialog itself.
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });
    // The level list is redrawn on a change, so focus the new theme button.
    dialog.addEventListener('close', () => {
      const opener = !this.openingScreen.hidden
        ? this.openingThemeButton
        : this.gameScreen.hidden
          ? this.themeButton
          : this.gameThemeButton;
      opener?.focus();
    });
    this.updatePicker();
  }

  /** Marks the current choices and redraws the color previews in the current style. */
  private updatePicker(): void {
    const { theme, style } = this.settings;
    const level = LEVELS[0]!.level;
    for (const [id, { button, preview }] of this.themeOptions) {
      button.setAttribute('aria-pressed', String(id === theme));
      preview.innerHTML = levelThumbnail(level, THEMES[id].board, style);
    }
    for (const [id, { button }] of this.styleOptions) {
      button.setAttribute('aria-pressed', String(id === style));
    }
    for (const [id, { button }] of this.soundSetOptions) {
      button.setAttribute('aria-pressed', String(id === this.settings.soundSet));
    }
  }

  /** Draws the 3D pictures of the styles. Only while the panel is open: they take a moment. */
  private updateStylePictures(): void {
    if (!this.themeDialog.open) return;
    try {
      const pictures = stylePreviews(this.settings.theme);
      for (const [id, { preview }] of this.styleOptions) {
        const image = h('img');
        image.src = pictures[id];
        image.alt = '';
        preview.replaceChildren(image);
      }
    } catch {
      // Without WebGL the names have to do.
    }
  }

  private async setLook(change: Partial<Settings>): Promise<void> {
    const next = { ...this.settings, ...change };
    if (next.theme === this.settings.theme && next.style === this.settings.style) return;
    this.settings = next;
    applyTheme(next.theme);
    this.updatePicker();
    this.updateStylePictures();
    this.thumbnails = this.makeThumbnails();
    this.board?.setLook(next.theme, next.style);
    this.opening?.setLook(next.theme, next.style);
    this.backdrop.setColors(THEMES[next.theme].backdrop);
    if (this.levelsScreen.hidden) this.moveBackdrop();
    else this.showLevels();
    await saveSettings(this.platform.storage, this.settings);
  }

  /** The sky moves on the opening screen, and in a level unless the place around it covers it. */
  private moveBackdrop(): void {
    const covered =
      this.openingScreen.hidden &&
      this.board !== null &&
      THEMES[this.settings.theme].scene.place !== null;
    if (covered) this.backdrop.stop();
    else this.backdrop.start();
  }

  private scoreText(score: Score): string {
    return this.t.score(score.moves, score.pushes);
  }

  /** Stars of the best score, 0 for a level that is not solved yet. */
  private starsOf(index: number): Stars | 0 {
    const { id, bestMoves } = LEVELS[index]!;
    const best = this.progress.best[id];
    return best ? starsFor(best.moves, bestMoves) : 0;
  }

  private endCelebration(): void {
    this.celebration?.cancel();
    this.celebration = null;
    this.confetti.stop();
  }

  /** Ends whatever goes on in a level or on the opening screen. */
  private leaveScreens(): void {
    window.clearTimeout(this.setOffTimer);
    this.setOffTimer = 0;
    this.gameScreen.hidden = true;
    this.overlay.hidden = true;
    this.endCelebration();
    this.stopWalk();
    this.clearHint();
    this.board?.pause();
    this.opening?.pause();
    this.game = null;
  }

  private get historyScreen(): string | undefined {
    return (history.state as { screen?: string } | null)?.screen;
  }

  private buildOpeningScreen(): void {
    const { t } = this;
    const tools = h('div', { class: 'opening-tools' });
    if (!isInstalled()) {
      const home = h('a', { class: 'home-link', html: ICONS.back });
      home.href = '../';
      home.append(h('span', { text: t.games }));
      tools.append(home);
    }
    this.openingThemeButton = this.lookButton();
    tools.append(this.openingStars, this.soundButtons[2], this.openingThemeButton);
    this.goOnButton.type = 'button';
    this.goOnButton.addEventListener('click', () => this.setOff());
    const levels = h('button', { class: 'btn', text: t.levels });
    levels.type = 'button';
    levels.addEventListener('click', () => {
      history.pushState({ screen: 'levels' }, '');
      this.showLevels();
    });
    this.openingButtons.append(this.goOnButton, levels);
    this.openingScene.setAttribute('aria-hidden', 'true');
    this.openingScreen.append(
      this.openingScene,
      tools,
      this.openingTitle,
      h('div', { class: 'opening-space' }),
      this.openingButtons,
    );
    this.openingScreen.hidden = true;
    new ResizeObserver(() => this.fitOpening()).observe(this.openingScreen);
  }

  private showOpening(): void {
    this.leaveScreens();
    this.levelsScreen.hidden = true;
    this.openingScreen.hidden = false;
    const { t } = this;
    const stars = LEVELS.reduce((sum, _, i) => sum + this.starsOf(i), 0);
    const total = LEVELS.length * MAX_STARS;
    this.openingStars.hidden = stars === 0;
    this.openingStars.innerHTML = ICONS.star;
    this.openingStars.append(h('span', { text: `${stars} / ${total}` }));
    this.openingStars.setAttribute('role', 'img');
    this.openingStars.setAttribute('aria-label', t.starTotal(stars, total));

    const next = nextLevel(this.progress, CHAPTER_IDS);
    this.goOnButton.hidden = next === null;
    if (next) {
      const index = IDS.indexOf(next);
      const known = this.progress.last !== undefined || stars > 0;
      this.goOnButton.replaceChildren(
        h('b', { text: known ? t.goOn : t.begin }),
        h('span', { text: `${t.level(index + 1)} · ${LEVELS[index]!.name}` }),
      );
    }
    this.moveBackdrop();
    // The buttons can be used at once, the scene follows a moment later.
    window.setTimeout(() => this.openScene());
  }

  private openScene(): void {
    if (this.openingScreen.hidden) return;
    try {
      const { theme, style } = this.settings;
      this.opening ??= new OpeningView(this.openingScene, theme, style);
    } catch {
      // Without WebGL the sky, the title and the buttons are enough.
      return;
    }
    this.fitOpening();
    this.opening.start();
  }

  /** He stands between the title and the buttons, whatever the screen looks like. */
  private fitOpening(): void {
    if (this.openingScreen.hidden) return;
    const { bottom } = this.openingTitle.getBoundingClientRect();
    const { top } = this.openingButtons.getBoundingClientRect();
    this.opening?.fit(bottom + 16, window.innerHeight - top + 12);
  }

  /** The miner cheers, then the level opens. */
  private setOff(): void {
    if (this.setOffTimer) return;
    const next = nextLevel(this.progress, CHAPTER_IDS);
    if (!next) return;
    const open = () => {
      this.setOffTimer = 0;
      // Going back from the level leads to the list, like from any other level.
      history.pushState({ screen: 'levels' }, '');
      this.openLevel(IDS.indexOf(next));
    };
    if (!this.opening || reducedMotion()) {
      open();
      return;
    }
    this.opening.cheer();
    this.setOffTimer = window.setTimeout(open, SET_OFF_MS);
  }

  private showLevels(): void {
    this.leaveScreens();
    this.openingScreen.hidden = true;
    this.backdrop.stop();
    const { t } = this;
    const { scrollTop } = this.levelsScreen;
    const solved = solvedCount(this.progress, IDS);
    const current = IDS.indexOf(nextLevel(this.progress, CHAPTER_IDS) ?? '');

    const cards = LEVELS.map((level, i) => {
      const best = this.progress.best[level.id];
      const open = this.settings.unlockAll || isUnlocked(this.progress, CHAPTER_IDS, level.id);
      const card = h('button', { class: 'card' });
      card.type = 'button';
      const title = h('span', { class: 'card-title', text: `${i + 1}. ${level.name}` });
      if (!open) {
        card.classList.add('locked');
        card.disabled = true;
        card.append(h('span', { class: 'thumb', html: ICONS.lock }), title);
        card.setAttribute('aria-label', `${t.level(i + 1)}: ${level.name}, ${t.locked}`);
      } else {
        card.append(h('span', { class: 'thumb', html: this.thumbnails[i]! }), title);
        const stars = this.starsOf(i);
        card.append(starRow(stars, t.stars(stars)));
        if (best) {
          card.classList.add('solved');
          card.append(
            h(
              'span',
              { class: 'card-best', html: ICONS.trophy },
              h('span', { text: this.scoreText(best) }),
            ),
          );
        }
        if (i === current) card.classList.add('current');
        card.setAttribute(
          'aria-label',
          `${t.level(i + 1)}: ${level.name}${best ? `, ${t.stars(stars)}, ${t.best}: ${this.scoreText(best)}` : ''}`,
        );
        card.addEventListener('click', () => this.openLevel(i));
      }
      return card;
    });

    let first = 0;
    const chapters = CHAPTERS.map(({ id, count }) => {
      const from = first;
      first += count;
      const stars = LEVELS.slice(from, first).reduce(
        (sum, _, i) => sum + this.starsOf(from + i),
        0,
      );
      const heading = h(
        'h2',
        { class: 'chapter-title', text: t.chapterNames[id] },
        h('span', { class: 'chapter-stars', text: `${stars} / ${count * MAX_STARS}` }),
      );
      return h(
        'section',
        { class: 'chapter' },
        heading,
        h('div', { class: 'level-grid' }, ...cards.slice(from, first)),
      );
    });

    const back = button('home-link', ICONS.back, t.opening);
    back.addEventListener('click', () => {
      if (this.historyScreen === 'levels') history.back();
      else this.showOpening();
    });
    const title = h('h1', { text: t.levels });
    title.addEventListener('click', () => this.tapTitle());
    const titleBlock = h('div', {}, back, title);

    const starCount = LEVELS.reduce((sum, _, i) => sum + this.starsOf(i), 0);
    const starTotal = LEVELS.length * MAX_STARS;
    const fill = h('div', { class: 'progress-fill' });
    fill.style.width = `${(starCount / starTotal) * 100}%`;
    const progress = h(
      'div',
      { class: 'progress' },
      h(
        'span',
        { class: 'progress-stars', html: ICONS.star },
        h('span', { text: `${starCount} / ${starTotal}` }),
      ),
      h('div', { class: 'progress-bar' }, fill),
    );
    progress.setAttribute(
      'aria-label',
      `${t.starTotal(starCount, starTotal)}, ${t.solvedCount(solved, IDS.length)}`,
    );
    progress.setAttribute('role', 'img');

    const themeButton = this.lookButton();
    this.themeButton = themeButton;

    this.levelsScreen.replaceChildren(
      h(
        'header',
        { class: 'levels-head' },
        titleBlock,
        h('div', { class: 'head-tools' }, progress, this.soundButtons[0], themeButton),
      ),
      ...chapters,
    );
    if (this.levelsScreen.hidden) {
      this.levelsScreen.hidden = false;
      // Coming back from a level shows it again; the first visit shows where to go on.
      const shown = cards[this.lastPlayed ?? current];
      shown?.scrollIntoView({ block: 'center' });
    } else {
      this.levelsScreen.scrollTop = scrollTop;
    }
  }

  private buildGameScreen(): void {
    const { t } = this;
    const back = h('button', { class: 'icon-btn', html: ICONS.back, label: t.levels });
    back.type = 'button';
    back.title = t.levels;
    back.addEventListener('click', () => this.leaveLevel());

    const undo = button('btn', ICONS.undo, t.undo);
    undo.addEventListener('click', () => this.dispatch({ type: 'undo' }));
    const restart = button('btn', ICONS.restart, t.restart);
    restart.addEventListener('click', () => this.dispatch({ type: 'restart' }));

    this.hintButton.type = 'button';
    this.hintButton.append(h('span', { text: t.hint }));
    this.hintButton.addEventListener('click', () => void this.askHint());
    for (const b of [undo, restart, this.hintButton]) b.dataset.ownSound = 'true';

    const touch = window.matchMedia('(pointer: coarse)').matches;
    this.hintDefault = touch ? t.hintTouch : t.hintKeys;
    this.hintLine.setAttribute('aria-live', 'polite');
    this.clearHint();
    this.boardEl.setAttribute('role', 'img');
    this.compass.type = 'button';
    this.compass.hidden = true;
    this.compass.setAttribute('aria-label', t.toFront);
    this.compass.title = t.toFront;
    this.compass.addEventListener('click', () => this.endLook());
    this.bestBox.append(h('span', { text: t.best }), this.best);
    this.bestBox.setAttribute('role', 'img');
    this.gameThemeButton = this.lookButton();

    this.gameScreen.replaceChildren(
      h(
        'header',
        { class: 'game-head' },
        back,
        h('div', { class: 'title' }, this.levelLabel, this.levelName),
        this.soundButtons[1],
        this.gameThemeButton,
        h(
          'div',
          { class: 'stats' },
          h('div', { class: 'stat' }, h('span', { text: t.moves }), this.moves),
          h('div', { class: 'stat' }, h('span', { text: t.pushes }), this.pushes),
          this.bestBox,
        ),
      ),
      h('div', { class: 'compass-row' }, this.compass),
      this.boardEl,
      h(
        'footer',
        { class: 'game-foot' },
        this.hintLine,
        h('div', { class: 'actions' }, undo, this.hintButton, restart),
      ),
      this.overlay,
    );
    this.overlay.hidden = true;
    this.gameScreen.hidden = true;
  }

  /** A hidden switch for testing: five quick taps open all levels, five more lock them again. */
  private tapTitle(): void {
    const now = performance.now();
    this.titleTaps = [...this.titleTaps.filter((at) => now - at < UNLOCK_WINDOW), now];
    if (this.titleTaps.length < UNLOCK_TAPS) return;
    this.titleTaps = [];
    this.settings = { ...this.settings, unlockAll: !this.settings.unlockAll };
    this.platform.haptics.success();
    this.showLevels();
    void saveSettings(this.platform.storage, this.settings);
  }

  /** Goes back to the list, through history when we added an entry for the level. */
  private leaveLevel(): void {
    if (this.historyScreen === 'game') history.back();
    else this.showLevels();
  }

  private openLevel(index: number): void {
    const info = LEVELS[index];
    if (!info) return;
    if (this.gameScreen.hidden) history.pushState({ screen: 'game' }, '');
    this.endLook();
    this.endCelebration();
    this.stopWalk();
    this.clearHint();
    this.levelIndex = index;
    this.lastPlayed = index;
    this.progress = { ...this.progress, last: info.id };
    void saveProgress(this.platform.storage, this.progress);
    this.game = newGame(info.level);
    this.levelLabel.textContent = this.t.level(index + 1);
    this.levelName.textContent = info.name;
    this.boardEl.setAttribute('aria-label', `${this.t.level(index + 1)}: ${info.name}`);
    this.overlay.hidden = true;
    this.levelsScreen.hidden = true;
    this.openingScreen.hidden = true;
    // Rarely seen again soon, and phones have little memory for two 3D scenes.
    this.opening?.dispose();
    this.opening = null;
    this.gameScreen.hidden = false;
    try {
      if (!this.board) {
        this.board = new BoardView(this.boardEl, this.settings.theme, this.settings.style);
        this.board.onTurn = (angle) => this.turnCompass(angle);
        this.board.onFootstep = () => {
          const { id, ...options } = footstepCue(this.footsteps++);
          this.platform.audio.play(id, options);
        };
      }
    } catch {
      this.boardEl.textContent = this.t.noGraphics;
    }
    this.board?.show(this.game);
    this.moveBackdrop();
    this.updateStats();
  }

  /** The board takes input only while a level is being played. */
  private get playing(): boolean {
    return (
      this.game !== null &&
      this.celebration === null &&
      this.overlay.hidden !== false &&
      !this.themeDialog.open
    );
  }

  private tap(clientX: number, clientY: number): void {
    const cell = this.board?.cellAt(clientX, clientY) ?? null;
    if (!this.game || !this.playing || cell === null) return;
    // Only now: the cell is the one the player sees, also on a turned board.
    this.endLook();
    const plan = planTap(this.game.level, this.game.position, cell);
    if (plan?.type === 'push') {
      this.dispatch({ type: 'move', dir: plan.dir });
    } else if (plan?.type === 'walk') {
      this.board?.mark(cell);
      this.walk(plan.path);
    } else if (plan) {
      this.stopWalk();
      this.board?.refuse(cell);
      this.platform.audio.play('nope');
    }
  }

  /**
   * Takes the steps one by one, so a new command stops the walk where the player is and
   * only the steps really taken count as moves.
   */
  private walk(path: readonly Direction[]): void {
    this.stopWalk();
    const pace = Math.min(WALK_MS, Math.max(SHORTEST_STEP_MS, LONG_WALK_MS / path.length));
    const wait = this.board?.wait ?? 0;
    const started = performance.now() + wait;
    const step = (i: number) => {
      this.walkTimer = 0;
      const dir = path[i];
      if (!dir) return;
      this.apply({ type: 'move', dir, joined: i > 0 }, pace);
      // Timed from the start, so late timers do not add up on a long walk.
      const next = started + (i + 1) * pace - performance.now();
      if (path[i + 1]) this.walkTimer = window.setTimeout(step, Math.max(0, next), i + 1);
    };
    if (wait) this.walkTimer = window.setTimeout(step, wait, 0);
    else step(0);
  }

  private stopWalk(): void {
    window.clearTimeout(this.walkTimer);
    this.walkTimer = 0;
  }

  private turnCompass(angle: number): void {
    if (!angle) this.compass.hidden = true;
    const needle = this.compass.querySelector<SVGElement>('.needle');
    if (needle) needle.style.transform = `rotate(${angle}rad)`;
  }

  /** A command from the player. It takes over from a walk that is still under way. */
  private dispatch(action: Action): void {
    this.endLook();
    this.stopWalk();
    this.apply(action);
  }

  private async askHint(): Promise<void> {
    if (!this.game || !this.playing) return;
    this.stopWalk();
    this.clearHint();
    this.hintButton.classList.add('busy');
    const hint = await this.hints.find(this.game);
    this.hintButton.classList.remove('busy');
    if (!hint) return;
    const { audio } = this.platform;
    if (hint.type === 'push') {
      this.board?.showHint(hint.crate, hint.dir);
      this.hintLine.textContent = this.t.hintPush[hint.dir];
      audio.play('hint');
    } else {
      this.hintLine.textContent = this.t.hintStuck(hint.undos);
      audio.play('nope');
    }
    this.hintLine.classList.add('active');
  }

  /** Drops the hint text and any search that no longer fits the board. */
  private clearHint(): void {
    this.hints.cancel();
    this.hintButton.classList.remove('busy');
    this.hintLine.textContent = this.hintDefault;
    this.hintLine.classList.remove('active');
  }

  /** `pace` is the time per step inside a longer walk. */
  private apply(action: Action, pace?: number): void {
    const before = this.game;
    if (!before || !this.playing) return;
    const after = reduce(before, action);
    const events = eventsFor(before, action, after);
    if (!events.length) return;
    if (events.some((e) => e.type === 'blocked')) {
      const now = performance.now();
      if (now - this.lastBump < BUMP_PAUSE_MS) return;
      this.lastBump = now;
    }
    // A hint stays while the player walks to the crate. A search still running started from
    // the old position, so any move drops it.
    const searching = this.hintButton.classList.contains('busy');
    if (searching || events.some((e) => e.type !== 'step' && e.type !== 'blocked')) {
      this.clearHint();
    }
    this.game = after;
    this.board?.sync(after, events, pace);
    this.react(events);
    this.updateStats();
    if (events.some((e) => e.type === 'solved')) void this.onSolved(after);
  }

  /** Sound and vibration for what just happened. */
  private react(events: readonly GameEvent[]): void {
    const { audio, haptics } = this.platform;
    // A turned board shows the move only when it is back at the front.
    const wait = this.board?.wait ?? 0;
    for (const { id, delay = 0, ...options } of cuesFor(events, this.actionCount++)) {
      audio.play(id, { ...options, delay: delay + wait / 1000 });
    }
    const buzz = () => {
      if (events.some((e) => e.type === 'dock')) haptics.success();
      else if (events.some((e) => e.type === 'push')) haptics.tap();
    };
    if (wait) window.setTimeout(buzz, wait);
    else buzz();
  }

  private updateStats(): void {
    const p = this.game?.position;
    this.moves.textContent = String(p?.moves ?? 0);
    this.pushes.textContent = String(p?.pushes ?? 0);
    const best = this.progress.best[IDS[this.levelIndex]!];
    this.bestBox.hidden = !best;
    if (best) {
      // Same order as the two boxes beside it: moves, then pushes.
      this.best.textContent = `${best.moves} · ${best.pushes}`;
      const text = `${this.t.best}: ${this.scoreText(best)}`;
      this.bestBox.setAttribute('aria-label', text);
      this.bestBox.title = text;
    }
  }

  private async onSolved(state: GameState): Promise<void> {
    const { t } = this;
    const { id, bestMoves } = LEVELS[this.levelIndex]!;
    const score = { moves: state.position.moves, pushes: state.position.pushes };
    const previous = this.progress.best[id];
    this.progress = recordSolve(this.progress, id, score);
    const best = this.progress.best[id]!;
    const isNewBest = previous !== undefined && best !== previous;
    const isLast = this.levelIndex + 1 === LEVELS.length;
    // The last level can be solved while earlier ones are still open.
    const allDone = isLast && solvedCount(this.progress, IDS) === LEVELS.length;
    const stars = starsFor(score.moves, bestMoves);
    void saveProgress(this.platform.storage, this.progress);

    const calm = reducedMotion();
    const wait = this.board?.wait ?? 0;
    this.celebration = skippablePause(
      wait + (calm ? CELEBRATION_REDUCED_MS : CELEBRATION_MS),
      wait + SKIP_AFTER_MS,
    );
    this.throwConfetti();
    await this.celebration.done;
    this.celebration = null;
    // Not earlier: the best score can make the header taller, and the board would jump in
    // the middle of its celebration.
    this.updateStats();

    const row = starRow(stars, t.stars(stars));
    row.classList.add('big');
    [...row.children].forEach((star, i) => {
      // The star's parts inherit this delay, see style.css.
      (star as HTMLElement).style.animationDelay = `${STAR_START_MS + i * STAR_GAP_MS}ms`;
    });

    const toLevels = button('btn', ICONS.back, t.levels);
    toLevels.addEventListener('click', () => this.leaveLevel());
    const again = button('btn', ICONS.restart, t.restart);
    again.addEventListener('click', () => this.openLevel(this.levelIndex));
    const buttons = h('div', { class: 'actions' }, toLevels, again);
    if (!isLast) {
      const next = h('button', { class: 'btn primary', text: t.next });
      next.type = 'button';
      next.addEventListener('click', () => this.openLevel(this.levelIndex + 1));
      buttons.prepend(next);
    }

    const panel = h(
      'div',
      { class: 'panel' },
      h('h2', { text: allDone ? t.allDone : t.solved }),
      row,
      h('p', { text: this.scoreText(score) }),
      h('p', {
        class: isNewBest ? 'highlight record' : 'muted',
        text: isNewBest ? t.newBest : `${t.best}: ${this.scoreText(best)}`,
      }),
    );
    if (stars < MAX_STARS) {
      const goal = (stars + 1) as Stars;
      panel.append(h('p', { class: 'muted', text: t.starGoal(goal, moveLimit(goal, bestMoves)) }));
    }
    panel.append(buttons);
    this.overlay.replaceChildren(panel);
    this.overlay.hidden = false;
    (buttons.querySelector<HTMLButtonElement>('.primary') ?? toLevels).focus();

    const { audio } = this.platform;
    const starTime = (i: number) => (STAR_START_MS + i * STAR_GAP_MS) / 1000;
    for (let i = 0; i < stars; i++) {
      audio.play((['star1', 'star2', 'star3'] as const)[i]!, { delay: starTime(i) });
    }
    if (isNewBest) audio.play('record', { delay: starTime(stars) });
    // Records and finishing the whole game get a second round.
    if (isNewBest || allDone) this.throwConfetti(allDone ? 2 : 1);
  }

  private throwConfetti(strength = 1): void {
    if (reducedMotion()) return;
    const { theme, style } = this.settings;
    const { goal, crate, crateDone, playerShirt, playerSkin } = THEMES[theme].board;
    const { accentSoft } = THEMES[theme].ui;
    this.confetti.burst(
      {
        // Some themes share a color between roles; each one should count once.
        colors: [...new Set([goal, crate, crateDone, playerShirt, playerSkin, accentSoft])],
        square: style === 'voxel',
      },
      strength,
    );
  }
}
