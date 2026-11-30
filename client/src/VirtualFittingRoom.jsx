import { useEffect, useRef, useState } from "react";
import boat from "./assets/necklines/boat.jpg";
import crew from "./assets/necklines/crew.jpg";
import halter from "./assets/necklines/halter.jpg";
import jewel from "./assets/necklines/jewel.jpg";
import plunging from "./assets/necklines/plunging.jpg";
import scoop from "./assets/necklines/scoop.jpg";
import splitneck from "./assets/necklines/splitneck.jpg";
import square from "./assets/necklines/square.jpg";
import surplice from "./assets/necklines/surplice.jpg";
import sweetheart from "./assets/necklines/sweetheart.jpg";
import vneck from "./assets/necklines/v-neck.jpg";
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const pageMarkup = "\n\n<header class=\"nav\">\n  <a class=\"brand\" href=\"#\">Drape<span>.</span></a>\n  <nav>\n    <a href=\"#how\">How it works</a>\n    <a href=\"#sizes\">Size guide</a>\n    <a class=\"pill\" href=\"#try\">Try it on</a>\n  </nav>\n</header>\n\n<main class=\"hero\" id=\"try\">\n  <section class=\"copy\">\n    <p class=\"eyebrow\">Virtual fitting room</p>\n    <h1>See the fit before it ships.</h1>\n    <p class=\"lede\">Enter your measurements, pick a dress and a size, and see where it pulls and where it drapes on a 3D model built to your shape.</p>\n\n    <div class=\"group\">\n      <h2>Dress</h2>\n      <div class=\"dresses\" id=\"dressList\"></div>\n    </div>\n\n    <div class=\"group\">\n      <h2>Size <em id=\"sizeLabel\"></em></h2>\n      <div class=\"chips\" id=\"sizeList\"></div>\n      <p class=\"hint\" id=\"bestSize\"></p>\n    </div>\n\n    <div class=\"group\">\n      <h2>Colour <em id=\"colourLabel\"></em></h2>\n      <div class=\"swatches\" id=\"swatchList\"></div>\n    </div>\n\n    <div class=\"group\">\n      <h2>Your measurements <em>cm</em></h2>\n      <div id=\"measureList\"></div>\n    </div>\n\n    <div class=\"group\">\n      <h2>Fit check</h2>\n      <table class=\"fit-table\">\n        <thead><tr><th>Area</th><th>You</th><th>Dress</th><th>Fit</th></tr></thead>\n        <tbody id=\"fitRows\"></tbody>\n      </table>\n      <label class=\"switch\"><input type=\"checkbox\" id=\"fitToggle\"> Show fit map on the model</label>\n    </div>\n  </section>\n\n  <section class=\"stage\" id=\"stage\">\n    <div class=\"stage-label\" id=\"stageLabel\"></div>\n    <div class=\"stage-tools\">\n      <button class=\"tool\" id=\"rotateBtn\" aria-pressed=\"true\">Auto-rotate</button>\n      <button class=\"tool\" id=\"resetBtn\">Reset view</button>\n    </div>\n    <div class=\"legend\" id=\"legend\">\n      <span class=\"tag\" style=\"--c: var(--tight)\">Tight</span>\n      <span class=\"tag\" style=\"--c: var(--snug)\">Snug</span>\n      <span class=\"tag\" style=\"--c: var(--good)\">Good</span>\n      <span class=\"tag\" style=\"--c: var(--loose)\">Relaxed</span>\n    </div>\n    <div class=\"drag-hint\">Drag to turn · scroll to zoom</div>\n  </section>\n</main>\n\n<section class=\"band\" id=\"how\">\n  <h2>How it works</h2>\n  <div class=\"steps\">\n    <div class=\"step\"><b>01</b><h3>Your shape, in 3D</h3><p>Height, bust, waist and hips reshape the model live, so you check the dress on a body like yours, not a sample size.</p></div>\n    <div class=\"step\"><b>02</b><h3>Real garment sizes</h3><p>Each dress is cut to its own size chart plus design ease. Swap sizes and the fabric tightens or relaxes to match.</p></div>\n    <div class=\"step\"><b>03</b><h3>A fit map, not a guess</h3><p>Colour shows the ease at every height: red where it would pull, green where it skims, blue where it drapes.</p></div>\n  </div>\n</section>\n\n<section class=\"band\" id=\"sizes\">\n  <h2>Size guide</h2>\n  <div class=\"chart-wrap\">\n    <table class=\"chart\" id=\"sizeChart\">\n      <thead><tr><th>Size</th><th>Bust</th><th>Waist</th><th>Hips</th></tr></thead>\n      <tbody></tbody>\n    </table>\n  </div>\n</section>\n\n<footer>Body measurements in centimetres. The model is a visual guide to fit, not a substitute for trying the dress on.</footer>\n\n";
const pageStyles = "\n  :root {\n    --bg: #f6f1ea;\n    --ink: #1f1b18;\n    --muted: #6f655c;\n    --line: #e3d9cc;\n    --card: #fffdf9;\n    --accent: #a4482a;\n    --tight: #d64541;\n    --snug: #f0a33a;\n    --good: #3fa66b;\n    --loose: #4a86d1;\n  }\n  * { box-sizing: border-box; margin: 0; }\n  body { background: var(--bg); color: var(--ink); font: 15px/1.5 Inter, system-ui, sans-serif; }\n  button { font: inherit; color: inherit; cursor: pointer; }\n\n  .nav { display: flex; justify-content: space-between; align-items: center; padding: 16px 32px; border-bottom: 1px solid var(--line); }\n  .brand { font: 600 24px Fraunces, serif; color: var(--ink); text-decoration: none; }\n  .brand span { color: var(--accent); }\n  .nav nav { display: flex; gap: 24px; align-items: center; }\n  .nav a { color: var(--ink); text-decoration: none; font-size: 14px; }\n  .pill { background: var(--ink); color: #fff !important; padding: 9px 16px; border-radius: 999px; }\n\n  .hero { display: grid; grid-template-columns: minmax(340px, 440px) 1fr; }\n  .copy { padding: 40px 32px 56px; border-right: 1px solid var(--line); }\n  .eyebrow { font-size: 12px; letter-spacing: .14em; text-transform: uppercase; color: var(--accent); font-weight: 600; }\n  h1 { font: 400 44px/1.05 Fraunces, serif; margin: 10px 0 14px; letter-spacing: -.01em; }\n  .lede { color: var(--muted); margin-bottom: 24px; }\n\n  .group { padding: 18px 0; border-top: 1px solid var(--line); }\n  .group h2 { font-size: 12px; letter-spacing: .12em; text-transform: uppercase; color: var(--muted); font-weight: 600; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: baseline; }\n  .group h2 em { font-style: normal; letter-spacing: 0; text-transform: none; color: var(--ink); font-weight: 500; font-size: 13px; }\n\n  .dresses { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }\n  .dress { background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 12px 8px 10px; text-align: center; transition: border-color .15s, box-shadow .15s; }\n  .dress svg { width: 34px; height: 50px; display: block; margin: 0 auto 8px; }\n  .dress[aria-pressed=\"true\"] { border-color: var(--ink); box-shadow: 0 0 0 1px var(--ink); }\n  .dress strong { display: block; font-size: 13px; font-weight: 600; }\n  .dress small { color: var(--muted); font-size: 11.5px; }\n\n  .chips { display: flex; gap: 8px; flex-wrap: wrap; }\n  .chip { position: relative; min-width: 46px; padding: 8px 12px; border-radius: 999px; border: 1px solid var(--line); background: var(--card); font-weight: 500; font-size: 13px; }\n  .chip[aria-pressed=\"true\"] { background: var(--ink); border-color: var(--ink); color: #fff; }\n  .chip.best::after { content: \"\"; position: absolute; top: 3px; right: 5px; width: 6px; height: 6px; border-radius: 50%; background: var(--good); }\n  .hint { margin-top: 10px; font-size: 13px; color: var(--muted); }\n  .hint b { color: var(--ink); font-weight: 600; }\n\n  .swatches { display: flex; gap: 10px; }\n  .swatch { width: 30px; height: 30px; border-radius: 50%; border: 2px solid var(--bg); box-shadow: 0 0 0 1px var(--line); }\n  .swatch[aria-pressed=\"true\"] { box-shadow: 0 0 0 2px var(--ink); }\n\n  .measure { display: grid; grid-template-columns: 78px 1fr 54px; align-items: center; gap: 10px; margin: 6px 0; font-size: 14px; }\n  .measure output { text-align: right; font-variant-numeric: tabular-nums; color: var(--muted); }\n  input[type=\"range\"] { width: 100%; accent-color: var(--ink); }\n\n  .fit-table { width: 100%; border-collapse: collapse; font-size: 13.5px; font-variant-numeric: tabular-nums; }\n  .fit-table th { text-align: left; font-weight: 500; color: var(--muted); font-size: 12px; padding-bottom: 6px; }\n  .fit-table td { padding: 6px 0; border-top: 1px solid var(--line); }\n  .fit-table td:last-child { text-align: right; }\n  .tag { display: inline-flex; align-items: center; gap: 6px; font-weight: 500; }\n  .tag::before { content: \"\"; width: 8px; height: 8px; border-radius: 50%; background: var(--c, var(--muted)); }\n  .switch { display: flex; align-items: center; gap: 10px; margin-top: 14px; font-size: 14px; user-select: none; cursor: pointer; }\n  .switch input { width: 16px; height: 16px; accent-color: var(--ink); }\n\n  .stage { position: sticky; top: 0; height: 100vh; align-self: start; background: radial-gradient(120% 80% at 50% 30%, #f3ebe0 0%, #e6d9c7 70%, #dccdb8 100%); overflow: hidden; }\n  .stage canvas { display: block; width: 100%; height: 100%; touch-action: none; }\n  .stage-tools { position: absolute; top: 16px; right: 16px; display: flex; gap: 8px; }\n  .tool { background: rgba(255, 253, 249, .85); backdrop-filter: blur(6px); border: 1px solid var(--line); border-radius: 999px; padding: 7px 14px; font-size: 13px; }\n  .tool[aria-pressed=\"true\"] { background: var(--ink); color: #fff; border-color: var(--ink); }\n  .stage-label { position: absolute; left: 20px; top: 18px; font: 400 20px Fraunces, serif; }\n  .stage-label small { display: block; font: 500 12px Inter, sans-serif; color: var(--muted); }\n  .legend { position: absolute; left: 20px; bottom: 20px; display: none; gap: 14px; background: rgba(255, 253, 249, .85); border: 1px solid var(--line); border-radius: 999px; padding: 7px 14px; font-size: 12.5px; }\n  .legend.on { display: flex; }\n  .drag-hint { position: absolute; right: 20px; bottom: 22px; font-size: 12px; color: var(--muted); }\n  .no-webgl { position: absolute; inset: 0; display: grid; place-items: center; padding: 24px; text-align: center; color: var(--muted); }\n\n  section.band { padding: 72px 32px; border-top: 1px solid var(--line); }\n  .band h2 { font: 400 32px/1.1 Fraunces, serif; margin-bottom: 28px; }\n  .steps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; max-width: 1100px; }\n  .step { background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 22px; }\n  .step b { font: 600 13px Inter; color: var(--accent); display: block; margin-bottom: 8px; }\n  .step h3 { font: 600 17px Inter; margin-bottom: 6px; }\n  .step p { color: var(--muted); font-size: 14px; }\n  .chart { border-collapse: collapse; min-width: 480px; font-variant-numeric: tabular-nums; }\n  .chart th, .chart td { padding: 10px 22px 10px 0; text-align: left; border-bottom: 1px solid var(--line); }\n  .chart th { font-weight: 500; color: var(--muted); font-size: 13px; }\n  .chart-wrap { overflow-x: auto; }\n  footer { padding: 28px 32px; border-top: 1px solid var(--line); color: var(--muted); font-size: 13px; }\n\n  @media (max-width: 860px) {\n    .nav { padding: 14px 16px; }\n    .nav nav a:not(.pill) { display: none; }\n    .hero { grid-template-columns: 1fr; }\n    .stage { position: relative; height: 62vh; order: -1; }\n    .copy { padding: 24px 16px 40px; border-right: 0; }\n    h1 { font-size: 32px; }\n    .drag-hint { display: none; }\n    section.band { padding: 48px 16px; }\n    .steps { grid-template-columns: 1fr; }\n    footer { padding: 24px 16px; }\n  }\n";

export default function VirtualFittingRoom({ selectedProduct = null, onSubmitRequest = null, outfitComponents = [] }) {
  const rootRef = useRef(null);
  const [neckline, setNeckline] = useState("V-neck");
  const [sleeve, setSleeve] = useState("");
  const [bottom, setBottom] = useState("");
  const preferenceRef = useRef({ neckline, sleeve, bottom });
  preferenceRef.current = { neckline, sleeve, bottom };

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const styleElement = document.createElement("style");
    styleElement.textContent = `${pageStyles}
      .dresses.has-selected-product { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .dress .product-image { width: 42px; height: 50px; display: block; margin: 0 auto 8px; object-fit: contain; }
    `;
    document.head.appendChild(styleElement);
    root.innerHTML = pageMarkup;

    const cleanupCallbacks = [];

    (() => {
const TAU = Math.PI * 2;
const SEG = 72;
const GAP = 0.0035;
const T = { hip: 0.515, waist: 0.62, underbust: 0.675, bust: 0.718 };
const AREAS = ['bust', 'waist', 'hip'];
const AREA_LABEL = { bust: 'Bust', waist: 'Waist', hip: 'Hips' };

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
const wrapAngle = x => Math.atan2(Math.sin(x), Math.cos(x));
const bell = (x, c, s) => Math.exp(-(((x - c) / s) ** 2));
const angBell = (θ, c, s) => Math.exp(-((wrapAngle(θ - c) / s) ** 2));
const ellipseRadius = (a, b, θ) => (a * b) / Math.hypot(b * Math.sin(θ), a * Math.cos(θ));

const SIZE_CHART = {
  XS: { bust: 80, waist: 62, hip: 86 },
  S: { bust: 84, waist: 66, hip: 90 },
  M: { bust: 88, waist: 70, hip: 94 },
  L: { bust: 94, waist: 76, hip: 100 },
  XL: { bust: 100, waist: 82, hip: 106 },
};
const SIZES = Object.keys(SIZE_CHART);

const DRESSES = {
  slip: {
    name: 'Bias slip', blurb: 'Satin · midi',
    icon: 'M15 4 L14 16 M25 4 L26 16 M13 16 Q20 23 27 16 L27 28 Q26 34 29 54 L11 54 Q14 34 13 28 Z',
    designEase: { bust: 3, waist: 6, hip: 6 },
    fabric: { roughness: 0.3, sheen: 0.8, sheenRoughness: 0.3 },
    colours: [['Champagne', '#e6cfa8'], ['Blush', '#e4aeb0'], ['Onyx', '#26221f']],
    hem: 0.2,
    topT: θ => {
      const w = Math.abs(wrapAngle(θ));
      return lerp(0.748 - 0.03 * Math.exp(-((w / 0.3) ** 2)), 0.705, smoothstep(1.3, 2.4, w));
    },
    folds: { count: 7, amp: 0.035, from: 0.45 },
    keys: g => [
      { t: 0.2, ease: 30 }, { t: 0.3, ease: 20 }, { t: 0.42, ease: 10 },
      { t: T.hip, abs: g.hip }, { t: T.waist, abs: g.waist }, { t: T.underbust, ease: 4 },
      { t: T.bust, abs: g.bust }, { t: 0.76, ease: 2 },
    ],
    straps: true,
  },
  skater: {
    name: 'Skater', blurb: 'Crepe · cap sleeve',
    icon: 'M14 8 Q20 14 26 8 L30 12 L26 16 L25 26 L34 44 Q20 49 6 44 L15 26 L14 16 L10 12 Z',
    designEase: { bust: 5, waist: 3 },
    fabric: { roughness: 0.85, sheen: 0.5, sheenRoughness: 0.8 },
    colours: [['Cobalt', '#2f4fb0'], ['Poppy', '#c23a30'], ['Sage', '#94ab8a']],
    hem: 0.355,
    topT: θ => {
      const w = Math.abs(wrapAngle(θ));
      return Math.min(0.828 - 0.065 * Math.exp(-((w / 0.75) ** 2)), 0.828 - 0.035 * Math.exp(-(((Math.PI - w) / 0.6) ** 2)));
    },
    folds: { count: 11, amp: 0.07, from: 0.58 },
    keys: g => [
      { t: 0.355, ease: 92 }, { t: 0.42, ease: 76 }, { t: T.hip, ease: 42 }, { t: 0.585, ease: 14 },
      { t: T.waist, abs: g.waist }, { t: T.underbust, ease: 3 }, { t: T.bust, abs: g.bust },
      { t: 0.77, ease: 4 }, { t: 0.83, ease: 2 },
    ],
    sleeves: true,
  },
  gown: {
    name: 'Trumpet gown', blurb: 'Velvet · strapless',
    icon: 'M13 14 Q16 11 20 14 Q24 11 27 14 L26 28 Q25 36 26 42 L33 57 Q20 60 7 57 L14 42 Q15 36 14 28 Z',
    designEase: { bust: 2, waist: 3, hip: 4 },
    fabric: { roughness: 0.9, sheen: 1, sheenRoughness: 0.5 },
    colours: [['Emerald', '#0f5a44'], ['Burgundy', '#6a1830'], ['Midnight', '#1c2340']],
    hem: 0.008,
    topT: θ => {
      const w = Math.abs(wrapAngle(θ));
      const front = 0.744 + 0.008 * (angBell(θ, 0.42, 0.25) + angBell(θ, -0.42, 0.25)) - 0.022 * Math.exp(-((w / 0.16) ** 2));
      return lerp(front, 0.728, smoothstep(1.2, 2.2, w));
    },
    folds: { count: 13, amp: 0.06, from: 0.3 },
    keys: g => [
      { t: 0, ease: 150 }, { t: 0.08, ease: 118 }, { t: 0.2, ease: 45 }, { t: 0.3, ease: 12 }, { t: 0.4, ease: 7 },
      { t: T.hip, abs: g.hip }, { t: T.waist, abs: g.waist }, { t: T.underbust, ease: 2 },
      { t: T.bust, abs: g.bust }, { t: 0.75, ease: 1 },
    ],
    sash: true,
  },
};

const PRODUCT_SILHOUETTES = {
  Gowns: 'gown',
  Lehengas: 'gown',
  Anarkali: 'gown',
  'Saree Fusion': 'slip',
  'Cocktail Dresses': 'skater',
  Jumpsuits: 'skater',
  'Evening Wear': 'gown',
};

const PRODUCT_COLOURS = {
  rose: '#b86b78',
  mauve: '#92718b',
  sage: '#91a187',
  ivory: '#e9e1d4',
  blush: '#dfa4aa',
  sand: '#9f7854',
  champagne: '#e6cfa8',
};

function productFabricProperties(fabric, fallback) {
  const name = String(fabric ?? '').toLowerCase();
  if (name.includes('satin') || name.includes('silk')) {
    return { roughness: 0.3, sheen: 0.85, sheenRoughness: 0.3 };
  }
  if (name.includes('organza') || name.includes('net')) {
    return { roughness: 0.55, sheen: 0.65, sheenRoughness: 0.55 };
  }
  if (name.includes('georgette') || name.includes('chiffon')) {
    return { roughness: 0.68, sheen: 0.35, sheenRoughness: 0.7 };
  }
  if (name.includes('crepe')) {
    return { roughness: 0.8, sheen: 0.3, sheenRoughness: 0.75 };
  }
  return fallback;
}

function createProductDress(product) {
  if (!product) return null;
  const template = DRESSES[PRODUCT_SILHOUETTES[product.category]] ?? DRESSES.gown;
  const isJumpsuit = product.category === 'Jumpsuits';
  const isSkater = template === DRESSES.skater;
  const colorName = product.color || template.colours[0][0];
  const fallbackColor = template.colours[0][1];
  return {
    ...template,
    name: product.name || template.name,
    blurb: [product.category, product.fabric].filter(Boolean).join(' · ') || template.blurb,
    image: product.image,
    colours: [[colorName, PRODUCT_COLOURS[colorName.toLowerCase()] ?? fallbackColor]],
    fabric: productFabricProperties(product.fabric, template.fabric),
    folds: { ...template.folds, count: template.folds.count + 2, amp: template.folds.amp * 1.15 },
    hem: isJumpsuit ? 0.47 : template.hem,
    pants: isJumpsuit,
    designEase: { ...template.designEase, hip: template.designEase.hip ?? 5 },
    keys: isJumpsuit
      ? garment => [
        { t: 0.47, ease: 5 },
        { t: T.hip, abs: garment.hip },
        { t: 0.565, abs: lerp(garment.hip, garment.waist, 0.55) },
        { t: T.waist, abs: garment.waist },
        { t: T.underbust, ease: 3 },
        { t: T.bust, abs: garment.bust },
        { t: 0.77, ease: 4 },
        { t: 0.83, ease: 2 },
      ]
      : isSkater
        ? garment => [
          { t: 0.355, ease: 92 },
          { t: 0.42, ease: 76 },
          { t: T.hip, abs: garment.hip },
          { t: 0.585, ease: 14 },
          { t: T.waist, abs: garment.waist },
          { t: T.underbust, ease: 3 },
          { t: T.bust, abs: garment.bust },
          { t: 0.77, ease: 4 },
          { t: 0.83, ease: 2 },
        ]
      : template.keys,
  };
}

const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, character => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}[character]));

const productDress = createProductDress(selectedProduct);
const productDressId = productDress ? 'selectedProduct' : 'slip';
const fittingDresses = productDress
  ? { [productDressId]: productDress, ...DRESSES }
  : DRESSES;
const initialBody = { height: 165, bust: 88, waist: 70, hip: 94 };
const productHint = document.createElement('p');
productHint.className = 'hint';
productHint.hidden = !productDress;
productHint.textContent = productDress
  ? 'Selected product preview uses its closest 3D silhouette; fit and folds update with your measurements.'
  : '';
root.querySelector('#dressList').after(productHint);

// Fritsch–Carlson monotone cubic: smooth like a spline but never overshoots the key values.
function monotoneSpline(points) {
  const xs = points.map(p => p[0]), ys = points.map(p => p[1]), n = xs.length;
  const h = [], d = [];
  for (let i = 0; i < n - 1; i++) { h.push(xs[i + 1] - xs[i]); d.push((ys[i + 1] - ys[i]) / h[i]); }
  const m = new Array(n);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) { m[i] = 0; continue; }
    const w1 = 2 * h[i] + h[i - 1], w2 = h[i] + 2 * h[i - 1];
    m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
  }
  return x => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let lo = 0, hi = n - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (xs[mid] > x) hi = mid; else lo = mid; }
    const t = (x - xs[lo]) / h[lo], t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[lo] + (t3 - 2 * t2 + t) * h[lo] * m[lo]
      + (-2 * t3 + 3 * t2) * ys[hi] + (t3 - t2) * h[lo] * m[hi];
  };
}

function ringPerimeter(radiusAt) {
  let perimeter = 0, px = 0, pz = 0;
  for (let j = 0; j <= SEG; j++) {
    const θ = (j / SEG) * TAU, r = radiusAt(θ);
    const x = r * Math.sin(θ), z = r * Math.cos(θ);
    if (j) perimeter += Math.hypot(x - px, z - pz);
    px = x; pz = z;
  }
  return perimeter;
}

function lookupTable(fn, tMax = 0.86, n = 430) {
  const values = new Float64Array(n + 1);
  for (let i = 0; i <= n; i++) values[i] = fn((i / n) * tMax);
  return t => {
    const x = clamp(t / tMax, 0, 1) * n, i = Math.min(n - 1, Math.floor(x));
    return lerp(values[i], values[i + 1], x - i);
  };
}

/*
 * Heights are fractions of body height (t = y / H); angle θ runs from the front (+z) towards +x.
 * The "envelope" is the outline a garment can't go inside: the torso above the hips, the hull of
 * both legs below. Dresses are built against it so a fitted skirt never cuts between the legs.
 */
function createBodyModel(m) {
  const H = m.height / 100, s = H / 1.65;
  const underbust = Math.max(m.waist + 4, m.bust - 12);
  const bustAmp = clamp(0.12 + (m.bust - underbust - 12) * 0.012, 0.06, 0.26);
  const buttAmp = clamp(0.07 + (m.hip - m.waist - 24) * 0.004, 0.04, 0.14);

  const bodyBump = (t, θ) =>
    bustAmp * bell(t, T.bust, 0.03) * (angBell(θ, 0.42, 0.3) + angBell(θ, -0.42, 0.3))
    + buttAmp * bell(t, T.hip, 0.04) * (angBell(θ, Math.PI - 0.45, 0.42) + angBell(θ, Math.PI + 0.45, 0.42));
  // Fabric bridges the gap between the breasts and drapes off the bust and seat instead of hugging them.
  const dressBump = (t, θ) =>
    bustAmp * 0.95 * bell(t, T.bust, t < T.bust ? 0.06 : 0.032) * (angBell(θ, 0.36, 0.42) + angBell(θ, -0.36, 0.42))
    + buttAmp * bell(t, T.hip, t < T.hip ? 0.09 : 0.04) * (angBell(θ, Math.PI - 0.4, 0.6) + angBell(θ, Math.PI + 0.4, 0.6));

  const unitPerimeter = (t, k, bump) => ringPerimeter(θ => ellipseRadius(1, k, θ) * (1 + bump(t, θ)));
  const shoulderA = 0.078 * H + m.bust * 0.00045;
  const torsoKeys = [
    { t: 0.455, a: 0.05 * s, k: 0.9 },
    { t: 0.475, circ: m.hip * 0.93, k: 0.74 },
    { t: T.hip, circ: m.hip, k: 0.7 },
    { t: 0.565, circ: lerp(m.waist, m.hip, 0.55), k: 0.7 },
    { t: T.waist, circ: m.waist, k: 0.74 },
    { t: T.underbust, circ: underbust, k: 0.7 },
    { t: T.bust, circ: m.bust, k: 0.66 },
    { t: 0.765, circ: m.bust * 0.93, k: 0.68 },
    { t: 0.798, a: shoulderA, k: 0.45 },
    { t: 0.812, a: shoulderA * 0.83, k: 0.5 },
    { t: 0.824, a: 0.1 * s, k: 0.62 },
    { t: 0.832, a: 0.07 * s, k: 0.8 },
    { t: 0.838, a: 0.045 * s, k: 1 },
  ].map(key => {
    const a = key.a ?? key.circ / 100 / unitPerimeter(key.t, key.k, bodyBump);
    return { t: key.t, a, b: a * key.k };
  });
  const torsoA = monotoneSpline(torsoKeys.map(k => [k.t, k.a]));
  const torsoB = monotoneSpline(torsoKeys.map(k => [k.t, k.b]));

  const thighR = (0.6 * m.hip) / TAU / 100;
  const legR = monotoneSpline([
    [0.02, 0.3], [0.035, 0.37], [0.06, 0.35], [0.13, 0.44], [0.22, 0.62], [0.285, 0.58],
    [0.33, 0.66], [0.4, 0.84], [0.47, 0.97], [0.535, 1],
  ].map(([t, f]) => [t, f * thighR]));
  const legX = monotoneSpline([
    [0.02, 0.078 * s], [0.1, 0.072 * s], [0.285, 0.064 * s], [0.4, 0.074 * s], [0.535, torsoA(T.hip) - thighR * 1.1],
  ]);
  const legBump = (t, θ) => 0.1 * bell(t, 0.22, 0.045) * angBell(θ, Math.PI, 0.9) + 0.04 * bell(t, 0.285, 0.02) * angBell(θ, 0, 0.6);

  const envKeys = [
    ...[0, 0.05, 0.12, 0.2, 0.28, 0.36, 0.42, 0.47].map(t => ({ t, a: legX(t) + legR(t), b: Math.max(legR(t) * 1.3, t < 0.05 ? 0.19 * s : 0) })),
    ...torsoKeys.filter(k => k.t >= T.hip),
  ];
  const envA = monotoneSpline(envKeys.map(k => [k.t, k.a]));
  const envB = monotoneSpline(envKeys.map(k => [k.t, k.b]));
  const bodyRadius = (t, θ) => ellipseRadius(envA(t), envB(t), θ) * (1 + bodyBump(t, θ));

  const armScale = s * Math.sqrt(m.bust / 88);
  const upperLen = 0.186 * H, foreLen = 0.146 * H;
  const arm = {
    upperLen, foreLen, handLen: 0.105 * H,
    shoulderR: 0.046 * armScale, elbowR: 0.03 * armScale, scale: armScale,
    upperR: monotoneSpline([[-upperLen, 0.03], [-0.6 * upperLen, 0.036], [-0.25 * upperLen, 0.041], [0, 0.043]].map(([y, r]) => [y, r * armScale])),
    foreR: monotoneSpline([[-foreLen, 0.021], [-0.8 * foreLen, 0.024], [-0.35 * foreLen, 0.031], [0, 0.029]].map(([y, r]) => [y, r * armScale])),
    frames: [1, -1].map(side => ({ side, origin: new THREE.Vector3(side * (shoulderA - 0.02 * s), 0.785 * H, -0.006 * s), angle: side * 0.28 })),
  };

  return {
    H, s, torsoA, torsoB, envA, envB, legR, legX, legBump, bodyBump, dressBump, bodyRadius, arm,
    bodyCirc: lookupTable(t => ringPerimeter(θ => bodyRadius(t, θ)) * 100),
    dressUnitPerimeter: lookupTable(t => ringPerimeter(θ => ellipseRadius(1, envB(t) / envA(t), θ) * (1 + dressBump(t, θ)))),
    torsoPoint(t, θ, extra = 0) {
      const r = ellipseRadius(torsoA(t), torsoB(t), θ) * (1 + bodyBump(t, θ)) + extra;
      return new THREE.Vector3(r * Math.sin(θ), t * H, r * Math.cos(θ));
    },
  };
}

// Grid of rings (bottom → top) with the seam welded so normals stay smooth all the way round.
function buildSurface(rows, cols, vertexAt, { capBottom = false, capTop = false } = {}) {
  const positions = [], colours = [], indices = [];
  for (let i = 0; i <= rows; i++) {
    for (let j = 0; j < cols; j++) {
      const { p, c } = vertexAt(i / rows, j / cols);
      positions.push(p.x, p.y, p.z);
      if (c) colours.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const a = i * cols + j, b = i * cols + ((j + 1) % cols), c = a + cols, d = b + cols;
      indices.push(a, b, c, b, d, c);
    }
  }
  const addCap = (ringStart, facingUp) => {
    const centre = positions.length / 3;
    let x = 0, y = 0, z = 0;
    for (let j = 0; j < cols; j++) { x += positions[(ringStart + j) * 3]; y += positions[(ringStart + j) * 3 + 1]; z += positions[(ringStart + j) * 3 + 2]; }
    positions.push(x / cols, y / cols, z / cols);
    if (colours.length) colours.push(...colours.slice(ringStart * 3, ringStart * 3 + 3));
    for (let j = 0; j < cols; j++) {
      const p = ringStart + j, q = ringStart + ((j + 1) % cols);
      if (facingUp) indices.push(centre, p, q); else indices.push(centre, q, p);
    }
  };
  if (capBottom) addCap(0, false);
  if (capTop) addCap(rows * cols, true);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  if (colours.length) geometry.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function headGeometry(scale, capAngle = Math.PI, tilt = 0) {
  const geometry = new THREE.SphereGeometry(1, 48, 32, 0, TAU, 0, capAngle);
  if (tilt) geometry.rotateX(tilt);
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    if (y < 0) { x *= 1 - 0.28 * y * y; if (z < 0) z *= 1 + 0.18 * y; }
    pos.setXYZ(i, x * scale.x, y * scale.y, z * scale.z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function shaded(geometry, material) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function ellipsoid(material, sx, sy, sz) {
  const mesh = shaded(new THREE.SphereGeometry(1, 32, 20), material);
  mesh.scale.set(sx, sy, sz);
  return mesh;
}

function limbGeometry(radiusAt, y0, y1) {
  return buildSurface(40, 32, (v, u) => {
    const y = lerp(y0, y1, v), θ = u * TAU, R = radiusAt(y), r = ellipseRadius(R, R * 0.94, θ);
    return { p: new THREE.Vector3(r * Math.sin(θ), y, r * Math.cos(θ)) };
  }, { capBottom: true, capTop: true });
}

function shoulderFrame(frame) {
  const group = new THREE.Group();
  group.position.copy(frame.origin);
  group.rotation.z = frame.angle;
  return group;
}

function buildBody(model, skin, hair) {
  const { H, s, arm } = model;
  const body = new THREE.Group();

  body.add(shaded(buildSurface(160, SEG, (v, u) => ({ p: model.torsoPoint(lerp(0.455, 0.838, v), u * TAU) }), { capBottom: true, capTop: true }), skin));

  for (const side of [1, -1]) {
    body.add(shaded(buildSurface(110, 40, (v, u) => {
      const t = lerp(0.02, 0.535, v), θ = u * TAU, R = model.legR(t);
      const r = ellipseRadius(R, R * 1.02, θ) * (1 + model.legBump(t, θ));
      return { p: new THREE.Vector3(side * model.legX(t) + r * Math.sin(θ), t * H, r * Math.cos(θ)) };
    }, { capBottom: true, capTop: true }), skin));
    const foot = ellipsoid(skin, 0.04 * s, 0.033 * s, 0.115 * s);
    foot.position.set(side * 0.08 * s, 0.034 * s, 0.055 * s);
    foot.rotation.y = side * 0.12;
    body.add(foot);
  }

  const neckR = 0.051 * s;
  body.add(shaded(buildSurface(30, 40, (v, u) => {
    const t = lerp(0.8, 0.9, v), θ = u * TAU, R = neckR * (1 + 0.15 * smoothstep(0.84, 0.8, t)), r = ellipseRadius(R, R * 0.95, θ);
    return { p: new THREE.Vector3(r * Math.sin(θ), t * H, r * Math.cos(θ) - 0.004 * s) };
  }), skin));

  const headScale = new THREE.Vector3(0.074, 0.112, 0.094).multiplyScalar(s);
  const headCentre = new THREE.Vector3(0, 0.928 * H, 0.012 * s);
  const head = shaded(headGeometry(headScale), skin);
  head.position.copy(headCentre);
  const cap = shaded(headGeometry(headScale.clone().multiplyScalar(1.07), Math.PI * 0.6, -0.5), hair);
  cap.position.copy(headCentre);
  const bun = ellipsoid(hair, 0.048 * s, 0.044 * s, 0.048 * s);
  bun.position.copy(headCentre).add(new THREE.Vector3(0, 0.085, -0.075).multiplyScalar(s));
  body.add(head, cap, bun);

  for (const frame of arm.frames) {
    const shoulder = shoulderFrame(frame);
    shoulder.add(ellipsoid(skin, arm.shoulderR, arm.shoulderR, arm.shoulderR));
    shoulder.add(shaded(limbGeometry(arm.upperR, -arm.upperLen, 0), skin));
    const elbow = ellipsoid(skin, arm.elbowR, arm.elbowR, arm.elbowR);
    elbow.position.y = -arm.upperLen;
    shoulder.add(elbow);
    const forearm = new THREE.Group();
    forearm.position.y = -arm.upperLen;
    forearm.rotation.x = -0.12;
    forearm.add(shaded(limbGeometry(arm.foreR, -arm.foreLen, 0), skin));
    const hand = ellipsoid(skin, 0.012 * arm.scale, arm.handLen * 0.5, 0.025 * arm.scale);
    hand.position.y = -arm.foreLen - arm.handLen * 0.42;
    forearm.add(hand);
    shoulder.add(forearm);
    body.add(shoulder);
  }
  return body;
}

const FIT_STOPS = [[-1.5, '#d64541'], [0.5, '#f0a33a'], [2.5, '#3fa66b'], [8, '#3fa66b'], [14, '#4a86d1']].map(([e, hex]) => [e, new THREE.Color(hex)]);
function fitColour(ease) {
  if (ease <= FIT_STOPS[0][0]) return FIT_STOPS[0][1].clone();
  for (let i = 1; i < FIT_STOPS.length; i++) {
    const [e1, c1] = FIT_STOPS[i];
    if (ease <= e1) { const [e0, c0] = FIT_STOPS[i - 1]; return c0.clone().lerp(c1, (ease - e0) / (e1 - e0)); }
  }
  return FIT_STOPS[FIT_STOPS.length - 1][1].clone();
}

function garmentFor(def, size) {
  const chart = SIZE_CHART[size], g = {};
  for (const area of Object.keys(def.designEase)) g[area] = chart[area] + def.designEase[area];
  return g;
}

/*
 * Garment circumference at each height = body circumference + ease, where ease is fixed by the size
 * chart at bust/waist/hip and by the cut elsewhere. Where the garment is smaller than the body it
 * can't pass through her, so it sits on the skin and the fit map turns red.
 */
function buildDress(model, def, garment, fabric, accent) {
  const easeKeys = def.keys(garment)
    .map(k => [k.t, 'abs' in k ? k.abs - model.bodyCirc(k.t) : k.ease])
    .sort((p, q) => p[0] - q[0]);
  const easeAt = monotoneSpline(easeKeys);
  const fold = (t, θ) => {
    const phase = def.folds.count * θ + 2.4 * t;
    const pleat = Math.sin(phase) + 0.18 * Math.sin(2.1 * phase + 1.7 * t);
    return def.folds.amp * smoothstep(def.folds.from, def.hem, t) * pleat;
  };

  const sample = (t, θ, extra = 0) => {
    const a = model.envA(t), b = model.envB(t), ease = easeAt(t);
    const ag = (model.bodyCirc(t) + ease) / 100 / model.dressUnitPerimeter(t);
    const rg = ellipseRadius(ag, (ag * b) / a, θ) * (1 + model.dressBump(t, θ)) * (1 + fold(t, θ));
    const rb = model.bodyRadius(t, θ) + GAP;
    const r = Math.max(rg, rb) + extra;
    const y = t * model.H + GAP * smoothstep(0.79, 0.83, t);
    return { p: new THREE.Vector3(r * Math.sin(θ), y, r * Math.cos(θ)), c: fitColour(rg < rb ? Math.min(ease, 0.3) : ease) };
  };

  const dress = new THREE.Group();
  const add = (geometry, material) => { const mesh = shaded(geometry, material); mesh.userData.fabric = material; dress.add(mesh); };

  const dressHem = def.pants ? 0.47 : def.hem;
  add(buildSurface(150, SEG * 2, (v, u) => { const θ = u * TAU; return sample(lerp(dressHem, def.topT(θ), v), θ); }), fabric);

  if (def.pants) {
    const hipEase = garment.hip - model.bodyCirc(T.hip);
    const legEase = (hipEase + 3) / (TAU * 100);
    for (const side of [1, -1]) {
      add(buildSurface(110, SEG, (v, u) => {
        const t = lerp(0.02, 0.535, v), θ = u * TAU;
        const ankleFolds = smoothstep(0.48, 0.12, t);
        const pleats = ankleFolds * (0.04 * Math.sin(6 * θ + 8 * t + side) + 0.018 * Math.sin(10 * θ - 5 * t));
        const bodyRadius = model.legR(t) * (1 + model.legBump(t, θ)) + GAP;
        const r = Math.max((model.legR(t) + legEase) * (1 + pleats), bodyRadius);
        const p = new THREE.Vector3(side * model.legX(t) + r * Math.sin(θ), t * model.H, r * Math.cos(θ));
        return { p, c: fitColour(hipEase) };
      }), fabric);
    }
  }

  if (def.sash) {
    add(buildSurface(8, SEG * 2, (v, u) => sample(lerp(0.6, 0.642, v), u * TAU, 0.001 + 0.004 * Math.sin(Math.PI * v))), accent);
  }

  if (def.straps) {
    const strapColour = fitColour(5);
    for (const side of [1, -1]) {
      let tShoulder = 0.838;
      while (tShoulder > 0.79 && model.torsoA(tShoulder) < 0.1 * model.s) tShoulder -= 0.001;
      const θFront = side * 0.48, θBack = side * (Math.PI - 0.5);
      const curve = new THREE.CatmullRomCurve3([
        sample(def.topT(θFront) - 0.002, θFront).p,
        model.torsoPoint(0.785, side * 0.55, 0.006),
        new THREE.Vector3(side * 0.1 * model.s, tShoulder * model.H + 0.005, 0),
        model.torsoPoint(0.785, side * (Math.PI - 0.6), 0.006),
        sample(def.topT(θBack) - 0.002, θBack).p,
      ]);
      const geometry = new THREE.TubeGeometry(curve, 48, 0.0028, 8);
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(new Array(geometry.attributes.position.count).fill([strapColour.r, strapColour.g, strapColour.b]).flat(), 3));
      add(geometry, fabric);
    }
  }

  if (def.sleeves) {
    const { arm } = model;
    const sleeveEase = 0.01;
    const sleeveColour = fitColour(sleeveEase * TAU * 100);
    for (const frame of arm.frames) {
      const shoulder = shoulderFrame(frame);
      const geometry = buildSurface(30, 48, (v, u) => {
        const y = lerp(-0.11 * model.s, 0.03 * model.s, v), θ = u * TAU;
        const capR = Math.abs(y) < arm.shoulderR ? Math.sqrt(arm.shoulderR ** 2 - y * y) : 0;
        const r = Math.max(arm.upperR(y), capR) + sleeveEase + 0.006 * smoothstep(-0.03, -0.11, y);
        return { p: new THREE.Vector3(r * Math.sin(θ), y, r * Math.cos(θ)), c: sleeveColour };
      });
      const mesh = shaded(geometry, fabric);
      mesh.userData.fabric = fabric;
      shoulder.add(mesh);
      dress.add(shoulder);
    }
  }
  return dress;
}

function verdictFor(ease) {
  if (ease < 0) return { label: 'Too tight', colour: 'var(--tight)' };
  if (ease < 1.5) return { label: 'Snug', colour: 'var(--snug)' };
  if (ease < 8) return { label: 'Good fit', colour: 'var(--good)' };
  return { label: 'Loose', colour: 'var(--loose)' };
}

function recommendSize(def, body) {
  return SIZES.find(size => {
    const g = garmentFor(def, size);
    return Object.keys(g).every(area => g[area] - body[area] >= 0);
  }) ?? null;
}

// ---------- scene ----------

const stage = root.querySelector('#stage');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
} catch (err) {
  console.error('[Drape] WebGL unavailable', err);
  stage.insertAdjacentHTML('beforeend', '<p class="no-webgl">Your browser can\'t show 3D graphics, so the fitting room is unavailable here.</p>');
}

const state = {
  body: initialBody,
  dressId: productDressId,
  size: productDress ? recommendSize(productDress, initialBody) ?? 'M' : 'M',
  colour: Object.fromEntries(Object.keys(fittingDresses).map(id => [id, 0])),
  fitMap: false,
};

if (onSubmitRequest) {
  const requestLink = document.createElement('a');
  requestLink.href = '#design-request';
  requestLink.className = 'pill';
  requestLink.textContent = 'Request this design';
  const handleDesignRequest = event => {
    event.preventDefault();
    const definition = fittingDresses[state.dressId];
    onSubmitRequest({
      product: selectedProduct ?? {
        name: definition.name,
        category: definition.blurb,
        image: definition.image ?? '',
      },
      productName: selectedProduct?.name ?? definition.name,
      styleName: definition.name,
      size: state.size,
      color: definition.colours[state.colour[state.dressId]][0],
      measurements: { ...state.body },
      stylePreferences: { ...preferenceRef.current },
    });
  };
  requestLink.addEventListener('click', handleDesignRequest);
  root.querySelector('.nav nav').append(requestLink);
  cleanupCallbacks.push(() => requestLink.removeEventListener('click', handleDesignRequest));
}

if (renderer) {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  stage.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(renderer), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 50);
  camera.position.set(0.9, 1.15, 4.4);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0.86, 0);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 1.2;
  controls.maxDistance = 6;
  controls.maxPolarAngle = Math.PI * 0.55;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.2;
  controls.update();
  controls.saveState();

  const key = new THREE.DirectionalLight(0xffffff, 1.8);
  key.position.set(2.2, 4, 3);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -1.2, right: 1.2, top: 2.2, bottom: -0.2, near: 0.5, far: 10 });
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  const rim = new THREE.DirectionalLight(0xffe8d6, 0.9);
  rim.position.set(-3, 2.5, -2.5);
  scene.add(key, rim, new THREE.HemisphereLight(0xfff6ec, 0xc9b49a, 0.35));

  const ground = new THREE.Mesh(new THREE.CircleGeometry(1.4, 64), new THREE.ShadowMaterial({ opacity: 0.16 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const skin = new THREE.MeshPhysicalMaterial({ color: 0xe5c3a8, roughness: 0.55, sheen: 0.25, sheenColor: 0xffe2d0 });
  const hair = new THREE.MeshPhysicalMaterial({ color: 0x2b1d16, roughness: 0.45, sheen: 0.6, sheenColor: 0x8a6a55, side: THREE.DoubleSide });
  const fitMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide });
  const fabrics = Object.fromEntries(Object.entries(fittingDresses).map(([id, d]) => [id, new THREE.MeshPhysicalMaterial({
    roughness: d.fabric.roughness, sheen: d.fabric.sheen, sheenRoughness: d.fabric.sheenRoughness, side: THREE.DoubleSide,
  })]));
  const sashMaterial = new THREE.MeshPhysicalMaterial({ roughness: 0.35, sheen: 0.6, side: THREE.DoubleSide });

  let model, bodyGroup, dressGroup, dropStart = 0;
  let pending = { body: true, dress: true };

  const disposeGroup = group => group?.traverse(o => o.geometry?.dispose());

  function applyColours() {
    const def = fittingDresses[state.dressId];
    const hex = def.colours[state.colour[state.dressId]][1];
    const fabric = fabrics[state.dressId];
    fabric.color.set(hex);
    fabric.sheenColor.set(hex).offsetHSL(0, 0, 0.15);
    sashMaterial.color.set(hex).offsetHSL(0, -0.1, 0.12);
    sashMaterial.sheenColor.copy(sashMaterial.color);
  }

  function applyFitMap() {
    dressGroup?.traverse(o => { if (o.isMesh) o.material = state.fitMap ? fitMaterial : o.userData.fabric; });
  }

  function rebuild() {
    if (pending.body) {
      model = createBodyModel(state.body);
      disposeGroup(bodyGroup);
      scene.remove(bodyGroup);
      bodyGroup = buildBody(model, skin, hair);
      scene.add(bodyGroup);
    }
    const def = fittingDresses[state.dressId];
    disposeGroup(dressGroup);
    scene.remove(dressGroup);
    dressGroup = buildDress(model, def, garmentFor(def, state.size), fabrics[state.dressId], sashMaterial);
    scene.add(dressGroup);
    applyColours();
    applyFitMap();
    if (pending.dropIn) dropStart = performance.now();
    pending = {};
  }

  function resize() {
    const { clientWidth: w, clientHeight: h } = stage;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(stage);
  cleanupCallbacks.push(() => resizeObserver.disconnect());
  resize();

  renderer.setAnimationLoop(now => {
    if (pending.body || pending.dress) rebuild();
    if (dressGroup) {
      const p = clamp((now - dropStart) / 600, 0, 1);
      dressGroup.position.y = 0.12 * (1 - p) ** 3;
    }
    controls.update();
    renderer.render(scene, camera);
  });

  window.drape = {
    requestBody: () => { pending.body = true; pending.dress = true; },
    requestDress: dropIn => { pending.dress = true; pending.dropIn = dropIn; },
    applyColours,
    applyFitMap,
    setAutoRotate: on => { controls.autoRotate = on; },
    resetView: () => controls.reset(),
  };
}

// ---------- UI ----------

const $ = id => document.getElementById(id);
const scene3d = window.drape;

function renderDressList() {
  const dressList = $('dressList');
  dressList.classList.toggle('has-selected-product', Boolean(productDress));
  dressList.innerHTML = Object.entries(fittingDresses).map(([id, d]) => `
    <button class="dress" data-dress="${id}" aria-pressed="${id === state.dressId}">
      ${d.image
    ? `<img class="product-image" src="${escapeHtml(d.image)}" alt="">`
    : `<svg viewBox="0 0 40 60" aria-hidden="true"><path d="${escapeHtml(d.icon)}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/></svg>`}
      <strong>${escapeHtml(d.name)}</strong><small>${escapeHtml(d.blurb)}</small>
    </button>`).join('');
}

function renderSizes() {
  const best = recommendSize(fittingDresses[state.dressId], state.body);
  $('sizeList').innerHTML = SIZES.map(size =>
    `<button class="chip${size === best ? ' best' : ''}" data-size="${size}" aria-pressed="${size === state.size}">${size}</button>`).join('');
  $('sizeLabel').textContent = `UK ${({ XS: 6, S: 8, M: 10, L: 12, XL: 14 })[state.size]}`;
  $('bestSize').innerHTML = best
    ? `Best size for your measurements: <b>${best}</b>${best === state.size ? '' : ` · <a href="#" data-size="${best}">switch</a>`}`
    : 'Your measurements are above this dress\'s XL. Check the size guide below.';
}

function renderSwatches() {
  const def = fittingDresses[state.dressId], chosen = state.colour[state.dressId];
  $('swatchList').innerHTML = def.colours.map(([name, hex], i) =>
    `<button class="swatch" data-colour="${i}" aria-pressed="${i === chosen}" aria-label="${name}" title="${name}" style="background:${hex}"></button>`).join('');
  $('colourLabel').textContent = def.colours[chosen][0];
}

function renderFit() {
  const def = fittingDresses[state.dressId], g = garmentFor(def, state.size);
  $('fitRows').innerHTML = AREAS.map(area => {
    if (!(area in g)) return `<tr><td>${AREA_LABEL[area]}</td><td>${state.body[area]}</td><td>Flared</td><td><span class="tag" style="--c: var(--loose)">Relaxed</span></td></tr>`;
    const ease = g[area] - state.body[area], v = verdictFor(ease);
    return `<tr><td>${AREA_LABEL[area]}</td><td>${state.body[area]}</td><td>${g[area]}</td><td><span class="tag" style="--c: ${v.colour}">${v.label} (${ease > 0 ? '+' : ''}${ease})</span></td></tr>`;
  }).join('');
  $('stageLabel').innerHTML = `${escapeHtml(def.name)}<small>Size ${state.size} · ${escapeHtml(def.colours[state.colour[state.dressId]][0])}</small>`;
}

const MEASURES = [
  { key: 'height', label: 'Height', min: 150, max: 185 },
  { key: 'bust', label: 'Bust', min: 76, max: 112 },
  { key: 'waist', label: 'Waist', min: 56, max: 96 },
  { key: 'hip', label: 'Hips', min: 82, max: 120 },
];
$('measureList').innerHTML = MEASURES.map(m => `
  <label class="measure">${m.label}
    <input type="range" min="${m.min}" max="${m.max}" step="1" value="${state.body[m.key]}" data-measure="${m.key}">
    <output id="out-${m.key}">${state.body[m.key]}</output>
  </label>`).join('');

$('sizeChart').querySelector('tbody').innerHTML = SIZES.map(size =>
  `<tr><td>${size}</td><td>${SIZE_CHART[size].bust}</td><td>${SIZE_CHART[size].waist}</td><td>${SIZE_CHART[size].hip}</td></tr>`).join('');

function renderAll() { renderDressList(); renderSizes(); renderSwatches(); renderFit(); }

$('dressList').addEventListener('click', e => {
  const btn = e.target.closest('[data-dress]');
  if (!btn || btn.dataset.dress === state.dressId) return;
  state.dressId = btn.dataset.dress;
  renderAll();
  scene3d?.requestDress(true);
});

const handleSizeClick = e => {
  const btn = e.target.closest('[data-size]');
  if (!btn || !root.contains(btn)) return;
  e.preventDefault();
  state.size = btn.dataset.size;
  renderSizes();
  renderFit();
  scene3d?.requestDress(false);
};
root.addEventListener('click', handleSizeClick);
cleanupCallbacks.push(() => root.removeEventListener('click', handleSizeClick));

$('swatchList').addEventListener('click', e => {
  const btn = e.target.closest('[data-colour]');
  if (!btn) return;
  state.colour[state.dressId] = Number(btn.dataset.colour);
  renderSwatches();
  renderFit();
  scene3d?.applyColours();
});

$('measureList').addEventListener('input', e => {
  const key = e.target.dataset.measure;
  if (!key) return;
  state.body[key] = Number(e.target.value);
  $(`out-${key}`).textContent = e.target.value;
  renderSizes();
  renderFit();
  scene3d?.requestBody();
});

$('fitToggle').addEventListener('change', e => {
  state.fitMap = e.target.checked;
  $('legend').classList.toggle('on', state.fitMap);
  scene3d?.applyFitMap();
});

$('rotateBtn').addEventListener('click', e => {
  const on = e.currentTarget.getAttribute('aria-pressed') !== 'true';
  e.currentTarget.setAttribute('aria-pressed', on);
  scene3d?.setAutoRotate(on);
});
$('resetBtn').addEventListener('click', () => scene3d?.resetView());

renderAll();
  cleanupCallbacks.push(() => {
    if (typeof renderer !== "undefined" && renderer) {
      renderer.setAnimationLoop(null);
      renderer.dispose();
    }
    if (window.drape) delete window.drape;
  });

    })();

    return () => {
      cleanupCallbacks.forEach((cleanup) => cleanup());
      styleElement.remove();
      root.innerHTML = "";
    };
  }, [selectedProduct, onSubmitRequest]);

  const sleeveOptions = outfitComponents.filter(component => component.type === "Sleeve");
  const bottomOptions = outfitComponents.filter(component => component.type === "Bottom");
  preferenceRef.current = {
    neckline,
    sleeve: sleeveOptions.find(option => option.id === sleeve)?.name ?? "",
    bottom: bottomOptions.find(option => option.id === bottom)?.name ?? "",
  };

  const necklines = [
    ["Boat", boat], ["Crew", crew], ["Halter", halter], ["Jewel", jewel],
    ["Plunging", plunging], ["Scoop", scoop], ["Split neck", splitneck],
    ["Square", square], ["Surplice", surplice], ["Sweetheart", sweetheart], ["V-neck", vneck],
  ];

  return <>
    <div ref={rootRef} className="drape-react-root" />
    <section aria-labelledby="neckline-heading" className="border-t border-[#e3d9cc] bg-[#f6f1ea] px-5 py-12 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl">
        <p className="text-[10px] font-semibold uppercase tracking-[.2em] text-[#a4482a]">Make it yours</p>
        <h2 id="neckline-heading" className="mt-2 font-serif text-3xl text-[#1f1b18]">Choose your neckline</h2>
        <p className="mt-2 text-sm text-[#6f655c]">Select a shape to include with your design preferences.</p>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {necklines.map(([name, image]) => <button key={name} type="button" aria-pressed={neckline === name} onClick={() => setNeckline(name)} className={`overflow-hidden rounded-xl border bg-[#fffdf9] text-left transition ${neckline === name ? "border-[#1f1b18] ring-1 ring-[#1f1b18]" : "border-[#e3d9cc] hover:border-[#a4482a]"}`}>
            <img src={image} alt={`${name} neckline`} className="h-36 w-full object-cover object-top" />
            <span className="block px-3 py-2 text-xs font-medium text-[#1f1b18]">{name}</span>
          </button>)}
        </div>
      </div>
    </section>
    {[{ type: "Sleeve", options: sleeveOptions, value: sleeve, onChange: setSleeve }, { type: "Bottom", options: bottomOptions, value: bottom, onChange: setBottom }].map(({ type, options, value, onChange }) => <section key={type} aria-labelledby={`${type.toLowerCase()}-heading`} className="border-t border-[#e3d9cc] bg-[#fffdf9] px-5 py-10 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl">
        <p className="text-[10px] font-semibold uppercase tracking-[.2em] text-[#a4482a]">Make it yours</p>
        <h2 id={`${type.toLowerCase()}-heading`} className="mt-2 font-serif text-3xl text-[#1f1b18]">Choose your {type.toLowerCase()} design</h2>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {options.map(option => <button key={option.id} type="button" aria-pressed={value === option.id} onClick={() => onChange(option.id)} className={`overflow-hidden rounded-xl border bg-white text-left transition ${value === option.id ? "border-[#1f1b18] ring-1 ring-[#1f1b18]" : "border-[#e3d9cc] hover:border-[#a4482a]"}`}>
            <img src={option.image} alt={option.name} className="h-36 w-full object-cover object-top" />
            <span className="block px-3 py-2 text-xs font-medium text-[#1f1b18]">{option.name}</span>
            {option.description && <span className="block px-3 pb-3 text-xs text-[#6f655c]">{option.description}</span>}
          </button>)}
          {options.length === 0 && <p className="col-span-full text-sm text-[#6f655c]">No {type.toLowerCase()} designs are available yet.</p>}
        </div>
      </div>
    </section>)}
  </>;
}


