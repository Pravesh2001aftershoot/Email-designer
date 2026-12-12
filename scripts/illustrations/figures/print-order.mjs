// Print order confirmed: the order is packed, taped and labelled, sitting on
// a postal scale ready to go. The shipping label is the lit part.
import { scene, k } from "../lib.mjs";

const BASE = { x: -60, y: -46, w: 120, d: 92, r: 6 };
const BASE_Z = 0;
const BASE_H = 13;
const FOOT_Z = -5;
const PLAT = { x: -52, y: -40, w: 104, d: 80, r: 4 };
const PLAT_Z = 17;
const PLAT_H = 4;
const MAT = k.insetPlan(PLAT, 4);
const BOX = { x: -36, y: -27, w: 72, d: 54, r: 0.8 };
const BOX_Z = PLAT_Z + PLAT_H + 0.6;
const BOX_H = 46;
const BOX_TOP = BOX_Z + BOX_H;
const TAPE_W = 9;
const ROLL = [92, -30];

export default {
  id: "print-order",
  label: "Packed parcel",
  alt: "A packed, taped parcel with a shipping label on a postal scale",
  build() {
    const s = scene(
      [...k.boxCorners(BASE, FOOT_Z, BASE_H), ...k.boxCorners(BOX, BOX_Z, BOX_TOP), [ROLL[0] + 15, ROLL[1] - 15, 0], [ROLL[0] - 15, ROLL[1] + 15, 0]],
      { pad: 34 },
    );
    const { P, S, L, D, slab, cyl, halo, feet, screws, faceX, faceY, top } = s;
    const out = [];

    // ── the scale ──
    out.push(halo(BASE, FOOT_Z, 2));
    out.push(feet(BASE, 9, 4.2, FOOT_Z, BASE_Z));
    out.push(S(k.slabOf(BASE, BASE_Z, BASE_H, P, 8, 1.2), { tone: "mid", inner: L(k.sideSeam(BASE, 4, P, 8), { tone: "faint" }) }));
    out.push(L(k.planOutline(k.insetPlan(BASE, 3), BASE_H, P, 6), { tone: "faint" }));
    out.push(screws(k.corners(BASE, 5), BASE_H, 1.4));
    // level bubble at the near corner
    out.push(L(k.ring(BASE.x + BASE.w - 5.5, 0, 2.2, BASE_H, P, 18), { tone: "lo" }));
    out.push(D([[BASE.x + BASE.w - 5.5, 0, BASE_H]], { size: 0.8, tone: "mid" }));

    // display bezel and window on the front (+y) face
    const front = BASE.y + BASE.d;
    const bezel = { x: -42, y: front - 0.2, w: 40, d: 2.2, r: 0.6 };
    out.push(slab(bezel, 2.6, 8, { tone: "mid" }, 3, 0.3));
    const fy = faceY(front + 2);
    out.push(`<path class="iso-shade" data-shade="0" d="${fy.rect(-39.5, 4.4, -4.5, 9)}"/>`);
    out.push(L(fy.rect(-39.5, 4.4, -4.5, 9), { tone: "lo" }));
    out.push(k.faceTextSvg(k.sideMatrix([-6, front + 2, 5.1], 5.1, P, "left"), "1.84 kg", { size: 3.4, tone: "hi", anchor: "end" }));
    // tare and unit buttons
    for (const x of [6, 15]) {
      out.push(slab({ x, y: front - 0.2, w: 6, d: 1.8, r: 0.8 }, 4.4, 4.6, { tone: "mid" }, 3, 0.3));
      out.push(D([[x + 3, front + 1.6, 6.7]], { size: 0.45 }));
    }
    // vents on the right (+x) face: closed slots
    const fx = faceX(BASE.x + BASE.w);
    for (let i = 0; i < 6; i++) {
      const a = -30 + i * 5;
      out.push(L(fx.path([[a, 4.5], [a + 2, 4.5], [a + 2, 9], [a, 9]], true), { tone: "lo" }));
    }

    // centre post and platform
    out.push(cyl(0, 0, 6, BASE_H, PLAT_Z - BASE_H, { tone: "mid" }, 28));
    out.push(halo(k.insetPlan(PLAT, 6), BASE_H, 0.5));
    out.push(S(k.slabOf(PLAT, PLAT_Z, PLAT_H, P, 6, 0.8), { tone: "mid" }));
    // rubber mat with ribs running edge to edge
    out.push(slab(MAT, PLAT_Z + PLAT_H, 0.6, { tone: "lo", crease: "none" }, 4));
    const ribs = [];
    for (let y = MAT.y + 4; y < MAT.y + MAT.d - 2; y += 4) ribs.push(k.lineOnTop([MAT.x + 0.6, y], [MAT.x + MAT.w - 0.6, y], PLAT_Z + PLAT_H + 0.6, P));
    out.push(L(ribs.join(""), { tone: "faint" }));

    // ── the parcel ──
    out.push(halo(k.insetPlan(BOX, 2), BOX_Z, 0.5));
    out.push(S(k.slabOf(BOX, BOX_Z, BOX_H, P, 2, 0), { tone: "hi", crease: "lo" }));
    // top flaps meet along x; the seam is under the tape. Flap folds on the faces:
    out.push(L(k.sideSeam(BOX, BOX_TOP - 1.2, P, 2), { tone: "faint" }));
    // tape across the top and down both visible ends
    const tapeTop = { x: BOX.x - 0.3, y: -TAPE_W / 2, w: BOX.w + 0.6, d: TAPE_W, r: 0 };
    out.push(slab(tapeTop, BOX_TOP, 0.35, { tone: "mid", crease: "none" }, 1));
    const ex = faceX(BOX.x + BOX.w + 0.3);
    out.push(`<path class="iso-shade" data-shade="2" d="${ex.rect(-TAPE_W / 2, BOX_TOP - 18, TAPE_W / 2, BOX_TOP + 0.35)}"/>`);
    out.push(L(ex.path([[-TAPE_W / 2, BOX_TOP + 0.35], [-TAPE_W / 2, BOX_TOP - 18], [TAPE_W / 2, BOX_TOP - 18], [TAPE_W / 2, BOX_TOP + 0.35]]), { tone: "mid" }));
    // tape torn edge zig-zag at the bottom of the tab
    // (part of the outline above: a straight cut reads as a clean tear)

    // hand holes: closed stadium slots on both visible faces
    const slot = (pl, a, b, w, h) => {
      const r = h / 2;
      const pts = [];
      for (let i = 0; i <= 10; i++) pts.push([a + w / 2 - r + r * Math.cos(-Math.PI / 2 + (i / 10) * Math.PI), b + r * Math.sin(-Math.PI / 2 + (i / 10) * Math.PI)]);
      for (let i = 0; i <= 10; i++) pts.push([a - w / 2 + r + r * Math.cos(Math.PI / 2 + (i / 10) * Math.PI), b + r * Math.sin(Math.PI / 2 + (i / 10) * Math.PI)]);
      return `<path class="iso-shade" data-shade="0" d="${pl.path(pts, true)}"/>` + L(pl.path(pts, true), { tone: "mid" });
    };
    const fy2 = faceY(BOX.y + BOX.d);
    out.push(slot(fy2, 0, BOX_TOP - 10, 16, 5));
    out.push(slot(faceX(BOX.x + BOX.w), 14, BOX_TOP - 30, 12, 4.4));
    // "this way up" arrows printed on the front face
    for (const a of [-22, -14]) {
      out.push(L(fy2.path([[a, BOX_Z + 8], [a, BOX_Z + 17]]), { tone: "lo", free: true }));
      out.push(L(fy2.path([[a - 2.6, BOX_Z + 14], [a, BOX_Z + 17], [a + 2.6, BOX_Z + 14]]), { tone: "lo", free: true }));
    }
    // fragile glass mark: a small cup outline
    out.push(L(fy2.path([[15, BOX_Z + 17], [16, BOX_Z + 12], [18, BOX_Z + 11], [20, BOX_Z + 12], [21, BOX_Z + 17]]), { tone: "lo", free: true }));
    out.push(L(fy2.path([[18, BOX_Z + 11], [18, BOX_Z + 7], [16, BOX_Z + 7], [20, BOX_Z + 7]]), { tone: "lo", free: true }));

    // ── shipping label: the lit part ──
    const LABEL = { x: -28, y: 8, w: 40, d: 15, r: 0.8 };
    const lz = BOX_TOP + 0.5;
    out.push(S(k.slabOf(LABEL, BOX_TOP, 0.5, P, 2), { tone: "hi", lit: true, crease: "none" }));
    const tl = top(lz);
    // barcode: bars of varying weight
    const bars = [];
    let x = LABEL.x + 3;
    const pattern = [1, 2, 1, 1, 3, 1, 2, 1, 1, 2, 3, 1, 1, 2, 1];
    for (const w of pattern) {
      bars.push(tl.path([[x, LABEL.y + 2.4], [x, LABEL.y + 8]]));
      x += 0.55 * w + 0.55;
    }
    out.push(L(bars.join(""), { tone: "lit", free: true }));
    // address lines
    out.push(L(k.lineOnTop([LABEL.x + 3, LABEL.y + 10.6], [LABEL.x + 20, LABEL.y + 10.6], lz, P), { tone: "lo", free: true }));
    out.push(L(k.lineOnTop([LABEL.x + 3, LABEL.y + 12.8], [LABEL.x + 15, LABEL.y + 12.8], lz, P), { tone: "lo", free: true }));
    // confirmed stamp: a ring with a check
    const c = [LABEL.x + LABEL.w - 8, LABEL.y + 7.5];
    out.push(L(k.ring(c[0], c[1], 4.4, lz, P, 32), { tone: "lit" }));
    out.push(L(k.onTop([[c[0] - 2.2, c[1] - 0.2], [c[0] - 0.4, c[1] + 1.8], [c[0] + 2.4, c[1] - 1.8]], lz, P), { tone: "lit", free: true }));
    out.push(D([[LABEL.x + 1.4, LABEL.y + 1.4, lz]], { size: 0.4 }));

    // ── tape roll on the bench, nearest the viewer, painted last ──
    out.push(halo({ x: ROLL[0] - 14, y: ROLL[1] - 14, w: 28, d: 28, r: 14 }, 0, 1));
    out.push(cyl(ROLL[0], ROLL[1], 14, 0, 9, { tone: "mid" }, 64, 0.6));
    out.push(L(k.sideArc(ROLL[0], ROLL[1], 14, 3, P, 40), { tone: "faint" }));
    out.push(L(k.sideArc(ROLL[0], ROLL[1], 14, 6, P, 40), { tone: "faint" }));
    out.push(L(k.ring(ROLL[0], ROLL[1], 11.5, 9, P, 48), { tone: "faint" }));
    out.push(L(k.ring(ROLL[0], ROLL[1], 8.6, 9, P, 40), { tone: "lo" }));
    out.push(`<path class="iso-shade" data-shade="0" d="${k.onTop(k.circleRing(ROLL[0], ROLL[1], 7.4, 36), 9, P, true)}"/>`);
    out.push(L(k.ring(ROLL[0], ROLL[1], 7.4, 9, P, 36), { tone: "mid" }));
    // the tape's free end, lying flat on the bench in front of the roll
    const tail = { x: ROLL[0] - 3, y: ROLL[1] + 13.4, w: 6, d: 9, r: 0.4 };
    out.push(slab(tail, 0, 0.4, { tone: "lo", crease: "none" }, 2));

    return out.join("");
  },
};
