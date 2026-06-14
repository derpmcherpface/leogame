import Phaser from "phaser";

type Paint = (graphics: Phaser.GameObjects.Graphics) => void;

function texture(scene: Phaser.Scene, key: string, width: number, height: number, paint: Paint): void {
  if (scene.textures.exists(key)) return;
  const graphics = scene.add.graphics();
  paint(graphics);
  graphics.generateTexture(key, width, height);
  graphics.destroy();
}

function rect(g: Phaser.GameObjects.Graphics, color: number, x: number, y: number, w: number, h: number): void {
  g.fillStyle(color, 1).fillRect(x, y, w, h);
}

export function createTextures(scene: Phaser.Scene): void {
  texture(scene, "dragon", 44, 34, (g) => {
    rect(g, 0x211640, 4, 10, 32, 20);
    rect(g, 0x7846b8, 6, 8, 28, 20);
    rect(g, 0x9b67d0, 16, 4, 18, 20);
    rect(g, 0xf7d58b, 27, 16, 13, 8);
    rect(g, 0xffffff, 29, 9, 4, 5);
    rect(g, 0x211640, 31, 11, 2, 3);
    rect(g, 0xf1b34b, 12, 5, 4, 5);
    rect(g, 0xf1b34b, 20, 2, 4, 5);
    rect(g, 0x5a3594, 1, 18, 8, 5);
    rect(g, 0x211640, 9, 27, 7, 5);
    rect(g, 0x211640, 26, 27, 7, 5);
  });
  texture(scene, "wing", 30, 22, (g) => {
    rect(g, 0x211640, 2, 2, 26, 18);
    rect(g, 0xb97cdf, 4, 4, 22, 14);
    rect(g, 0xf3a7ce, 8, 7, 14, 8);
  });
  texture(scene, "ground", 64, 40, (g) => {
    rect(g, 0x432a62, 0, 0, 64, 40);
    rect(g, 0x6f3f78, 0, 4, 64, 36);
    rect(g, 0xd2d36b, 0, 0, 64, 8);
    rect(g, 0x8ebf61, 0, 0, 64, 4);
    rect(g, 0x59356c, 8, 18, 8, 5);
    rect(g, 0x8e547f, 38, 26, 11, 6);
  });
  texture(scene, "platform", 64, 24, (g) => {
    rect(g, 0x432a62, 0, 4, 64, 20);
    rect(g, 0xd2d36b, 0, 0, 64, 8);
    rect(g, 0x8ebf61, 0, 0, 64, 4);
  });
  texture(scene, "apple", 20, 22, (g) => {
    rect(g, 0x5a241f, 4, 6, 14, 13);
    rect(g, 0xe54b4b, 2, 8, 16, 11);
    rect(g, 0xff7970, 5, 7, 7, 7);
    rect(g, 0x5d833f, 10, 1, 8, 5);
    rect(g, 0x5a3a2e, 9, 3, 3, 5);
  });
  texture(scene, "golden-apple", 28, 30, (g) => {
    rect(g, 0x8b4d24, 6, 8, 18, 18);
    rect(g, 0xf4b942, 3, 10, 22, 16);
    rect(g, 0xffef88, 7, 9, 10, 8);
    rect(g, 0x5d833f, 14, 1, 10, 6);
    rect(g, 0x6d3d25, 13, 4, 3, 6);
  });
  texture(scene, "pepper", 28, 30, (g) => {
    rect(g, 0x912b31, 6, 8, 15, 17);
    rect(g, 0xe84a4f, 4, 7, 15, 16);
    rect(g, 0xff755d, 6, 8, 6, 8);
    rect(g, 0x5f913f, 14, 2, 10, 6);
    rect(g, 0xd63c39, 18, 19, 7, 7);
  });
  texture(scene, "cloud-cake", 34, 28, (g) => {
    rect(g, 0xb66c88, 5, 14, 25, 11);
    rect(g, 0xf5c5d7, 3, 10, 29, 10);
    rect(g, 0xfff5dc, 7, 6, 9, 8);
    rect(g, 0xffffff, 14, 4, 13, 10);
    rect(g, 0x84d5e5, 8, 17, 4, 3);
    rect(g, 0x84d5e5, 21, 18, 4, 3);
  });
  texture(scene, "cake", 70, 72, (g) => {
    rect(g, 0x51305f, 4, 22, 62, 45);
    rect(g, 0xe7879e, 6, 24, 58, 40);
    rect(g, 0xffd5a1, 6, 35, 58, 12);
    rect(g, 0xfff0c5, 10, 18, 50, 16);
    rect(g, 0xf35a7f, 11, 46, 7, 8);
    rect(g, 0x84d5e5, 27, 48, 7, 8);
    rect(g, 0xf4b942, 46, 45, 7, 8);
    rect(g, 0xf4b942, 30, 4, 8, 17);
    rect(g, 0xff755d, 32, 1, 4, 7);
  });
  texture(scene, "bramble", 62, 74, (g) => {
    rect(g, 0x39204f, 8, 5, 8, 67);
    rect(g, 0x62306f, 20, 0, 8, 69);
    rect(g, 0x39204f, 35, 8, 8, 64);
    rect(g, 0x62306f, 49, 2, 8, 70);
    for (let y = 8; y < 68; y += 14) {
      rect(g, 0xd56aa0, 0, y, 12, 6);
      rect(g, 0xd56aa0, 28, y + 5, 12, 6);
      rect(g, 0xd56aa0, 50, y, 12, 6);
    }
  });
  texture(scene, "checkpoint", 36, 58, (g) => {
    rect(g, 0x4b2d2a, 15, 17, 7, 41);
    rect(g, 0x8d542f, 3, 4, 31, 25);
    rect(g, 0xf1b34b, 7, 8, 23, 17);
    rect(g, 0x6f3f78, 11, 12, 15, 9);
  });
  texture(scene, "spike", 44, 28, (g) => {
    rect(g, 0x39204f, 0, 23, 44, 5);
    for (let x = 0; x < 44; x += 11) {
      g.fillStyle(0xb36b9d, 1).fillTriangle(x, 24, x + 6, 2, x + 12, 24);
    }
  });
  texture(scene, "flame", 34, 18, (g) => {
    rect(g, 0xd83b32, 1, 4, 31, 11);
    rect(g, 0xff8636, 5, 2, 25, 13);
    rect(g, 0xffdc58, 11, 5, 18, 7);
  });
  texture(scene, "boss", 96, 104, (g) => {
    rect(g, 0x2a163f, 10, 22, 76, 74);
    rect(g, 0x6d347f, 14, 25, 68, 67);
    rect(g, 0x9d4e9e, 22, 15, 52, 54);
    rect(g, 0xf2d1a0, 26, 43, 47, 30);
    rect(g, 0xffffff, 29, 30, 12, 12);
    rect(g, 0xffffff, 57, 30, 12, 12);
    rect(g, 0x2a163f, 34, 34, 5, 6);
    rect(g, 0x2a163f, 59, 34, 5, 6);
    rect(g, 0xf4b942, 20, 5, 56, 13);
    rect(g, 0xf4b942, 29, 0, 10, 12);
    rect(g, 0xf4b942, 58, 0, 10, 12);
    rect(g, 0xe84a4f, 44, 3, 10, 10);
    rect(g, 0x4a265c, 1, 45, 18, 13);
    rect(g, 0x4a265c, 78, 45, 18, 13);
    rect(g, 0x2a163f, 18, 89, 22, 13);
    rect(g, 0x2a163f, 57, 89, 22, 13);
  });
  texture(scene, "sugar-shot", 22, 22, (g) => {
    rect(g, 0x5b286d, 2, 2, 18, 18);
    rect(g, 0xf26aa4, 4, 4, 14, 14);
    rect(g, 0xffd0e4, 7, 5, 6, 6);
  });
}
