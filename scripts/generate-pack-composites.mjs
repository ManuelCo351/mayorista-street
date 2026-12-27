import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const PUBLIC_IMAGES = path.resolve("public", "images");
const OUTPUT_DIR = path.resolve("public", "images", "packs");

fs.mkdirSync(OUTPUT_DIR, { recursive: true });

const CANVAS_BG = { r: 245, g: 243, b: 238, alpha: 1 }; // #F5F3EE studio warm off-white
const CANVAS_W = 1200;
const CANVAS_H = 1050;

/**
 * Extracts a clean RGBA cutout using exterior BFS flood-fill from image edges
 * so interior light fabrics (cream canvas, stone knit) are never punched out.
 */
async function extractCutout(filename, tolerance = 22) {
  const inputPath = path.join(PUBLIC_IMAGES, filename);
  const { data, info } = await sharp(inputPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height } = info;
  const pixels = new Uint8Array(data);

  // Sample 4 corner patches (12x12) to compute exact studio background color
  let bgR = 0;
  let bgG = 0;
  let bgB = 0;
  let count = 0;
  const patch = 12;
  const corners = [
    [0, 0],
    [width - patch, 0],
    [0, height - patch],
    [width - patch, height - patch],
  ];
  for (const [sx, sy] of corners) {
    for (let y = sy; y < sy + patch; y++) {
      for (let x = sx; x < sx + patch; x++) {
        const idx = (y * width + x) * 4;
        bgR += pixels[idx];
        bgG += pixels[idx + 1];
        bgB += pixels[idx + 2];
        count++;
      }
    }
  }
  bgR /= count;
  bgG /= count;
  bgB /= count;

  const visited = new Uint8Array(width * height);
  const isBg = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  let head = 0;
  let tail = 0;

  const trySeed = (x, y) => {
    const p = y * width + x;
    if (visited[p]) return;
    const idx = p * 4;
    const dist = Math.hypot(pixels[idx] - bgR, pixels[idx + 1] - bgG, pixels[idx + 2] - bgB);
    if (dist <= tolerance + 6) {
      visited[p] = 1;
      isBg[p] = 1;
      queue[tail++] = p;
    }
  };

  for (let x = 0; x < width; x++) {
    trySeed(x, 0);
    trySeed(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    trySeed(0, y);
    trySeed(width - 1, y);
  }

  while (head < tail) {
    const p = queue[head++];
    const x = p % width;
    const y = (p - x) / width;

    const neighbors = [
      x > 0 ? p - 1 : -1,
      x + 1 < width ? p + 1 : -1,
      y > 0 ? p - width : -1,
      y + 1 < height ? p + width : -1,
    ];

    for (const np of neighbors) {
      if (np < 0 || visited[np]) continue;
      visited[np] = 1;
      const idx = np * 4;
      const dist = Math.hypot(pixels[idx] - bgR, pixels[idx + 1] - bgG, pixels[idx + 2] - bgB);
      if (dist <= tolerance) {
        isBg[np] = 1;
        queue[tail++] = np;
      }
    }
  }

  // Soft 1px alpha feather on boundary pixels
  const alphaMask = new Uint8Array(width * height);
  for (let i = 0; i < width * height; i++) {
    alphaMask[i] = isBg[i] ? 0 : 255;
  }

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const p = y * width + x;
      if (!isBg[p]) {
        const bgNeighbors =
          isBg[p - 1] + isBg[p + 1] + isBg[p - width] + isBg[p + width];
        if (bgNeighbors > 0) {
          alphaMask[p] = bgNeighbors >= 2 ? 150 : 215;
        }
      }
    }
  }

  // Find tight bounding box of non-background pixels
  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = y * width + x;
      pixels[p * 4 + 3] = alphaMask[p];
      if (alphaMask[p] > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const cropW = Math.max(1, maxX - minX + 1);
  const cropH = Math.max(1, maxY - minY + 1);

  const cropped = await sharp(Buffer.from(pixels), {
    raw: { width, height, channels: 4 },
  })
    .extract({ left: minX, top: minY, width: cropW, height: cropH })
    .raw()
    .toBuffer({ resolveWithObject: true });

  return {
    data: new Uint8Array(cropped.data),
    width: cropped.info.width,
    height: cropped.info.height,
  };
}

/**
 * Produces natural textile colorway variations while keeping fabric grain, seams & shading.
 */
function gradeCutout(cutout, preset = "original") {
  const out = new Uint8Array(cutout.data);
  if (preset === "original") {
    return { data: out, width: cutout.width, height: cutout.height };
  }

  for (let i = 0; i < out.length; i += 4) {
    if (out[i + 3] === 0) continue;
    const r = out[i] / 255;
    const g = out[i + 1] / 255;
    const b = out[i + 2] / 255;
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;

    let nr = r;
    let ng = g;
    let nb = b;

    if (preset === "bone") {
      // Lift dark garment to warm cream/bone preserving seam contrast
      const lifted = Math.min(0.95, 0.56 + lum * 1.12);
      nr = lifted * 0.96;
      ng = lifted * 0.93;
      nb = lifted * 0.86;
    } else if (preset === "cement") {
      const lifted = Math.min(0.86, 0.36 + lum * 1.1);
      nr = lifted * 0.94;
      ng = lifted * 0.92;
      nb = lifted * 0.89;
    } else if (preset === "espresso") {
      const base = Math.min(0.8, 0.12 + lum * 0.95);
      nr = Math.min(1, base * 1.24);
      ng = Math.min(1, base * 0.92);
      nb = Math.min(1, base * 0.72);
    } else if (preset === "olive") {
      const base = Math.min(0.78, 0.14 + lum * 0.95);
      nr = Math.min(1, base * 0.92);
      ng = Math.min(1, base * 1.06);
      nb = Math.min(1, base * 0.78);
    } else if (preset === "rust") {
      const base = Math.min(0.82, 0.16 + lum * 0.95);
      nr = Math.min(1, base * 1.48);
      ng = Math.min(1, base * 0.78);
      nb = Math.min(1, base * 0.58);
    } else if (preset === "navy") {
      const base = Math.min(0.78, 0.1 + lum * 0.92);
      nr = Math.min(1, base * 0.76);
      ng = Math.min(1, base * 0.94);
      nb = Math.min(1, base * 1.24);
    } else if (preset === "charcoal") {
      // Darken light garments (like cream jacket or sand cargo) to washed charcoal
      const dark = Math.max(0.08, lum * 0.34);
      nr = dark * 0.98;
      ng = dark * 0.98;
      nb = dark * 1.01;
    } else if (preset === "tobacco") {
      // Shift cream jacket to warm workwear camel/tobacco
      const warm = Math.max(0.16, lum * 0.72);
      nr = Math.min(1, warm * 1.15);
      ng = Math.min(1, warm * 0.86);
      nb = Math.min(1, warm * 0.62);
    }

    out[i] = Math.round(Math.max(0, Math.min(1, nr)) * 255);
    out[i + 1] = Math.round(Math.max(0, Math.min(1, ng)) * 255);
    out[i + 2] = Math.round(Math.max(0, Math.min(1, nb)) * 255);
  }

  return { data: out, width: cutout.width, height: cutout.height };
}

/**
 * Renders a graded cutout resized to target dimensions plus a soft studio drop-shadow layer.
 */
async function renderLayerWithShadow(cutout, preset, maxW, maxH, left, top, shadowOpacity = 0.14) {
  const graded = gradeCutout(cutout, preset);
  const resizedPng = await sharp(Buffer.from(graded.data), {
    raw: { width: graded.width, height: graded.height, channels: 4 },
  })
    .resize({ width: maxW, height: maxH, fit: "inside" })
    .png()
    .toBuffer({ resolveWithObject: true });

  const rw = resizedPng.info.width;
  const rh = resizedPng.info.height;

  // Build drop shadow from alpha channel
  const rawResized = await sharp(resizedPng.data).raw().toBuffer();
  const shadowRaw = new Uint8Array(rw * rh * 4);
  for (let i = 0; i < rawResized.length; i += 4) {
    shadowRaw[i] = 28;
    shadowRaw[i + 1] = 26;
    shadowRaw[i + 2] = 24;
    shadowRaw[i + 3] = Math.round(rawResized[i + 3] * shadowOpacity);
  }

  const shadowPad = 24;
  const shadowBuf = await sharp(Buffer.from(shadowRaw), {
    raw: { width: rw, height: rh, channels: 4 },
  })
    .extend({
      top: shadowPad,
      bottom: shadowPad,
      left: shadowPad,
      right: shadowPad,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .blur(12)
    .png()
    .toBuffer();

  const centeredLeft = Math.round(left + (maxW - rw) / 2);
  const centeredTop = Math.round(top + (maxH - rh) / 2);

  return [
    { input: shadowBuf, left: Math.max(0, centeredLeft - shadowPad + 8), top: Math.max(0, centeredTop - shadowPad + 16) },
    { input: resizedPng.data, left: Math.max(0, centeredLeft), top: Math.max(0, centeredTop) },
  ];
}

async function saveComposite(outName, layers) {
  const outPath = path.join(OUTPUT_DIR, outName);
  await sharp({
    create: {
      width: CANVAS_W,
      height: CANVAS_H,
      channels: 4,
      background: CANVAS_BG,
    },
  })
    .composite(layers)
    .flatten({ background: CANVAS_BG })
    .jpeg({ quality: 90, mozjpeg: true })
    .toFile(outPath);
  console.log(`Generated ${outName}`);
}

/**
 * Helper for standard Pipi-style 3-garment fanned horizontal pack.
 */
async function buildThreePack(outName, items) {
  // items: [leftItem, rightItem, centerFrontItem]
  const layers = [];
  const slots = [
    { left: 35, top: 155, maxW: 510, maxH: 720 },
    { left: 655, top: 155, maxW: 510, maxH: 720 },
    { left: 325, top: 195, maxW: 550, maxH: 760 },
  ];
  for (let i = 0; i < 3; i++) {
    const it = items[i];
    const s = slots[i];
    const rendered = await renderLayerWithShadow(it.cutout, it.preset, s.maxW, s.maxH, s.left, s.top);
    layers.push(...rendered);
  }
  await saveComposite(outName, layers);
}

/**
 * Helper for Pipi-style 2-row Pack Emprendedor (3 tops on top row + 3 bottoms on bottom row).
 */
async function buildTwoRowCombo(outName, topItems, bottomItems) {
  const layers = [];
  const topSlots = [
    { left: 55, top: 45, maxW: 380, maxH: 470 },
    { left: 765, top: 45, maxW: 380, maxH: 470 },
    { left: 405, top: 65, maxW: 390, maxH: 485 },
  ];
  const bottomSlots = [
    { left: 75, top: 515, maxW: 360, maxH: 495 },
    { left: 765, top: 515, maxW: 360, maxH: 495 },
    { left: 420, top: 530, maxW: 360, maxH: 500 },
  ];

  for (let i = 0; i < 3; i++) {
    const rendered = await renderLayerWithShadow(
      topItems[i].cutout,
      topItems[i].preset,
      topSlots[i].maxW,
      topSlots[i].maxH,
      topSlots[i].left,
      topSlots[i].top
    );
    layers.push(...rendered);
  }
  for (let i = 0; i < 3; i++) {
    const rendered = await renderLayerWithShadow(
      bottomItems[i].cutout,
      bottomItems[i].preset,
      bottomSlots[i].maxW,
      bottomSlots[i].maxH,
      bottomSlots[i].left,
      bottomSlots[i].top
    );
    layers.push(...rendered);
  }

  await saveComposite(outName, layers);
}

async function main() {
  console.log("Extracting clean studio garment cutouts...");
  const hoodie = await extractCutout("hoodie-boxy-basalto.jpg", 22);
  const puffer = await extractCutout("puffer-ripstop-oliva.jpg", 22);
  const tee = await extractCutout("remera-heavy-grafito.jpg", 22);
  const canvasJacket = await extractCutout("campera-canvas-crudo.jpg", 13);
  const cargoBlack = await extractCutout("cargo-parachute-negro.jpg", 22);
  const cargoSand = await extractCutout("cargo-ripstop-arena.jpg", 18);
  const accessories = await extractCutout("pack-accesorios-urbano.jpg", 20);
  const beanie = await extractCutout("beanie-rib-piedra.jpg", 13);

  // 1. Pack 3 Hoodies Boxy 480 GSM
  await buildThreePack("pack-hoodies-x3.jpg", [
    { cutout: hoodie, preset: "bone" },
    { cutout: hoodie, preset: "olive" },
    { cutout: hoodie, preset: "original" },
  ]);

  // 2. Pack 3 Crewneck / Buzos Heavy
  await buildThreePack("pack-crewnecks-x3.jpg", [
    { cutout: hoodie, preset: "cement" },
    { cutout: hoodie, preset: "espresso" },
    { cutout: hoodie, preset: "navy" },
  ]);

  // 3. Pack 3 Remeras Boxy 280 GSM
  await buildThreePack("pack-remeras-boxy-x3.jpg", [
    { cutout: tee, preset: "bone" },
    { cutout: tee, preset: "espresso" },
    { cutout: tee, preset: "original" },
  ]);

  // 4. Pack 3 Remeras Drop-Shoulder 240 GSM
  await buildThreePack("pack-remeras-drop-x3.jpg", [
    { cutout: tee, preset: "olive" },
    { cutout: tee, preset: "rust" },
    { cutout: tee, preset: "bone" },
  ]);

  // 5. Pack 3 Cargos Parachute Ripstop
  await buildThreePack("pack-cargos-ripstop-x3.jpg", [
    { cutout: cargoSand, preset: "original" },
    { cutout: cargoBlack, preset: "olive" },
    { cutout: cargoBlack, preset: "original" },
  ]);

  // 6. Pack 3 Baggys Carpintero / Denim
  await buildThreePack("pack-baggys-urbano-x3.jpg", [
    { cutout: cargoBlack, preset: "navy" },
    { cutout: cargoSand, preset: "original" },
    { cutout: cargoBlack, preset: "cement" },
  ]);

  // 7. Pack 3 Wide Sastrero Urbano
  await buildThreePack("pack-pantalon-wide-x3.jpg", [
    { cutout: cargoBlack, preset: "espresso" },
    { cutout: cargoSand, preset: "original" },
    { cutout: cargoBlack, preset: "original" },
  ]);

  // 8. Pack 3 Camperas Puffer Cropped
  await buildThreePack("pack-puffers-x3.jpg", [
    { cutout: puffer, preset: "bone" },
    { cutout: puffer, preset: "charcoal" },
    { cutout: puffer, preset: "original" },
  ]);

  // 9. Pack 3 Chaquetas Workwear Canvas
  await buildThreePack("pack-workwear-x3.jpg", [
    { cutout: canvasJacket, preset: "tobacco" },
    { cutout: canvasJacket, preset: "charcoal" },
    { cutout: canvasJacket, preset: "original" },
  ]);

  // 10. Combo Emprendedor 2 Filas: Buzos + Cargos
  await buildTwoRowCombo(
    "combo-buzos-cargos.jpg",
    [
      { cutout: hoodie, preset: "bone" },
      { cutout: hoodie, preset: "olive" },
      { cutout: hoodie, preset: "original" },
    ],
    [
      { cutout: cargoSand, preset: "original" },
      { cutout: cargoBlack, preset: "olive" },
      { cutout: cargoBlack, preset: "original" },
    ]
  );

  // 11. Combo Emprendedor 2 Filas: Remeras + Cargos
  await buildTwoRowCombo(
    "combo-remeras-cargos.jpg",
    [
      { cutout: tee, preset: "bone" },
      { cutout: tee, preset: "espresso" },
      { cutout: tee, preset: "original" },
    ],
    [
      { cutout: cargoBlack, preset: "original" },
      { cutout: cargoBlack, preset: "navy" },
      { cutout: cargoSand, preset: "original" },
    ]
  );

  // 12. Pack Accesorios Surtido x6 (Crossbody + Beanies)
  const accLayers = [];
  const topAcc = await renderLayerWithShadow(accessories, "original", 540, 440, 60, 80);
  const topAcc2 = await renderLayerWithShadow(accessories, "olive", 540, 440, 600, 80);
  const b1 = await renderLayerWithShadow(beanie, "original", 320, 340, 75, 580);
  const b2 = await renderLayerWithShadow(beanie, "charcoal", 320, 340, 440, 560);
  const b3 = await renderLayerWithShadow(beanie, "tobacco", 320, 340, 805, 580);
  accLayers.push(...topAcc, ...topAcc2, ...b1, ...b2, ...b3);
  await saveComposite("pack-accesorios-x6.jpg", accLayers);

  console.log("All 12 pack composites generated successfully.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
