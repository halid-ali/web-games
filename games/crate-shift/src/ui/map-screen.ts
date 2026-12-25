import type { Strings } from '../i18n.ts';
import { DIFFICULTY, JOURNEY, themeFor, type ThemeChoice } from '../journey.ts';
import { LEVELS, MAX_STARS } from '../logic/index.ts';
import { reducedMotion } from '../motion.ts';
import { nextLevel, solvedCount, type Progress } from '../progress.ts';
import { MapView, type NamePoint } from '../render/map/map-view.ts';
import type { StyleId } from '../styles.ts';
import { THEMES } from '../theme.ts';
import { SET_OFF_MS } from '../timing.ts';
import { badge } from './badge.ts';
import { h } from './dom.ts';
import { ICONS } from './icons.ts';
import { levelThumbnail } from './thumbnail.ts';

/** What the map needs to know about the player. */
export interface Journey {
  readonly progress: Progress;
  readonly style: StyleId;
  readonly choice: ThemeChoice;
  /** All levels are open, for testing. */
  readonly unlockAll: boolean;
  readonly isOpen: (level: number) => boolean;
  /** 0 for a level that is not solved yet. */
  readonly starsOf: (level: number) => number;
  /** The best score as text, null for a level that is not solved yet. */
  readonly bestOf: (level: number) => string | null;
}

interface Actions {
  /** The player chose another island. */
  readonly onSelect: (chapter: number) => void;
  readonly onPlay: (level: number) => void;
  readonly onBack: () => void;
  readonly onTitle: () => void;
}

/** Pixels a finger may move before a touch becomes a drag. */
const STILL = 8;
/** Room for the names below the last islands, above the panel. */
const NAMES = 40;

/** Chooses a level: all islands, and a panel with the levels of the one where he stands. */
export class MapScreen {
  readonly element = h('section', { class: 'screen map' });
  /** The chapter he stands at. */
  here = 0;
  private journey: Journey | null = null;
  private view: MapView | null = null;
  private style: StyleId | null = null;
  private wide = false;
  private timer = 0;
  private readonly scene = h('div', { class: 'map-scene' });
  private readonly names = h('div', { class: 'map-names' });
  private readonly labels: readonly HTMLButtonElement[];
  private readonly stars = h('span', { class: 'map-stars' });
  private readonly tools: HTMLElement;
  private readonly sheet = h('section', { class: 'map-sheet' });
  private readonly about = h('button', { class: 'map-about' });
  private readonly cards = h('div', { class: 'map-levels' });
  private readonly go = h('button', { class: 'go-on' });

  constructor(
    private readonly t: Strings,
    buttons: readonly HTMLElement[],
    private readonly actions: Actions,
  ) {
    const back = h('button', { class: 'icon-btn', html: ICONS.back, label: t.opening });
    back.type = 'button';
    back.title = t.opening;
    back.addEventListener('click', actions.onBack);
    const title = h('div', { class: 'map-title' }, h('h1', { text: t.map }), this.stars);
    title.addEventListener('click', actions.onTitle);
    this.tools = h('header', { class: 'opening-tools' }, back, title, ...buttons);

    this.labels = JOURNEY.map(({ id }, i) => {
      const label = h(
        'button',
        { class: 'map-name' },
        h('span', { class: 'badge', html: badge(DIFFICULTY[id]) }),
        h('b', { text: t.chapterNames[id] }),
        h('span', { class: 'map-part' }),
      );
      label.type = 'button';
      label.addEventListener('click', () => this.select(i));
      return label;
    });
    this.names.append(...this.labels);

    this.about.type = 'button';
    this.about.addEventListener('click', () => {
      this.wide = !this.wide;
      this.fillSheet();
      this.fit();
    });
    this.cards.id = 'map-levels';
    this.about.setAttribute('aria-controls', this.cards.id);
    this.go.type = 'button';
    this.go.addEventListener('click', () => this.setOff());
    this.sheet.append(this.about, this.cards, this.go);
    this.element.append(this.scene, this.names, this.tools, this.sheet);
    this.element.hidden = true;
    this.bindDrag();
    new ResizeObserver(() => this.fit()).observe(this.element);
  }

  /** Shows the map, with him at a chapter. */
  show(journey: Journey, here: number): void {
    this.element.hidden = false;
    this.here = here;
    this.update(journey);
    // The names and the panel can be used at once, the islands follow a moment later.
    window.setTimeout(() => this.openView());
  }

  /** Shows new progress or settings. */
  update(journey: Journey): void {
    this.journey = journey;
    const total = LEVELS.length * MAX_STARS;
    const stars = this.starsIn(0, LEVELS.length);
    this.stars.innerHTML = ICONS.star;
    this.stars.append(h('span', { text: `${stars} / ${total}` }));
    this.stars.setAttribute('role', 'img');
    this.stars.setAttribute('aria-label', this.t.starTotal(stars, total));
    if (this.view && this.style !== journey.style) this.view.setStyle(journey.style);
    this.style = journey.style;
    this.fillNames();
    this.fillSheet();
    this.fit();
  }

  /** Leaves the screen. Phones have little memory for two 3D scenes, so this one goes. */
  hide(): void {
    window.clearTimeout(this.timer);
    this.timer = 0;
    this.element.hidden = true;
    this.view?.dispose();
    this.view = null;
  }

  private openView(): void {
    if (this.element.hidden || this.view || !this.journey) return;
    try {
      this.view = new MapView(this.scene, this.journey.style, this.here);
    } catch {
      // Without WebGL the names stand in rows and still lead to every level.
      this.element.classList.add('flat');
      return;
    }
    this.view.onMove = (points) => this.placeNames(points);
    this.fit();
    this.view.start();
  }

  private select(i: number): void {
    if (i === this.here || this.timer) return;
    this.here = i;
    this.actions.onSelect(i);
    this.fillNames();
    this.fillSheet();
    this.cards.scrollTop = 0;
    this.fit();
    this.view?.go(i);
  }

  /** The level to go on with here, or null when all are solved. */
  private next(): number | null {
    const { progress, unlockAll } = this.journey!;
    const { levels, first } = JOURNEY[this.here]!;
    const id = nextLevel(progress, [levels], unlockAll ? () => true : undefined);
    return id === null ? null : first + levels.indexOf(id);
  }

  /** The miner cheers, then the level opens. */
  private setOff(): void {
    if (this.timer) return;
    const level = this.next() ?? JOURNEY[this.here]!.first;
    const open = () => {
      this.timer = 0;
      this.actions.onPlay(level);
    };
    if (!this.view || reducedMotion()) {
      open();
      return;
    }
    this.view.cheer();
    this.timer = window.setTimeout(open, SET_OFF_MS);
  }

  private starsIn(first: number, count: number): number {
    let sum = 0;
    for (let i = first; i < first + count; i++) sum += this.journey!.starsOf(i);
    return sum;
  }

  private difficulty(i: number): string {
    const { id } = JOURNEY[i]!;
    const step = DIFFICULTY[id];
    const word = this.t.chapterLevels[id];
    return step === null ? word : this.t.difficulty(step, word);
  }

  private fillNames(): void {
    this.labels.forEach((label, i) => {
      const { id, count, levels } = JOURNEY[i]!;
      const solved = solvedCount(this.journey!.progress, levels);
      // The numbers are in the panel. Here a thin bar is enough, and the name stays small.
      const part = label.querySelector<HTMLElement>('.map-part')!;
      part.style.backgroundSize = `${(solved / count) * 100}% 100%`;
      label.setAttribute(
        'aria-label',
        `${this.t.chapterNames[id]}, ${this.difficulty(i)}, ${this.t.solvedHere(solved, count)}`,
      );
      if (i === this.here) label.setAttribute('aria-current', 'true');
      else label.removeAttribute('aria-current');
    });
  }

  private fillSheet(): void {
    const { t, here } = this;
    const { id, first, count, levels } = JOURNEY[here]!;
    const solved = solvedCount(this.journey!.progress, levels);
    this.about.replaceChildren(
      h('span', { class: 'badge', html: badge(DIFFICULTY[id]) }),
      h('b', { text: t.chapterNames[id] }),
      h('small', { text: this.difficulty(here) }),
      h('span', { text: `${t.solvedHere(solved, count)} · ★ ${this.starsIn(first, count)}` }),
      h('em', { text: this.wide ? t.hideLevels : t.showLevels }),
    );
    this.about.setAttribute('aria-expanded', String(this.wide));
    this.sheet.classList.toggle('open', this.wide);
    const next = this.next();
    if (this.wide) {
      const { scrollTop } = this.cards;
      this.cards.replaceChildren(
        ...Array.from({ length: count }, (_, k) => this.card(first + k, next)),
      );
      const now = this.cards.querySelector<HTMLElement>('.current');
      this.cards.scrollTop = scrollTop || (now ? now.offsetTop - this.cards.offsetTop - 60 : 0);
    } else this.cards.replaceChildren();

    const level = next ?? first;
    this.go.replaceChildren(
      h('b', { text: next === null ? t.playAgain : solved ? t.goOn : t.begin }),
      h('span', { text: `${t.level(level + 1)} · ${LEVELS[level]!.name}` }),
    );
  }

  private card(level: number, next: number | null): HTMLButtonElement {
    const { t } = this;
    const { isOpen, starsOf, bestOf, choice, style } = this.journey!;
    const { name, level: map } = LEVELS[level]!;
    const card = h('button', { class: 'card' });
    card.type = 'button';
    const title = h('span', { class: 'card-title', text: name });
    const number = h('span', { class: 'card-number', text: String(level + 1) });
    const label = `${t.level(level + 1)}: ${name}`;
    if (!isOpen(level)) {
      card.classList.add('locked');
      card.disabled = true;
      card.append(h('span', { class: 'thumb', html: ICONS.lock }), title, number);
      card.setAttribute('aria-label', `${label}, ${t.locked}`);
      return card;
    }
    const { board } = THEMES[themeFor(choice, this.here)];
    const stars = starsOf(level);
    const row = h('span', { class: 'stars' });
    number.append(row);
    for (let i = 0; i < MAX_STARS; i++) {
      row.append(h('span', { class: i < stars ? 'star on' : 'star', html: ICONS.star }));
    }
    card.append(
      h('span', { class: 'thumb', html: levelThumbnail(map, board, style) }),
      title,
      number,
    );
    const best = bestOf(level);
    const score = best === null ? '' : `${t.best}: ${best}`;
    if (score) card.title = score;
    card.setAttribute('aria-label', score ? `${label}, ${t.stars(stars)}, ${score}` : label);
    if (level === next) card.classList.add('current');
    card.addEventListener('click', () => this.actions.onPlay(level));
    return card;
  }

  /** The islands fill what the buttons and the panel leave free. */
  private fit(): void {
    if (this.element.hidden || !this.view) return;
    const top = this.tools.getBoundingClientRect().bottom;
    const panel = this.sheet.getBoundingClientRect();
    // On a phone that lies on its side the panel stands beside the map.
    const beside = panel.left > window.innerWidth * 0.4;
    this.view.fit({
      top,
      bottom: beside ? NAMES : window.innerHeight - panel.top + NAMES,
      right: beside ? window.innerWidth - panel.left : 0,
    });
  }

  private placeNames(points: readonly NamePoint[]): void {
    const { innerWidth: width, innerHeight: height } = window;
    const below = width < 340 || height < 520 ? 1 : width < 420 ? 4 : 6;
    points.forEach(({ x, y, begins }, i) => {
      const label = this.labels[i]!;
      const wide = label.offsetWidth;
      // Never over the edge of a narrow screen.
      const left = Math.min(Math.max(begins ? x : x - wide / 2, 4), width - wide - 4);
      label.style.transform = `translate(${left}px, ${y + (begins ? 1 : below)}px)`;
    });
  }

  /** The map follows the finger. A short touch chooses an island. */
  private bindDrag(): void {
    let hold: { x: number; y: number; moved: boolean } | null = null;
    const { scene } = this;
    scene.addEventListener('pointerdown', (e) => {
      hold = { x: e.clientX, y: e.clientY, moved: false };
      scene.setPointerCapture(e.pointerId);
    });
    scene.addEventListener('pointermove', (e) => {
      if (!hold || (!hold.moved && Math.abs(e.clientY - hold.y) < STILL)) return;
      this.view?.drag(e.clientY - hold.y);
      hold = { x: e.clientX, y: e.clientY, moved: true };
    });
    scene.addEventListener('pointerup', (e) => {
      const island = hold && !hold.moved ? this.view?.pick(e.clientX, e.clientY) : null;
      hold = null;
      if (island !== null && island !== undefined) this.select(island);
    });
    scene.addEventListener('pointercancel', () => (hold = null));
    scene.addEventListener('wheel', (e) => this.view?.drag(-e.deltaY), { passive: true });
  }
}
