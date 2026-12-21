// Gallery migration: a hand truck carrying a stack of archive boxes of
// prints, with one more box waiting on the floor. The galleries are being
// moved from one home to another. The top box on the truck is the lit part.
import { scene, k, G } from "../lib.mjs";
import { tubePieces, tubeSvg } from "../kit/tube.mjs";

// The truck's back (rails, wheels) sits on the -x side; its nose plate and
// the boxes face the viewer's +x / +y sides.
const PLATE = { x: -25, y: -19, w: 50, d: 38, r: 1.2 };
const RAIL_X = -28;
const RAIL_Y = 15;
const WHEEL = { x: -31, r: 9.5, y0: 19.5, y1: 25.5 };
const HANDLE_Z = 92;

// Boxes, bottom to top: plan, height. The lid overhangs the body a little.
const STACK = [
  { plan: { x: -21, y: -17, w: 42, d: 34, r: 0.8 }, h: 19 },
  { plan: { x: -20, y: -17.6, w: 40, d: 33, r: 0.8 }, h: 17 },
  { plan: { x: -17, y: -14, w: 34, d: 28, r: 0.8 }, h: 15, lit: true, mark: "2026" },
];
const LOOSE = { plan: { x: 46, y: -24, w: 36, d: 28, r: 0.8 }, h: 16 };
const LID_H = 4.2;

export default {
  id: "gallery-migration",
  label: "Hand truck of archive boxes",
  alt: "A hand truck carrying a stack of archive boxes of prints, with another box waiting beside it",
  build() {
    const s = scene(
      [
        ...k.boxCorners(PLATE, 0, 2),
        [RAIL_X - 4, -RAIL_Y, HANDLE_Z + 2],
        [RAIL_X - 4, RAIL_Y, HANDLE_Z + 2],
        [WHEEL.x - WHEEL.r, WHEEL.y1, 0],
        [WHEEL.x - WHEEL.r, -WHEEL.y1, 0],
        ...k.boxCorners(k.insetPlan(LOOSE.plan, -1), 0, LOOSE.h),
      ],
      { pad: 30 },
    );
    const { P, S, L, D, slab, halo, faceX, faceY, top } = s;
    const out = [];

    /** An archive box with a lid, a hand slot on the +x face and a label holder on the +y face. */
    const box = ({ plan, h, lit = false, mark = "" }, z0) => {
      const tone = lit ? "hi" : "mid";
      const parts = [];
      const lid = k.insetPlan(plan, -0.9);
      const lidZ = z0 + h - LID_H;
      parts.push(S(k.slabOf(plan, z0, h - LID_H + 0.4, P, 3, 0.3), { tone, lit, inner: L(k.sideSeam(plan, z0 + 1.6, P, 3), { tone: "faint", dotted: true }) }));
      parts.push(S(k.slabOf(lid, lidZ, LID_H, P, 3, 0.4), { tone, lit }));
      // lid top: a pressed rim
      parts.push(L(k.planOutline(k.insetPlan(lid, 2.4), z0 + h, P, 3), { tone: "faint" }));

      // hand slot on the +x face, cut through the body below the lid
      const fx = faceX(plan.x + plan.w);
      const cy = plan.y + plan.d / 2;
      const sz = z0 + (h - LID_H) * 0.62;
      const slot = [];
      for (let i = 0; i <= 16; i++) {
        const t = (i / 16) * Math.PI;
        slot.push([cy + 5 + 1.6 * Math.sin(t), sz + 1.6 * Math.cos(t)]);
      }
      for (let i = 0; i <= 16; i++) {
        const t = (i / 16) * Math.PI;
        slot.push([cy - 5 - 1.6 * Math.sin(t), sz - 1.6 * Math.cos(t)]);
      }
      parts.push(`<path class="iso-shade" data-shade="0" d="${fx.path(slot, true)}"/>`);
      parts.push(L(fx.path(slot, true), { tone: lit ? "lit" : "mid" }));

      // label holder on the +y face
      const fy = faceY(plan.y + plan.d);
      const a0 = plan.x + 5;
      const a1 = plan.x + 19;
      const b0 = z0 + 2.6;
      const b1 = Math.min(lidZ - 1.6, z0 + 9.6);
      if (lit) parts.push(`<path class="iso-tint" d="${fy.rect(a0, b0, a1, b1)}"/>`);
      parts.push(L(fy.rect(a0, b0, a1, b1), { tone: lit ? "lit" : "lo" }));
      parts.push(L(fy.rect(a0 + 0.9, b0 + 0.9, a1 - 0.9, b1 - 0.9), { tone: "faint" }));
      if (mark) {
        parts.push(k.faceTextSvg(k.sideMatrix([a0 + 2.2, plan.y + plan.d, b0 + 2.4], b0 + 2.4, P, "left"), mark, { size: 2.8, tone: "lit" }));
      } else {
        parts.push(L(fy.path([[a0 + 2.2, (b0 + b1) / 2 + 0.8], [a1 - 4, (b0 + b1) / 2 + 0.8]]), { tone: "lo", free: true }));
        parts.push(L(fy.path([[a0 + 2.2, (b0 + b1) / 2 - 1.2], [a1 - 6.5, (b0 + b1) / 2 - 1.2]]), { tone: "faint", free: true }));
      }
      return parts.join("");
    };

    /** A wheel turning on an axle along y: tyre, tread, rim and hub. */
    const wheel = (y0, y1, outward) => {
      const F = G.frameAlong([WHEEL.x, y0, WHEEL.r], [0, 1, 0]);
      const w = y1 - y0;
      const parts = [S(G.disc(0, w, WHEEL.r, F, P), { tone: "lo" })];
      parts.push(k.fadedSvg(G.ribsOf(F, 0.5, w - 0.5, WHEEL.r, 28, P, { fade: [0.05, 0.5] }), { tone: "faint" }));
      const face = outward > 0 ? w : 0;
      const Fh = G.frameAlong([WHEEL.x, y0 + face, WHEEL.r], [0, outward, 0]);
      parts.push(S(G.disc(0, 0.8, WHEEL.r * 0.6, Fh, P), { tone: "mid" }));
      parts.push(S(G.disc(0.8, 2.6, 2.2, Fh, P), { tone: "mid" }));
      parts.push(L(G.spokesOf(Fh, 0.8, 2.6, WHEEL.r * 0.55, 5, P), { tone: "lo" }));
      return parts.join("");
    };

    // ── shadows on the floor ──
    out.push(halo({ x: WHEEL.x - WHEEL.r, y: -WHEEL.y1, w: PLATE.x + PLATE.w - (WHEEL.x - WHEEL.r), d: WHEEL.y1 * 2, r: 4 }, 0, 1));
    out.push(halo(k.insetPlan(LOOSE.plan, -1), 0, 1));

    // ── far wheel, axle and its brackets: behind everything ──
    out.push(wheel(-WHEEL.y1, -WHEEL.y0, -1));
    const axleR = 1.1;
    const axle = [[WHEEL.x, -WHEEL.y0, WHEEL.r], [WHEEL.x, WHEEL.y0, WHEEL.r]];
    for (const piece of tubePieces(axle, axleR, P)) out.push(tubeSvg(piece, { tone: "mid" }));
    for (const y of [-RAIL_Y - 2.5, RAIL_Y - 1.5]) out.push(slab({ x: WHEEL.x - 2, y, w: 7, d: 4, r: 0.6 }, 4, 10, { tone: "mid" }, 2, 0.3));

    // ── frame: two rails bent into a handle, and cross bars ──
    const r = 1.6;
    const frame = G.fillet(
      [
        [RAIL_X, -RAIL_Y, 2],
        [RAIL_X, -RAIL_Y, HANDLE_Z - 10],
        [RAIL_X - 4, -RAIL_Y + 3, HANDLE_Z],
        [RAIL_X - 4, RAIL_Y - 3, HANDLE_Z],
        [RAIL_X, RAIL_Y, HANDLE_Z - 10],
        [RAIL_X, RAIL_Y, 2],
      ],
      5,
      8,
      { P, tube: r },
    );
    const tubes = [...tubePieces(frame, r, P, { maxLength: 16 })];
    for (const z of [34, 62]) tubes.push(...tubePieces([[RAIL_X, -RAIL_Y, z], [RAIL_X, RAIL_Y, z]], 1.1, P));
    tubes.sort((a, b) => s.depth(a.mid) - s.depth(b.mid));
    for (const piece of tubes) out.push(tubeSvg(piece, { tone: "mid" }));
    // rubber grip on the handle
    const grip = G.frameAlong([RAIL_X - 4, -7, HANDLE_Z], [0, 1, 0]);
    out.push(S(G.disc(0, 14, 2.3, grip, P), { tone: "lo" }));
    out.push(k.fadedSvg(G.ribsOf(grip, 0.6, 13.4, 2.3, 10, P, { fade: [0.1, 0.5] }), { tone: "faint" }));

    // ── nose plate on the floor, with tread dots ──
    out.push(S(k.slabOf(PLATE, 0, 1.8, P, 2, 0.3), { tone: "mid" }));
    const treads = [];
    for (let x = PLATE.x + 30; x < PLATE.x + PLATE.w - 2; x += 4) for (let y = PLATE.y + 3; y < PLATE.y + PLATE.d - 2; y += 4) treads.push([x + ((y / 4) % 2 ? 2 : 0), y, 1.8]);
    out.push(D(treads.filter(([x]) => x > STACK[0].plan.x + STACK[0].plan.w + 1), { size: 0.35 }));

    // ── the stack, bottom to top ──
    let z = 1.8;
    for (const b of STACK) {
      out.push(box(b, z));
      z += b.h;
    }

    // ── near wheel, in front of the stack's side ──
    out.push(wheel(WHEEL.y0, WHEEL.y1, 1));

    // ── a box waiting its turn on the floor ──
    out.push(box(LOOSE, 0));
    // a strip of tape over the lid and down the +x face
    const tape = { x: LOOSE.plan.x - 0.9, y: LOOSE.plan.y + LOOSE.plan.d / 2 - 2.5, w: LOOSE.plan.w + 1.8, d: 5, r: 0 };
    out.push(slab(tape, LOOSE.h, 0.25, { tone: "lo", crease: "none" }, 1));
    const fxl = faceX(LOOSE.plan.x + LOOSE.plan.w + 0.9);
    out.push(`<path class="iso-shade" data-shade="1" d="${fxl.rect(tape.y, LOOSE.h - LID_H - 1.5, tape.y + tape.d, LOOSE.h + 0.25)}"/>`);
    out.push(L(fxl.path([[tape.y, LOOSE.h + 0.25], [tape.y, LOOSE.h - LID_H - 1.5], [tape.y + tape.d, LOOSE.h - LID_H - 1.5], [tape.y + tape.d, LOOSE.h + 0.25]]), { tone: "lo" }));
    out.push(L(top(LOOSE.h + 0.25).path([[tape.x + 4, tape.y + 1.4], [tape.x + 12, tape.y + 1.4]]), { tone: "faint", free: true }));

    return out.join("");
  },
};
