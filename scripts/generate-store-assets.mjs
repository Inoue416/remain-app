import { writeFile } from "node:fs/promises";
import { createPng } from "./png.mjs";

const blue = [32, 79, 143, 255];
const dark = [23, 25, 31, 255];
const slate = [68, 78, 94, 255];
const border = [217, 221, 229, 255];
const bg = [238, 242, 247, 255];
const white = [255, 255, 255, 255];
const pale = [237, 244, 255, 255];
const accent = [242, 201, 76, 255];

const screenshot = createPng(1280, 800, (image) => {
  image.fillRect(0, 0, 1280, 800, bg);
  image.fillRect(72, 60, 1136, 680, white);
  image.strokeRect(72, 60, 1136, 680, border, 3);
  image.fillRect(72, 60, 1136, 68, [245, 247, 250, 255]);
  image.fillCircle(106, 94, 8, [234, 87, 75, 255]);
  image.fillCircle(132, 94, 8, [245, 190, 64, 255]);
  image.fillCircle(158, 94, 8, [79, 192, 141, 255]);
  image.fillRect(216, 82, 670, 26, white);
  image.strokeRect(216, 82, 670, 26, border, 1);
  image.drawText("CHROME://NEW-TAB", 230, 90, 2, slate);
  image.fillCircle(1134, 94, 21, blue);
  image.fillCircle(1134, 94, 13, white);
  image.fillRect(1132, 80, 4, 16, blue);
  image.fillRect(1134, 92, 12, 4, blue);

  image.drawText("REMAIN", 160, 205, 11, blue);
  image.drawText("FOLLOW-UP TASKS STAY LOCAL", 164, 316, 4, slate);
  image.drawText("SAVE NOTES, LINKS, PRIORITY, AND STATUS.", 164, 356, 4, slate);
  image.drawText("LOCAL CHROME REMINDERS BRING WORK BACK.", 164, 396, 4, slate);

  image.fillRect(760, 128, 420, 590, white);
  image.strokeRect(760, 128, 420, 590, border, 3);
  image.fillRect(792, 172, 356, 2, border);
  image.drawText("REMAIN", 792, 195, 7, dark);
  image.drawText("3 ACTIVE TASKS", 794, 259, 3, slate);

  drawField(image, 792, 305, "TITLE", "SUBMIT RELEASE NOTES");
  drawField(image, 792, 393, "LINKS", "GITHUB ISSUE + SLACK THREAD");
  image.fillRect(792, 481, 356, 46, blue);
  image.drawText("ADD TASK", 902, 495, 3, white);

  drawReminder(image, 792, 557, "SUBMIT RELEASE NOTES", "HIGH 1D 14H LEFT");
  drawReminder(image, 792, 631, "TEAM DEMO FOLLOW-UP", "MEDIUM 3D 20H LEFT");
});

await writeFile("assets/store-screenshot-1280x800.png", screenshot);

const promo = createPng(440, 280, (image) => {
  image.fillRect(0, 0, 440, 280, blue);
  image.fillCircle(132, 140, 76, white);
  image.fillRect(126, 70, 12, 78, blue);
  image.fillRect(132, 134, 58, 12, blue);
  image.fillRect(80, 80, 72, 16, accent);
  image.fillRect(244, 78, 118, 20, white);
  image.fillRect(244, 126, 88, 20, white);
  image.fillRect(244, 174, 136, 20, white);
  image.fillCircle(220, 88, 9, accent);
  image.fillCircle(220, 136, 9, accent);
  image.fillCircle(220, 184, 9, accent);
  image.fillRect(0, 244, 440, 36, accent);
});

await writeFile("assets/store-promo-440x280.png", promo);

function drawField(image, x, y, label, value) {
  image.drawText(label, x, y, 2, slate);
  image.fillRect(x, y + 24, 356, 44, white);
  image.strokeRect(x, y + 24, 356, 44, border, 2);
  image.drawText(value, x + 14, y + 38, 2, dark);
}

function drawReminder(image, x, y, title, remaining) {
  image.fillRect(x, y, 356, 58, white);
  image.strokeRect(x, y, 356, 58, border, 2);
  image.drawText(title, x + 12, y + 12, 2, dark);
  image.drawText(remaining, x + 12, y + 36, 2, slate);
  image.fillRect(x + 276, y + 17, 58, 24, pale);
  image.drawText("OPEN", x + 286, y + 24, 1, blue);
  image.fillRect(x + 340, y, 16, 58, accent);
}
