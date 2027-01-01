import Phaser from 'phaser';
import { RAMPS, UI, hex } from '../../data/palette';
import type { Difficulty } from '../../engine/battle';
import { newGameState } from '../../engine/state';
import { audio } from '../audio';
import { input } from '../input';
import { DIFF_TEXT, newGameSlot, optionsScreen, remindBackup, saveFiles } from '../screens';
import { areaName, session } from '../session';
import { ui, W, H, type Box } from '../ui';

export class Title extends Phaser.Scene {
  constructor() {
    super('Title');
  }

  create(): void {
    input.base = null;
    // Once a journey has reached its end, the lighthouse is lit here too.
    const lit = [1, 2, 3].some((s) => session.saves.info(s).finished);
    this.add.image(0, 0, lit ? 'bg/title_lit' : 'bg/title').setOrigin(0);
    // Drifting motes of light over the sea.
    for (let i = 0; i < 16; i++) {
      const p = this.add.image(Math.random() * W, 120 + Math.random() * 150, 'ui/particles', i % 4 ? 0 : 4).setTint(hex(i % 2 ? UI.accent : RAMPS.gold[1])).setAlpha(0);
      this.tweens.add({ targets: p, y: p.y - 70, alpha: { from: 0, to: 0.8 }, duration: 2600 + Math.random() * 2600, delay: i * 240, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
    void this.main();
  }

  private async main(): Promise<void> {
    const logo = ui.box(40);
    this.events.once('shutdown', () => logo.destroy());
    const t = ui.text(logo, 0, 40, 'GLIMWAKE', UI.accent).setScale(4);
    t.x = Math.round(240 - t.width / 2);
    const sh = ui.text(logo, t.x + 3, 43, 'GLIMWAKE', RAMPS.purple[0]).setScale(4);
    logo.sendToBack(sh);
    ui.text(logo, 240, 82, 'Every place remembers.', UI.text, 0.5);
    audio.music('title');
    await ui.fade(0, 400);
    const press = ui.text(logo, 240, 210, 'Press Z or Enter', UI.text, 0.5);
    ui.tweens.add({ targets: press, alpha: 0.25, duration: 700, yoyo: true, repeat: -1 });
    await ui.key(['ok']);
    audio.sfx('confirm');
    press.destroy();
    let cur = 0;
    for (;;) {
      const infos = [1, 2, 3].map((s) => session.saves.info(s, areaName)).filter((i) => !i.empty && !i.corrupt);
      const last = infos.sort((a, b) => (b.savedAt ?? 0) - (a.savedAt ?? 0))[0];
      const items = [
        ...(last ? [{ label: 'Continue', right: last.name, id: 'continue' }] : []),
        { label: 'New journey', id: 'new' }, { label: 'Save files', id: 'files' }, { label: 'Options', id: 'options' },
      ];
      cur = await ui.menu({ x: 165, y: 164, w: 150, rowH: 16, items, cursor: cur, cancel: false });
      const id = items[cur].id;
      let slot = 0;
      if (id === 'continue') slot = last.slot;
      else if (id === 'files') slot = await saveFiles();
      else if (id === 'options') await optionsScreen(false);
      else if (id === 'new' && (await this.newGame())) return this.go();
      if (!slot) continue;
      try {
        session.state = session.saves.load(slot)!;
        session.slot = slot;
      } catch {
        await ui.say('This save could not be read.');
        continue;
      }
      await remindBackup();
      return this.go();
    }
  }

  private async go(): Promise<void> {
    await ui.fade(1, 400);
    this.scene.launch('World');
    this.scene.stop();
  }

  private async newGame(): Promise<boolean> {
    const slot = await newGameSlot();
    if (!slot) return false;
    const b = ui.box(150);
    ui.rect(b, 0, 0, W, H, UI.bg);
    const look = await this.pickLook(b);
    if (look < 0) {
      b.destroy();
      return false;
    }
    const name = await ui.textField('What is your name?', '', 10, true);
    if (!name) {
      b.destroy();
      return false;
    }
    b.removeAll(true);
    ui.rect(b, 0, 0, W, H, UI.bg);
    const diffs: Difficulty[] = ['story', 'normal', 'hard'];
    const help = ui.box(210);
    const d = await ui.menu({
      x: 165, y: 90, w: 150, rowH: 16, title: 'Difficulty', cursor: 1, items: [{ label: 'Story' }, { label: 'Normal' }, { label: 'Hard' }],
      onMove: (i) => {
        help.removeAll(true);
        ui.text(help, 240, 186, DIFF_TEXT[diffs[i]], UI.text, 0.5);
        ui.text(help, 240, 200, 'You can change this at any time in Options.', UI.textDim, 0.5);
      },
    });
    help.destroy();
    if (d < 0) {
      b.destroy();
      return false;
    }
    b.removeAll(true);
    ui.rect(b, 0, 0, W, H, UI.bg);
    session.state = newGameState(name, look, diffs[d]);
    session.slot = slot;
    await ui.say([
      'The lighthouse of the Sundrel Isles has been dark for a hundred years.',
      "Its last glow scattered into Glims: small creatures, each one a place's memory come to life.",
      `And every Lamplighter who ever set out to relight it began on a morning just like this one, ${name}.`,
    ]);
    await ui.fade(1, 300);
    b.destroy();
    return true;
  }

  private async pickLook(b: Box): Promise<number> {
    let cur = 0;
    const d = ui.box();
    b.add(d);
    ui.text(b, 240, 60, 'Who are you?', UI.accent, 0.5);
    ui.text(b, 240, 220, 'Left / Right: Look   Z: Choose   X: Back', UI.textDim, 0.5);
    const draw = () => {
      d.removeAll(true);
      for (let i = 0; i < 4; i++) {
        const x = 78 + i * 84;
        ui.panel(d, x, 90, 72, 100, i === cur ? 'select' : 'dark');
        const img = ui.image(d, x + 12, 104, `chars/player${i}`, 0).setScale(3);
        if (i !== cur) img.setTint(0x8f8596);
        else ui.tweens.add({ targets: img, y: 100, duration: 160, yoyo: true });
      }
    };
    draw();
    for (;;) {
      const a = await ui.key(['left', 'right', 'ok', 'back']);
      if (a === 'ok' || a === 'back') {
        audio.sfx(a === 'ok' ? 'confirm' : 'cancel');
        return a === 'ok' ? cur : -1;
      }
      cur = (cur + (a === 'left' ? 3 : 1)) % 4;
      audio.sfx('blip');
      draw();
    }
  }
}
