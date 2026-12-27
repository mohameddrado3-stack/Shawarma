import { animations } from './animation-manager';

export type ScreenRenderer = () => string;

export class ScreenManager {
  constructor(private readonly root: HTMLElement) {}

  async show(renderer: ScreenRenderer): Promise<void> {
    const previous = this.root.firstElementChild;
    if (previous instanceof HTMLElement) await animations.exit(previous);
    this.root.innerHTML = renderer();
    const current = this.root.firstElementChild;
    if (current instanceof HTMLElement) await animations.enter(current);
  }

  renderImmediately(renderer: ScreenRenderer): void {
    this.root.innerHTML = renderer();
  }
}