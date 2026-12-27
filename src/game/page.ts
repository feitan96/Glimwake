// The frame every full-screen page is drawn in.
import { UI } from '../data/palette';
import { H, ui, W, type Box } from './ui';

export function page(title: string, help = 'Z: Select   X: Back'): Box {
  const b = ui.box(150);
  ui.rect(b, 0, 0, W, H, UI.bg);
  ui.rect(b, 0, 0, W, 22, UI.panel);
  ui.rect(b, 0, 22, W, 1, UI.accent);
  ui.text(b, 12, 7, title, UI.accent);
  ui.text(b, 12, H - 12, help, UI.textDim);
  return b;
}

/** A child container that can be cleared and redrawn. */
export function live(b: Box): Box {
  const c = ui.box();
  b.add(c);
  return c;
}
