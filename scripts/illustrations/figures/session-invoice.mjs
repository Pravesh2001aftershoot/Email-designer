// Invoice: a thermal receipt printer printing the session invoice. The
// receipt, curling out of the slot with its rules and total, is the lit part.
import { scene, k } from "../lib.mjs";

const BODY = { x: -42, y: -38, w: 84, d: 76, r: 9 };
const FOOT_Z = -4;
const BODY_H = 26;
const LID_SEAM = 17;
const SLOT_Y = 8;
const PAPER = [-17, 17];
const SPARE = [30, -66];
const SPARE_R = 11;
const SPARE_H = 28;

// The receipt's centreline in the y–z plane, from the slot up and over.
const CURVE = [
  [SLOT_Y, BODY_H],
  [SLOT_Y - 0.6, BODY_H + 12],
  [SLOT_Y - 0.6, BODY_H + 26],
  [SLOT_Y + 0.4, BODY_H + 38],
  [SLOT_Y + 2.6, BODY_H + 47],
  [SLOT_Y + 6.4, BODY_H + 53],
  [SLOT_Y + 11, BODY_H + 55.4],
  [SLOT_Y + 15.4, BODY_H + 54.6],
  [SLOT_Y + 18.8, BODY_H + 51.6],
  [SLOT_Y + 20.6, BODY_H + 47.4],
];

/** Points every `step` along a polyline, with their arc length. */
function resample(points, step) {
  const out = [{ p: points[0], s: 0 }];
  let s = 0;
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(1, Math.ceil(len / step));
    for (let j = 1; j <= n; j++) out.push({ p: [a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n], s: s + (len * j) / n });
    s += len;
  }
  return out;
}

export default {
  id: "session-invoice",
  label: "Receipt printer",
  alt: "A receipt printer printing an invoice that curls out of its slot",
  build() {
    const s = scene(
      [...k.boxCorners(BODY, FOOT_Z, BODY_H), [0, SLOT_Y, BODY_H + 56], [SPARE[0] + SPARE_R, SPARE[1] - SPARE_R, 0], [SPARE[0], SPARE[1] + SPARE_R, SPARE_H]],
      { pad: 34 },
    );
    const { P, at, S, L, D, slab, cyl, halo, feet, faceX, faceY, top } = s;
    const out = [];

    // ── spare paper roll standing behind the printer ──
    out.push(halo({ x: SPARE[0] - SPARE_R, y: SPARE[1] - SPARE_R, w: SPARE_R * 2, d: SPARE_R * 2, r: SPARE_R }, 0, 1));
    out.push(cyl(SPARE[0], SPARE[1], SPARE_R, 0, SPARE_H, { tone: "mid" }, 56, 0.5));
    out.push(L(k.sideArc(SPARE[0], SPARE[1], SPARE_R, SPARE_H - 6, P, 32), { tone: "faint" }));
    out.push(L(k.sideArc(SPARE[0], SPARE[1], SPARE_R, 6, P, 32), { tone: "faint" }));
    for (const r of [8.6, 6.2]) out.push(L(k.ring(SPARE[0], SPARE[1], r, SPARE_H, P, 40), { tone: "faint" }));
    out.push(`<path class="iso-shade" data-shade="0" d="${k.onTop(k.circleRing(SPARE[0], SPARE[1], 3.6, 28), SPARE_H, P, true)}"/>`);
    out.push(L(k.ring(SPARE[0], SPARE[1], 3.6, SPARE_H, P, 28), { tone: "mid" }));
    out.push(L(k.ring(SPARE[0], SPARE[1], 4.4, SPARE_H, P, 28), { tone: "lo" }));

    // ── printer body ──
    out.push(halo(BODY, FOOT_Z, 2));
    out.push(feet(BODY, 11, 4, FOOT_Z, 0));
    out.push(
      S(k.slabOf(BODY, 0, BODY_H, P, 8, 1.2), {
        tone: "mid",
        inner: L(k.sideSeam(BODY, LID_SEAM, P, 8), { tone: "lo" }) + L(k.sideSeam(BODY, 4, P, 8), { tone: "faint" }),
      }),
    );
    // lid: a groove round the top, a window over the paper roll
    out.push(L(k.planOutline(k.insetPlan(BODY, 3.5), BODY_H, P, 6), { tone: "faint" }));
    const WIN = { x: -26, y: -30, w: 52, d: 30, r: 3 };
    out.push(`<path class="iso-shade" data-shade="1" d="${k.onTop(k.ringOf(WIN, 4), BODY_H, P, true)}"/>`);
    out.push(L(k.planOutline(WIN, BODY_H, P, 4), { tone: "lo" }));
    // the roll seen through the window: its near edge and core
    const tp = top(BODY_H);
    out.push(L(tp.path([[-22, -12], [22, -12]]), { tone: "faint" }));
    out.push(L(tp.path([[-22, -21], [22, -21]]), { tone: "faint" }));
    out.push(L(tp.path([[-22, -12], [-22, -21]]), { tone: "faint" }));
    out.push(L(tp.path([[22, -12], [22, -21]]), { tone: "faint" }));
    out.push(L(tp.path([[-26, -16.5], [26, -16.5]]), { tone: "lo" }));

    // paper slot and serrated tear bar
    out.push(`<path class="iso-shade" data-shade="0" d="${tp.rect(PAPER[0] - 4, SLOT_Y - 1.4, PAPER[1] + 4, SLOT_Y + 0.8)}"/>`);
    out.push(L(tp.rect(PAPER[0] - 4, SLOT_Y - 1.4, PAPER[1] + 4, SLOT_Y + 0.8), { tone: "lo" }));
    const BAR = { x: PAPER[0] - 7, y: SLOT_Y + 1.6, w: PAPER[1] - PAPER[0] + 14, d: 3.2, r: 1 };

    // feed button, power LED and status lights at the front
    out.push(slab({ x: 18, y: 22, w: 12, d: 8, r: 2 }, BODY_H, 1.6, { tone: "mid" }, 3, 0.4));
    out.push(L(k.planOutline({ x: 20, y: 24, w: 8, d: 4, r: 1.2 }, BODY_H + 1.6, P, 3), { tone: "faint" }));
    out.push(cyl(-26, 26, 2.2, BODY_H, 1, { tone: "mid" }, 16));
    out.push(D([[-26, 26, BODY_H + 1]], { size: 0.9, tone: "hi" }));
    out.push(D([[-18, 26, BODY_H], [-12, 26, BODY_H]], { size: 0.7, tone: "lo" }));
    out.push(s.labelPlate({ x: -8, y: 22, w: 20, d: 9, r: 1 }, BODY_H, { lines: [0.8, 0.5] }));

    // front face: a brand plate and a cash-drawer port
    const front = BODY.y + BODY.d;
    const fy = faceY(front);
    out.push(L(fy.rect(-22, 5, -6, 10), { tone: "lo" }));
    out.push(L(fy.path([[-20, 7.5], [-10, 7.5]]), { tone: "faint", free: true }));
    // lid release on the right face, and a vent row
    const fx = faceX(BODY.x + BODY.w);
    out.push(slab({ x: BODY.x + BODY.w - 0.3, y: 10, w: 1.6, d: 10, r: 0.6 }, 19, 4, { tone: "mid" }, 2, 0.3));
    for (let i = 0; i < 7; i++) {
      const a = -30 + i * 4.4;
      out.push(L(fx.path([[a, 5], [a + 1.8, 5], [a + 1.8, 11], [a, 11]], true), { tone: "lo" }));
    }

    // ── the receipt: the lit part ──
    const pts = resample(CURVE, 1.6);
    const total = pts[pts.length - 1].s;
    const V = [Math.cos((45 * Math.PI) / 180), Math.sin((45 * Math.PI) / 180)];
    const quad = (a, b) => [at([PAPER[0], a.p[0], a.p[1]]), at([PAPER[1], a.p[0], a.p[1]]), at([PAPER[1], b.p[0], b.p[1]]), at([PAPER[0], b.p[0], b.p[1]])];
    const sheets = [];
    for (let i = 1; i < pts.length; i++) {
      const [a, b] = [pts[i - 1], pts[i]];
      // printed side normal points toward +y: (dz, -dy) rotated
      const dy = b.p[0] - a.p[0];
      const dz = b.p[1] - a.p[1];
      const facing = dz * V[1] - dy * 0.5;
      const cls = facing >= 0 ? "iso-top" : "iso-shade";
      sheets.push(`<path class="${cls}"${cls === "iso-shade" ? ' data-shade="1"' : ""} d="${k.pathOf(quad(a, b), true)}"/>`);
    }
    const edge = (x) => k.pathOf(pts.map((q) => at([x, q.p[0], q.p[1]])));
    const endLine = (q) => k.pathOf([at([PAPER[0], q.p[0], q.p[1]]), at([PAPER[1], q.p[0], q.p[1]])]);
    // printed lines across the sheet at arc length s (from the slot)
    const across = (sAt, from, to) => {
      const q = pts.reduce((best, c) => (Math.abs(c.s - sAt) < Math.abs(best.s - sAt) ? c : best));
      return k.pathOf([at([from, q.p[0], q.p[1]]), at([to, q.p[0], q.p[1]])]);
    };
    const printed = [];
    // header: studio name and two address lines
    printed.push(`<path class="iso-line" data-tone="lit" data-heavy="" data-free="" d="${across(45, -9, 9)}"/>`);
    printed.push(L(across(42, -11, 11), { tone: "lo", free: true }));
    printed.push(L(across(39.5, -7, 7), { tone: "lo", free: true }));
    // item lines with prices at the right
    for (const [sAt, w] of [[35, 0.7], [32, 0.55], [29, 0.65]]) {
      printed.push(L(across(sAt, PAPER[0] + 3, PAPER[0] + 3 + 22 * w), { tone: "lo", free: true }));
      printed.push(L(across(sAt, PAPER[1] - 8, PAPER[1] - 3), { tone: "lo", free: true }));
    }
    // a rule, then the total in the accent
    printed.push(L(across(26, PAPER[0] + 3, PAPER[1] - 3), { tone: "mid", free: true }));
    printed.push(`<path class="iso-line" data-tone="lit" data-heavy="" data-free="" d="${across(22.5, PAPER[0] + 3, PAPER[0] + 12)}"/>`);
    printed.push(`<path class="iso-line" data-tone="lit" data-heavy="" data-free="" d="${across(22.5, PAPER[1] - 10, PAPER[1] - 3)}"/>`);
    // a small QR-like block for payment, bottom left
    for (let r = 0; r < 4; r++) printed.push(L(across(9 + r * 1.6, PAPER[0] + 3, PAPER[0] + 3 + [5, 2, 4, 5][r]), { tone: "mid", free: true }));
    printed.push(L(across(10.5, PAPER[0] + 11, PAPER[1] - 3), { tone: "faint", free: true }));

    out.push(
      `<g class="iso-solid" data-lit="">${sheets.join("")}${printed.join("")}` +
        `<path class="iso-line iso-edge" data-tone="lit" d="${edge(PAPER[0])}"/>` +
        `<path class="iso-line iso-edge" data-tone="lit" d="${edge(PAPER[1])}"/>` +
        `<path class="iso-line iso-edge" data-tone="lit" d="${endLine(pts[pts.length - 1])}"/></g>`,
    );

    // tear bar in front of the paper, with its teeth along the near edge
    out.push(S(k.slabOf(BAR, BODY_H, 1.4, P, 3, 0.3), { tone: "mid" }));
    const teeth = [];
    for (let x = BAR.x + 1.5; x < BAR.x + BAR.w - 1; x += 1.6) teeth.push([x, BAR.y + BAR.d - 0.2], [x + 0.8, BAR.y + BAR.d + 0.8]);
    out.push(L(k.onTop([[BAR.x + 0.6, BAR.y + BAR.d - 0.2], ...teeth, [BAR.x + BAR.w - 0.6, BAR.y + BAR.d - 0.2]], BODY_H + 1.4, P), { tone: "lo" }));
    out.push(D([[BAR.x + 2, BAR.y + 1.6, BODY_H + 1.4], [BAR.x + BAR.w - 2, BAR.y + 1.6, BODY_H + 1.4]], { size: 0.45 }));

    return out.join("");
  },
};
