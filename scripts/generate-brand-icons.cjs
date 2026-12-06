/**
 * Generates the Bazar Dor app icon set from simple vector-like shapes.
 *
 * Run: node scripts/generate-brand-icons.cjs
 *
 * The source is code, not a binary, so the brand mark can be regenerated at any
 * time. No external image service or credential is involved.
 */
const path = require('path');
const Jimp = require('jimp-compact');

const ASSETS = path.join(__dirname, '..', 'assets', 'images');
const DESIGN = 1024;
const SUPERSAMPLE = 2;
const SIZE = DESIGN * SUPERSAMPLE;

const GREEN_TOP = 0x16a34aff;
const GREEN_BOTTOM = 0x15803dff;
const WHITE = 0xffffffff;
const BRAND_GREEN = 0x15803dff;
const BLACK = 0x000000ff;
const TRANSPARENT = 0x00000000;

function canvas(value, scale = 1) {
  return (DESIGN / 2 + (value - DESIGN / 2) * scale) * SUPERSAMPLE;
}

function size(value, scale = 1) {
  return value * scale * SUPERSAMPLE;
}

function fillRoundedRect(image, { x, y, width, height, radius, color, scale = 1 }) {
  const left = Math.floor(canvas(x, scale));
  const top = Math.floor(canvas(y, scale));
  const right = Math.ceil(canvas(x + width, scale));
  const bottom = Math.ceil(canvas(y + height, scale));
  const r = size(radius, scale);

  for (let py = top; py < bottom; py += 1) {
    for (let px = left; px < right; px += 1) {
      const cx = Math.max(left + r, Math.min(px + 0.5, right - r));
      const cy = Math.max(top + r, Math.min(py + 0.5, bottom - r));
      const dx = px + 0.5 - cx;
      const dy = py + 0.5 - cy;

      if (dx * dx + dy * dy <= r * r) {
        image.setPixelColor(color, px, py);
      }
    }
  }
}

function fillEllipse(image, { cx, cy, rx, ry, angle = 0, color, scale = 1 }) {
  const centerX = canvas(cx, scale);
  const centerY = canvas(cy, scale);
  const radiusX = size(rx, scale);
  const radiusY = size(ry, scale);
  const cos = Math.cos(-angle);
  const sin = Math.sin(-angle);
  const maxRadius = Math.max(radiusX, radiusY);
  const left = Math.floor(centerX - maxRadius);
  const right = Math.ceil(centerX + maxRadius);
  const top = Math.floor(centerY - maxRadius);
  const bottom = Math.ceil(centerY + maxRadius);

  for (let py = top; py < bottom; py += 1) {
    for (let px = left; px < right; px += 1) {
      const dx = px + 0.5 - centerX;
      const dy = py + 0.5 - centerY;
      const localX = dx * cos - dy * sin;
      const localY = dx * sin + dy * cos;

      if (
        (localX * localX) / (radiusX * radiusX) +
          (localY * localY) / (radiusY * radiusY) <=
        1
      ) {
        image.setPixelColor(color, px, py);
      }
    }
  }
}

function fillEllipseRing(image, {
  cx,
  cy,
  rx,
  ry,
  thickness = 0.18,
  startAngle = Math.PI,
  endAngle = Math.PI * 2,
  color,
  scale = 1,
}) {
  const centerX = canvas(cx, scale);
  const centerY = canvas(cy, scale);
  const radiusX = size(rx, scale);
  const radiusY = size(ry, scale);
  const left = Math.floor(centerX - radiusX);
  const right = Math.ceil(centerX + radiusX);
  const top = Math.floor(centerY - radiusY);
  const bottom = Math.ceil(centerY + radiusY);

  for (let py = top; py < bottom; py += 1) {
    for (let px = left; px < right; px += 1) {
      const dx = px + 0.5 - centerX;
      const dy = py + 0.5 - centerY;
      const normalized = Math.sqrt(
        (dx * dx) / (radiusX * radiusX) + (dy * dy) / (radiusY * radiusY)
      );

      if (normalized < 1 - thickness || normalized > 1) {
        continue;
      }

      const angle = Math.atan2(dy / radiusY, dx / radiusX);

      if (angle >= startAngle && angle <= endAngle) {
        image.setPixelColor(color, px, py);
      }
    }
  }
}

function drawBagLayer({ bagColor, leafColor, scale = 1 }) {
  const layer = new Jimp(SIZE, SIZE, TRANSPARENT);

  // Handle (drawn first so the bag body hides its lower half).
  fillEllipseRing(layer, {
    cx: 512,
    cy: 408,
    rx: 150,
    ry: 168,
    thickness: 0.2,
    startAngle: -Math.PI,
    endAngle: 0,
    color: bagColor,
    scale,
  });

  // Bag body.
  fillRoundedRect(layer, {
    x: 282,
    y: 400,
    width: 460,
    height: 390,
    radius: 68,
    color: bagColor,
    scale,
  });

  // Leaf mark inside the bag: a stem and two leaves.
  fillRoundedRect(layer, {
    x: 506,
    y: 505,
    width: 12,
    height: 150,
    radius: 6,
    color: leafColor,
    scale,
  });
  fillEllipse(layer, {
    cx: 459,
    cy: 572,
    rx: 74,
    ry: 34,
    angle: -0.55,
    color: leafColor,
    scale,
  });
  fillEllipse(layer, {
    cx: 565,
    cy: 572,
    rx: 74,
    ry: 34,
    angle: 0.55,
    color: leafColor,
    scale,
  });

  return layer;
}

function createBackground() {
  const image = new Jimp(SIZE, SIZE, GREEN_TOP);

  image.scan(0, 0, SIZE, SIZE, function scan(x, y, idx) {
    const ratio = y / SIZE;
    const red = Math.round(0x16 + (0x15 - 0x16) * ratio);
    const green = Math.round(0xa3 + (0x80 - 0xa3) * ratio);
    const blue = Math.round(0x4a + (0x3d - 0x4a) * ratio);

    this.bitmap.data[idx] = red;
    this.bitmap.data[idx + 1] = green;
    this.bitmap.data[idx + 2] = blue;
    this.bitmap.data[idx + 3] = 255;
  });

  return image;
}

async function write(image, filename, outputSize = DESIGN) {
  const finalImage =
    outputSize === DESIGN
      ? image.resize(DESIGN, DESIGN, Jimp.RESIZE_BICUBIC)
      : image.resize(outputSize, outputSize, Jimp.RESIZE_BICUBIC);

  await finalImage.writeAsync(path.join(ASSETS, filename));
  console.log(`wrote ${filename} (${outputSize}x${outputSize})`);
}

async function main() {
  const bag = drawBagLayer({ bagColor: WHITE, leafColor: BRAND_GREEN });

  const icon = createBackground();
  icon.composite(bag, 0, 0);
  await write(icon, 'icon.png');

  const adaptiveForeground = new Jimp(SIZE, SIZE, TRANSPARENT);
  adaptiveForeground.composite(
    drawBagLayer({ bagColor: WHITE, leafColor: BRAND_GREEN, scale: 1.18 }),
    0,
    0
  );
  await write(adaptiveForeground, 'android-icon-foreground.png');

  const monochrome = new Jimp(SIZE, SIZE, TRANSPARENT);
  monochrome.composite(
    drawBagLayer({ bagColor: BLACK, leafColor: TRANSPARENT, scale: 1.18 }),
    0,
    0
  );
  await write(monochrome, 'android-icon-monochrome.png');

  await write(icon.clone(), 'splash-icon.png', 512);
  await write(icon.clone(), 'favicon.png', 96);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
