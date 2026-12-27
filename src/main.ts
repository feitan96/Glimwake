import Phaser from 'phaser';
import { UI } from './data/palette';
import { audio } from './game/audio';
import { input } from './game/input';
import { BattleScene } from './game/scenes/Battle';
import { Boot } from './game/scenes/Boot';
import { Title } from './game/scenes/Title';
import { VigilScene } from './game/scenes/Vigil';
import { World } from './game/scenes/World';
import { session } from './game/session';
import { loadSettings, settings } from './game/settings';
import { H, ui, UiScene, W } from './game/ui';

loadSettings();
input.init();
input.onFirst = () => audio.unlock();
window.addEventListener('pointerdown', () => audio.unlock());

const game = new Phaser.Game({
  type: Phaser.WEBGL,
  parent: 'game',
  width: W,
  height: H,
  pixelArt: true,
  roundPixels: true,
  backgroundColor: UI.bg,
  scale: { mode: Phaser.Scale.NONE },
  fps: { target: 60 },
  input: { keyboard: false, mouse: false, touch: false, gamepad: false },
  audio: { noAudio: true },
  // Later scenes draw on top; the UI scene must stay last.
  scene: [Boot, Title, World, BattleScene, VigilScene, UiScene],
});

/** Largest whole-number zoom in physical pixels, so every pixel is square and crisp. */
function resize(): void {
  const dpr = window.devicePixelRatio || 1;
  const n = Math.max(1, Math.floor(Math.min((innerWidth * dpr) / W, (innerHeight * dpr) / H)));
  game.canvas.style.width = `${(W * n) / dpr}px`;
  game.canvas.style.height = `${(H * n) / dpr}px`;
}
game.events.once('ready', resize);
window.addEventListener('resize', resize);

// Play time covers everything after the title: walking, talking, menus and battles.
game.events.on('step', (_t: number, ms: number) => {
  if (session.state && (game.scene.isActive('World') || game.scene.isActive('Battle'))) session.state.playTime += Math.min(0.25, ms / 1000);
});

if (import.meta.env.DEV) {
  Object.assign(window, { glimwake: { game, session, settings, input, audio, ui: () => ui } });
}
