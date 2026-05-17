import { writeFile } from "node:fs/promises";
import { createPng } from "./png.mjs";

const sizes = [16, 32, 48, 128];

for (const size of sizes) {
  await writeFile(`icons/icon-${size}.png`, createIcon(size));
}

function createIcon(size) {
  const center = (size - 1) / 2;
  const outerRadius = size * 0.42;
  const radius = size * 0.31;
  const innerRadius = size * 0.235;
  const bg = [32, 79, 143, 255];
  const face = [246, 247, 249, 255];
  const accent = [242, 201, 76, 255];
  const transparent = [0, 0, 0, 0];

  return createPng(size, size, (image) => {
    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        const dx = x - center;
        const dy = y - center;
        const distance = Math.sqrt(dx * dx + dy * dy);
        let color = distance <= outerRadius ? bg : transparent;

        if (distance <= radius) {
          color = face;
        }

        if (distance <= innerRadius && Math.abs(dx) < size * 0.035 && dy < size * 0.17) {
          color = bg;
        }

        if (distance <= innerRadius && y > center - size * 0.03 && Math.abs(dy - dx * 0.5) < size * 0.04 && dx > -1) {
          color = bg;
        }

        if (distance <= outerRadius && x < size * 0.42 && y < size * 0.42 && x > size * 0.18 && y > size * 0.18) {
          color = accent;
        }

        image.setPixel(x, y, color);
      }
    }
  });
}
