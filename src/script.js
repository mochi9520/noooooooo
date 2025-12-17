import { Game } from './game.js';
import { loadAssets } from './assets.js';

window.onload = async () => {
  const assets = await loadAssets();
  const canvas = document.getElementById('game-canvas');
  const game = new Game(canvas, assets);
  game.start();
};
export class Game {
  constructor(canvas, assets) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.assets = assets;
    this.notes = [];
    this.score = 0;
    this.combo = 0;
    this.coins = 0;
    this.keyMap = { 'd': 0, 'f': 1, 'j': 2, 'k': 3 };
    this.noteColumns = [200, 300, 500, 600]; // D F J K
    this.running = false;
  }

  start() {
    this.running = true;
    this.lastTime = performance.now();
    window.addEventListener('keydown', (e) => this.handleKey(e.key));
    requestAnimationFrame((t) => this.loop(t));
  }

  handleKey(key) {
    key = key.toLowerCase();
    if (!(key in this.keyMap)) return;
    const col = this.keyMap[key];
    let hit = false;

    // 簡單判定：檢查最接近判定線的音符
    for (let note of this.notes) {
      if (!note.hit && note.column === col && Math.abs(note.y - 500) < 30) {
        note.hit = true;
        hit = true;
        this.score += 100;
        this.combo++;
        break;
      }
    }
    if (!hit) this.combo = 0;
    document.getElementById('score').innerText = `Score: ${this.score}`;
    document.getElementById('combo').innerText = `Combo: ${this.combo}`;
  }

  loop(time) {
    if (!this.running) return;
    const delta = time - this.lastTime;
    this.lastTime = time;
    this.update(delta);
    this.render();
    requestAnimationFrame((t) => this.loop(t));
  }

  update(delta) {
    // 更新音符位置
    for (let note of this.notes) note.y += delta * 0.3;
    // 移除已經落下的音符
    this.notes = this.notes.filter(note => note.y < 600);
    // 隨機生成音符
    if (Math.random() < 0.02) this.spawnNote();
  }

  spawnNote() {
    const col = Math.floor(Math.random() * 4);
    this.notes.push({ column: col, y: 0, hit: false });
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // 畫判定線
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 500, this.canvas.width, 5);

    // 畫音符
    for (let note of this.notes) {
      ctx.fillStyle = note.hit ? '#888' : '#ff0';
      ctx.fillRect(this.noteColumns[note.column] - 20, note.y, 40, 20);
    }
  }
}
