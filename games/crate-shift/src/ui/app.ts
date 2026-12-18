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
} from '../progress.ts';
import { BoardView } from '../render/board-view.ts';
import { bindKeyboard, bindSwipe } from './input.ts';
import { ICONS } from './icons.ts';

const IDS = LEVELS.map((l) => l.id);

function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: { class?: string; text?: string; html?: string; label?: string } = {},
  ...children: HTMLElement[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (props.class) el.className = props.class;
  if (props.text !== undefined) el.textContent = props.text;
  // Only ever used with the static icons from icons.ts.
  if (props.html !== undefined) el.innerHTML = props.html;
  if (props.label) el.setAttribute('aria-label', props.label);
  el.append(...children);
  return el;
}

function iconButton(icon: string, text: string, cls = 'btn'): HTMLButtonElement {
  const b = h('button', { class: cls, html: icon });
  b.type = 'button';
  b.append(h('span', { text }));
  return b;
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
    this.showLevels();
  }

  private showLevels(): void {
    this.gameScreen.hidden = true;
    this.overlay.hidden = true;
    this.game = null;
    const { t } = this;
    const firstOpen = IDS.findIndex(
      (id, i) => !(id in this.progress.best) && isUnlocked(this.progress, IDS, i),
    );

    const grid = h('div', { class: 'level-grid' });
    LEVELS.forEach((level, i) => {
      const solved = level.id in this.progress.best;
      const open = isUnlocked(this.progress, IDS, i);
      const tile = h('button', { class: 'tile' });
      tile.type = 'button';
      if (!open) {
        tile.classList.add('locked');
        tile.innerHTML = ICONS.lock;
        tile.setAttribute('aria-label', `${t.level(i + 1)}, ${t.locked}`);
        tile.disabled = true;
      } else {
        tile.append(h('span', { text: String(i + 1) }));
        if (solved) {
          tile.classList.add('solved');
          tile.append(h('span', { class: 'mark', html: ICONS.check }));
        }
        if (i === firstOpen) tile.classList.add('current');
        tile.setAttribute(
          'aria-label',
          `${t.level(i + 1)}: ${level.name}${solved ? `, ${t.solvedMark}` : ''}`,
        );
        tile.addEventListener('click', () => this.openLevel(i));
      }
      grid.append(tile);
    });

    this.levelsScreen.replaceChildren(
      h(
        'header',
        { class: 'levels-head' },
        h('h1', { text: 'Crate Shift' }),
        h('p', { text: t.solvedCount(solvedCount(this.progress, IDS), IDS.length) }),
      ),
      grid,
    );
    this.levelsScreen.hidden = false;
  }

  private buildGameScreen(): void {
    const { t } = this;
    const back = h('button', { class: 'icon-btn', html: ICONS.back, label: t.back });
    back.type = 'button';
    back.addEventListener('click', () => this.showLevels());

    const undo = iconButton(ICONS.undo, t.undo);
    undo.addEventListener('click', () => this.dispatch({ type: 'undo' }));
    const restart = iconButton(ICONS.restart, t.restart);
    restart.addEventListener('click', () => this.dispatch({ type: 'restart' }));

    const touch = window.matchMedia('(pointer: coarse)').matches;
    this.boardEl.setAttribute('role', 'img');

    this.gameScreen.replaceChildren(
      h(
        'header',
        { class: 'game-head' },
        back,
        h('div', { class: 'title' }, this.levelLabel, this.levelName),
        h('div', { class: 'spacer' }),
      ),
      h('div', { class: 'stats' }, this.moves, this.pushes),
      this.boardEl,
      h('p', { class: 'hint', text: touch ? t.hintTouch : t.hintKeys }),
      h('div', { class: 'actions' }, undo, restart),
      this.overlay,
    );
    this.overlay.hidden = true;
    this.gameScreen.hidden = true;
  }

  private openLevel(index: number): void {
    const info = LEVELS[index];
    if (!info) return;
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
  }

  private async onSolved(state: GameState): Promise<void> {
    const id = IDS[this.levelIndex]!;
    const score = { moves: state.position.moves, pushes: state.position.pushes };
    this.progress = recordSolve(this.progress, id, score);
    await saveProgress(this.platform.storage, this.progress);
    const best = this.progress.best[id]!;
    const { t } = this;
    const hasNext = this.levelIndex + 1 < LEVELS.length;

    const toLevels = iconButton(ICONS.back, t.levels);
    toLevels.addEventListener('click', () => this.showLevels());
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
        h('p', { text: `${t.moves} ${score.moves} · ${t.pushes} ${score.pushes}` }),
        h('p', {
          class: 'muted',
          text: `${t.best}: ${t.moves} ${best.moves} · ${t.pushes} ${best.pushes}`,
        }),
        buttons,
      ),
    );
    // Let the last move finish animating before the panel covers the board.
    window.setTimeout(() => {
      if (this.game === state) {
        this.overlay.hidden = false;
        buttons.querySelector<HTMLButtonElement>('.primary, .btn')?.focus();
      }
    }, 250);
  }
}
