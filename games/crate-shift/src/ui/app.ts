import type { Platform } from '@web-games/core';
import { LEVELS, isSolved, newGame, reduce, type Action, type GameState } from '../logic/index.ts';
import type { Strings } from '../i18n.ts';
import {
  isUnlocked,
  loadProgress,
  recordSolve,
  saveProgress,
  solvedCount,
  type Progress,
  type Score,
} from '../progress.ts';
import { BoardView } from '../render/board-view.ts';
import { bindKeyboard, bindSwipe } from './input.ts';
import { ICONS } from './icons.ts';
import { levelThumbnail } from './thumbnail.ts';

const IDS = LEVELS.map((l) => l.id);
const THUMBNAILS = LEVELS.map((l) => levelThumbnail(l.level));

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

/** Installed apps (home screen PWA) open the games page outside the app, so hide that link there. */
function isInstalled(): boolean {
  const nav = navigator as Navigator & { standalone?: boolean };
  return window.matchMedia('(display-mode: standalone)').matches || nav.standalone === true;
}

export class App {
  private progress: Progress = { best: {} };
  private levelIndex = 0;
  private game: GameState | null = null;
  private board: BoardView | null = null;

  private readonly levelsScreen = h('section', { class: 'screen levels' });
  private readonly gameScreen = h('section', { class: 'screen game' });
  private readonly levelLabel = h('div', { class: 'level-label' });
  private readonly levelName = h('div', { class: 'level-name' });
  private readonly moves = h('span');
  private readonly pushes = h('span');
  private readonly bestChip = h('span', { class: 'best-chip' });
  private readonly boardEl = h('div', { class: 'board' });
  private readonly overlay = h('div', { class: 'overlay' });

  constructor(
    private readonly root: HTMLElement,
    private readonly platform: Platform,
    private readonly t: Strings,
  ) {}

  async start(): Promise<void> {
    this.progress = await loadProgress(this.platform.storage);
    this.buildGameScreen();
    this.root.append(this.levelsScreen, this.gameScreen);
    bindKeyboard((a) => this.dispatch(a));
    bindSwipe(this.boardEl, (dir) => this.dispatch({ type: 'move', dir }));
    // Browser and Android back button: from a level, go back to the level list.
    window.addEventListener('popstate', () => {
      if (!this.gameScreen.hidden) this.showLevels();
    });
    this.showLevels();
  }

  private scoreText(score: Score): string {
    return this.t.score(score.moves, score.pushes);
  }

  private showLevels(): void {
    this.gameScreen.hidden = true;
    this.overlay.hidden = true;
    this.game = null;
    const { t } = this;
    const solved = solvedCount(this.progress, IDS);
    const firstOpen = IDS.findIndex(
      (id, i) => !(id in this.progress.best) && isUnlocked(this.progress, IDS, i),
    );

    const grid = h('div', { class: 'level-grid' });
    LEVELS.forEach((level, i) => {
      const best = this.progress.best[level.id];
      const open = isUnlocked(this.progress, IDS, i);
      const card = h('button', { class: 'card' });
      card.type = 'button';
      const title = h('span', { class: 'card-title', text: `${i + 1}. ${level.name}` });
      if (!open) {
        card.classList.add('locked');
        card.disabled = true;
        card.append(h('span', { class: 'thumb', html: ICONS.lock }), title);
        card.setAttribute('aria-label', `${t.level(i + 1)}: ${level.name}, ${t.locked}`);
      } else {
        card.append(h('span', { class: 'thumb', html: THUMBNAILS[i]! }), title);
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
        if (i === firstOpen) card.classList.add('current');
        card.setAttribute(
          'aria-label',
          `${t.level(i + 1)}: ${level.name}${best ? `, ${t.best}: ${this.scoreText(best)}` : ''}`,
        );
        card.addEventListener('click', () => this.openLevel(i));
      }
      grid.append(card);
    });

    const titleBlock = h('div');
    if (!isInstalled()) {
      const home = h('a', { class: 'home-link', html: ICONS.back });
      home.href = '../';
      home.append(h('span', { text: t.games }));
      titleBlock.append(home);
    }
    titleBlock.append(h('h1', { text: 'Crate Shift' }));

    const fill = h('div', { class: 'progress-fill' });
    fill.style.width = `${(solved / IDS.length) * 100}%`;
    const progress = h(
      'div',
      { class: 'progress' },
      h('span', { text: `${solved} / ${IDS.length}` }),
      h('div', { class: 'progress-bar' }, fill),
    );
    progress.setAttribute('aria-label', t.solvedCount(solved, IDS.length));
    progress.setAttribute('role', 'img');

    this.levelsScreen.replaceChildren(
      h('header', { class: 'levels-head' }, titleBlock, progress),
      grid,
    );
    this.levelsScreen.hidden = false;
  }

  private buildGameScreen(): void {
    const { t } = this;
    const back = button('back-btn', ICONS.back, t.levels);
    back.addEventListener('click', () => this.leaveLevel());

    const undo = button('btn', ICONS.undo, t.undo);
    undo.addEventListener('click', () => this.dispatch({ type: 'undo' }));
    const restart = button('btn', ICONS.restart, t.restart);
    restart.addEventListener('click', () => this.dispatch({ type: 'restart' }));

    const touch = window.matchMedia('(pointer: coarse)').matches;
    this.boardEl.setAttribute('role', 'img');

    this.gameScreen.replaceChildren(
      h(
        'header',
        { class: 'game-head' },
        h('div', { class: 'side' }, back),
        h('div', { class: 'title' }, this.levelLabel, this.levelName),
        h('div', { class: 'side' }),
      ),
      h('div', { class: 'stats' }, this.moves, this.pushes, this.bestChip),
      this.boardEl,
      h('p', { class: 'hint', text: touch ? t.hintTouch : t.hintKeys }),
      h('div', { class: 'actions' }, undo, restart),
      this.overlay,
    );
    this.overlay.hidden = true;
    this.gameScreen.hidden = true;
  }

  /** Goes back to the list, through history when we added an entry for the level. */
  private leaveLevel(): void {
    if ((history.state as { screen?: string } | null)?.screen === 'game') history.back();
    else this.showLevels();
  }

  private openLevel(index: number): void {
    const info = LEVELS[index];
    if (!info) return;
    if (this.gameScreen.hidden) history.pushState({ screen: 'game' }, '');
    this.levelIndex = index;
    this.game = newGame(info.level);
    this.levelLabel.textContent = this.t.level(index + 1);
    this.levelName.textContent = info.name;
    this.boardEl.setAttribute('aria-label', `${this.t.level(index + 1)}: ${info.name}`);
    this.overlay.hidden = true;
    this.levelsScreen.hidden = true;
    this.gameScreen.hidden = false;
    // The board needs its final size before Phaser starts, so create it after showing.
    this.board ??= new BoardView(this.boardEl);
    this.board.show(this.game);
    this.updateStats();
  }

  private dispatch(action: Action): void {
    const before = this.game;
    if (!before || !this.overlay.hidden) return;
    const after = reduce(before, action);
    if (after === before) return;
    this.game = after;
    this.board?.sync(after);
    this.updateStats();
    if (after.position.pushes > before.position.pushes && action.type === 'move') {
      this.platform.haptics.tap();
    }
    if (isSolved(after.level, after.position) && !isSolved(before.level, before.position)) {
      void this.onSolved(after);
    }
  }

  private updateStats(): void {
    const p = this.game?.position;
    this.moves.textContent = `${this.t.moves} ${p?.moves ?? 0}`;
    this.pushes.textContent = `${this.t.pushes} ${p?.pushes ?? 0}`;
    const best = this.progress.best[IDS[this.levelIndex]!];
    this.bestChip.hidden = !best;
    if (best) {
      this.bestChip.innerHTML = ICONS.trophy;
      this.bestChip.append(h('span', { text: `${this.t.best}: ${this.scoreText(best)}` }));
    }
  }

  private async onSolved(state: GameState): Promise<void> {
    const id = IDS[this.levelIndex]!;
    const score = { moves: state.position.moves, pushes: state.position.pushes };
    const previous = this.progress.best[id];
    this.progress = recordSolve(this.progress, id, score);
    await saveProgress(this.platform.storage, this.progress);
    this.updateStats();
    const best = this.progress.best[id]!;
    const isNewBest = previous !== undefined && best !== previous;
    const { t } = this;
    const hasNext = this.levelIndex + 1 < LEVELS.length;

    const toLevels = button('btn', ICONS.back, t.levels);
    toLevels.addEventListener('click', () => this.leaveLevel());
    const buttons = h('div', { class: 'actions' }, toLevels);
    if (hasNext) {
      const next = h('button', { class: 'btn primary', text: t.next });
      next.type = 'button';
      next.addEventListener('click', () => this.openLevel(this.levelIndex + 1));
      buttons.append(next);
    }

    this.overlay.replaceChildren(
      h(
        'div',
        { class: 'panel' },
        h('h2', { text: hasNext ? t.solved : t.allDone }),
        h('p', { text: this.scoreText(score) }),
        h('p', {
          class: isNewBest ? 'highlight' : 'muted',
          text: isNewBest ? t.newBest : `${t.best}: ${this.scoreText(best)}`,
        }),
        buttons,
      ),
    );
    // Let the last move finish animating before the panel covers the board.
    window.setTimeout(() => {
      if (this.game === state) {
        this.overlay.hidden = false;
        (buttons.querySelector<HTMLButtonElement>('.primary') ?? toLevels).focus();
      }
    }, 250);
  }
}
