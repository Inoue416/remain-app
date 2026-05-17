import { writeFile } from "node:fs/promises";
import { createPng } from "./png.mjs";

const green = [79, 138, 117, 255];
const dark = [32, 35, 31, 255];
const slate = [70, 82, 71, 255];
const muted = [105, 116, 103, 255];
const border = [221, 232, 223, 255];
const softBorder = [225, 231, 220, 255];
const bg = [245, 248, 244, 255];
const white = [255, 255, 255, 255];
const field = [251, 253, 251, 255];
const pale = [233, 243, 236, 255];
const softButton = [240, 244, 239, 255];
const accent = [216, 162, 74, 255];
const high = [214, 106, 93, 255];
const status = [231, 241, 244, 255];

const screenshot = createPng(1280, 800, (image) => {
  image.fillRect(0, 0, 1280, 800, bg);

  drawIcon(image, 146, 156, 82);
  image.drawText("REMAIN", 248, 174, 11, dark);
  image.drawText("SAVE FOLLOW-UP TASKS LOCALLY", 150, 298, 4, slate);
  image.drawText("NOTES, LINKS, PRIORITY, AND STATUS", 150, 342, 4, slate);
  image.drawText("CURRENT PAGE AND RIGHT-CLICK CAPTURE", 150, 386, 4, slate);
  image.drawText("CHROME LOCAL REMINDERS", 150, 430, 4, slate);

  drawPoint(image, 150, 500, "1", "CAPTURE CURRENT PAGE URLS");
  drawPoint(image, 150, 562, "2", "TRACK OPEN TASKS IN THE POPUP");
  drawPoint(image, 150, 624, "3", "GET LOCAL NOTIFICATIONS");

  image.fillRect(770, 84, 430, 632, bg);
  image.strokeRect(770, 84, 430, 632, border, 3);

  drawHeader(image, 786, 100);
  drawTaskList(image, 786, 176);
  drawTaskForm(image, 786, 474);
});

await writeFile("assets/store-screenshot-1280x800.png", screenshot);

const promo = createPng(440, 280, (image) => {
  image.fillRect(0, 0, 440, 280, bg);
  image.fillRect(28, 30, 384, 220, white);
  image.strokeRect(28, 30, 384, 220, border, 3);
  drawIcon(image, 64, 72, 82);
  image.drawText("REMAIN", 164, 78, 6, dark);
  image.drawText("TASKS STAY LOCAL", 164, 136, 3, slate);
  image.fillRect(164, 174, 176, 24, pale);
  image.drawText("NOTES + LINKS", 174, 181, 2, green);
  image.fillRect(164, 208, 198, 24, status);
  image.drawText("LOCAL REMINDERS", 174, 215, 2, slate);
});

await writeFile("assets/store-promo-440x280.png", promo);

function drawIcon(image, x, y, size) {
  const center = (size - 1) / 2;
  const outerRadius = size * 0.42;
  const radius = size * 0.31;
  const innerRadius = size * 0.235;
  const transparent = [0, 0, 0, 0];

  for (let py = 0; py < size; py += 1) {
    for (let px = 0; px < size; px += 1) {
      const dx = px - center;
      const dy = py - center;
      const distance = Math.sqrt(dx * dx + dy * dy);
      let color = distance <= outerRadius ? [32, 79, 143, 255] : transparent;

      if (distance <= radius) {
        color = [246, 247, 249, 255];
      }

      if (distance <= innerRadius && Math.abs(dx) < size * 0.035 && dy < size * 0.17) {
        color = [32, 79, 143, 255];
      }

      if (distance <= innerRadius && py > center - size * 0.03 && Math.abs(dy - dx * 0.5) < size * 0.04 && dx > -1) {
        color = [32, 79, 143, 255];
      }

      if (distance <= outerRadius && px < size * 0.42 && py < size * 0.42 && px > size * 0.18 && py > size * 0.18) {
        color = [242, 201, 76, 255];
      }

      if (color !== transparent) {
        image.setPixel(x + px, y + py, color);
      }
    }
  }
}

function drawPoint(image, x, y, number, text) {
  image.fillRect(x, y, 540, 42, white);
  image.strokeRect(x, y, 540, 42, border, 2);
  image.fillCircle(x + 24, y + 21, 14, green);
  image.drawText(number, x + 20, y + 14, 2, white);
  image.drawText(text, x + 54, y + 12, 3, slate);
}

function drawHeader(image, x, y) {
  image.fillRect(x, y, 398, 60, white);
  image.strokeRect(x, y, 398, 60, border, 2);
  image.drawText("REMAIN", x + 14, y + 12, 4, dark);
  image.drawText("2 OPEN TASKS", x + 14, y + 42, 2, muted);
  image.fillRect(x + 298, y + 14, 82, 32, softButton);
  image.drawText("THIS PAGE", x + 306, y + 24, 1, slate);
}

function drawTaskList(image, x, y) {
  image.fillRect(x, y, 398, 282, white);
  image.strokeRect(x, y, 398, 282, border, 2);
  image.drawText("TASK LIST", x + 14, y + 16, 3, dark);
  image.drawText("OPEN TASKS", x + 14, y + 42, 2, muted);
  image.fillRect(x + 330, y + 18, 42, 22, pale);
  image.drawText("2", x + 346, y + 24, 2, green);

  drawTask(image, x + 14, y + 70, 370, high, "REVIEW PROPOSAL", "HIGH   DOING   05-18 18:30", "SLACK NOTES + GITHUB ISSUE", "3H 20M LEFT");
  drawTask(image, x + 14, y + 184, 370, accent, "TEAM DEMO FOLLOW-UP", "MEDIUM TODO   05-19 09:00", "", "18H 10M LEFT");
}

function drawTask(image, x, y, width, stripe, title, meta, memo, remaining) {
  const height = memo ? 100 : 74;
  image.fillRect(x, y, width, height, field);
  image.strokeRect(x, y, width, height, softBorder, 2);
  image.fillRect(x, y, 5, height, stripe);
  image.drawText(title, x + 14, y + 12, 2, dark);
  image.fillRect(x + width - 82, y + 10, 64, 24, field);
  image.strokeRect(x + width - 82, y + 10, 64, 24, softBorder, 1);
  image.drawText("STATUS", x + width - 76, y + 18, 1, slate);
  image.drawText(meta, x + 14, y + 36, 1, muted);

  if (memo) {
    image.fillRect(x + 14, y + 56, width - 28, 1, softBorder);
    image.drawText(memo, x + 14, y + 66, 1, slate);
    image.drawText(remaining, x + 14, y + 84, 1, muted);
  } else {
    image.drawText(remaining, x + 14, y + 56, 1, muted);
  }
}

function drawTaskForm(image, x, y) {
  image.fillRect(x, y, 398, 226, white);
  image.strokeRect(x, y, 398, 226, border, 2);
  image.drawText("ADD TASK", x + 14, y + 14, 3, dark);
  drawField(image, x + 14, y + 48, 168, "TITLE", "CHECK REVIEW");
  drawField(image, x + 196, y + 48, 174, "LINKS", "CURRENT PAGE");
  drawField(image, x + 14, y + 112, 120, "REMIND", "05-20 10:00");
  drawField(image, x + 148, y + 112, 82, "PRIORITY", "MEDIUM");
  drawField(image, x + 244, y + 112, 86, "STATUS", "TODO");
  image.fillRect(x + 14, y + 176, 356, 34, green);
  image.drawText("ADD TASK", x + 142, y + 186, 2, white);
}

function drawField(image, x, y, width, label, value) {
  image.drawText(label, x, y, 1, slate);
  image.fillRect(x, y + 15, width, 34, field);
  image.strokeRect(x, y + 15, width, 34, softBorder, 1);
  image.drawText(value, x + 8, y + 27, 1, dark);
}
