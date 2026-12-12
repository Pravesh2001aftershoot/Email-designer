// Session reminder: a twin-bell alarm clock on a coaster, its alarm hand set
// to the session time. The alarm hand is the lit part.
import { scene, k, G } from "../lib.mjs";
import { tubePieces, tubeSvg } from "../kit/tube.mjs";

const R = 24;
const DEPTH = 9;
const FOOT_ANGLE = (146 * Math.PI) / 180;
const FOOT_R = 3.4;
const CZ = -R * Math.cos(FOOT_ANGLE) + FOOT_R + 0.4;
const A = G.unit3([1, 1, 0]);
const UP = [0, 0, 1];
const SIDE = G.unit3(G.cross3(A, UP));
const O = [0, 0, CZ];
const F = G.frameOf(O, A, UP, SIDE);
const COASTER_R = 40;

/** A world point on the clock: s along the axis, r out, angle clockwise from 12. */
const pt = (s, r, a) => G.pointOf(F, s, r, a);

export default {
  id: "session-prep",
  label: "Alarm clock",
  alt: "A twin-bell alarm clock with its alarm hand set to the session time",
  build() {
    const s = scene(
      [[-COASTER_R, -COASTER_R, -2], [COASTER_R, COASTER_R, -2], [COASTER_R, -COASTER_R, -2], [-COASTER_R, COASTER_R, -2], [0, 0, CZ + 52]],
      { pad: 26 },
    );
    const { P, at, S, L, D, cyl, halo } = s;
    const out = [];
    const Lp = (pts, style) => L(k.pathOf(pts.map(at)), style);

    // ── coaster ──
    out.push(halo({ x: -COASTER_R, y: -COASTER_R, w: COASTER_R * 2, d: COASTER_R * 2, r: COASTER_R }, -2, 1));
    out.push(cyl(0, 0, COASTER_R, -2, 2, { tone: "mid" }, 72, 0.6));
    out.push(L(k.ring(0, 0, COASTER_R - 3.2, 0, P, 96), { tone: "faint" }));
    out.push(halo({ x: -22, y: -16, w: 44, d: 32, r: 16 }, 0, 0.5));

    // ── carrying handle, behind the bells ──
    const handle = [];
    for (let i = 0; i <= 24; i++) {
      const a = -1.05 + (i / 24) * 2.1;
      handle.push(pt(-5, R + 9 + 5 * Math.cos(a * 1.4), a));
    }
    // the handle's feet land on two lugs at the body's rim
    const lugs = [handle[0], handle[handle.length - 1]].map((p) => p);
    const route = [pt(-5, R - 0.5, -1.05), ...handle, pt(-5, R - 0.5, 1.05)];
    for (const piece of tubePieces(route, 1.3, P, { maxLength: 400 })) out.push(tubeSvg(piece, { tone: "mid" }));
    void lugs;

    // ── feet ──
    for (const sign of [-1, 1]) {
      const a = sign * FOOT_ANGLE;
      const LF = G.frameAlong(pt(0, R - 1, a), G.radialOf(F, a));
      out.push(S(G.disc(0, 3, 1.6, LF, P), { tone: "mid" }));
      out.push(S(G.sphereOf(pt(0, R + 2 + FOOT_R * 0.6, a), FOOT_R, P), { tone: "mid" }));
    }

    // ── the case ──
    out.push(
      S(G.solidOf([[-DEPTH, R - 2.4], [-DEPTH + 1.6, R], [DEPTH - 1, R], [DEPTH, R - 0.6]], F, P, { steps: 48 }), {
        tone: "hi",
        crease: "lo",
        inner: L(G.arcOf(F, -3, R, P), { tone: "faint" }) + L(G.arcOf(F, 3, R, P), { tone: "faint" }),
      }),
    );

    // ── bells: posts, domes and nuts ──
    for (const sign of [-1, 1]) {
      const a = sign * 0.62;
      const dir = G.radialOf(F, a);
      const base = pt(-1, R, a);
      const BF = G.frameAlong(G.add3(base, G.mul3(dir, 3)), dir);
      out.push(S(G.disc(-3, 1.4, 1.3, BF, P), { tone: "mid" }));
      out.push(
        S(G.solidOf([[0, 12.4], [0.6, 12.6, 1], [2.4, 12.2, 1], [5, 11, 1], [7.6, 8.6, 1], [9.6, 5.4, 1], [10.6, 2.2, 1], [10.9, 0.4, 1]], BF, P, { steps: 32, smooth: { rows: 2 } }), {
          tone: "mid",
          inner: L(G.arcOf(BF, 1.6, 12.45, P, { slope: -0.2 }), { tone: "faint" }),
        }),
      );
      out.push(S(G.disc(10.6, 12.2, 1.8, BF, P), { tone: "mid" }));
    }
    // hammer between the bells, and the alarm-set knob behind it
    const HF = G.frameAlong(pt(-4, R - 0.5, 0), UP);
    out.push(S(G.disc(0, 4.2, 4.2, HF, P), { tone: "mid", inner: k.fadedSvg(G.ribsOf(HF, 0.4, 4.2, 4.2, 28, P, { fade: [0.05, 0.4] }), { tone: "lo" }) }));
    const SF = G.frameAlong(pt(2, R - 0.4, 0), UP);
    out.push(S(G.disc(0, 9, 0.9, SF, P), { tone: "mid" }));
    out.push(S(G.sphereOf(G.add3(pt(2, R - 0.4, 0), [0, 0, 10.6]), 2.4, P), { tone: "mid" }));

    // bezel ring round the dial
    out.push(S(G.ringBand(DEPTH - 0.6, DEPTH + 1.6, R - 3, R + 0.4, F, P, { steps: 56 }), { tone: "mid", crease: "lo" }));
    out.push(L(G.circleOf(F, DEPTH + 1.6, R - 1.4, P), { tone: "faint" }));
    // ── dial ──
    const DS = DEPTH + 1.7;
    out.push(S(G.disc(DS - 0.1, DS, R - 3, F, P, { steps: 56 }), { tone: "hi", crease: "none" }));
    const ticks = { minor: "", major: "" };
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const major = i % 5 === 0;
      ticks[major ? "major" : "minor"] += k.pathOf([pt(DS, R - 4.6, a), pt(DS, major ? R - 8.4 : R - 6, a)].map(at));
    }
    out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
    out.push(L(G.circleOf(F, DS, R - 4.6, P), { tone: "faint" }));
    // hands: hour at ten, minute at two (10:10), the lit alarm hand at seven
    const hand = (a, len, tail) => [pt(DS + 0.3, tail, a + Math.PI), pt(DS + 0.3, len, a)];
    const ALARM = (7 / 12) * Math.PI * 2 + 0.12;
    out.push(`<path class="iso-line" data-tone="lit" data-heavy="" data-free="" d="${k.pathOf(hand(ALARM, R - 9.4, 2).map(at))}"/>`);
    out.push(D([pt(DS + 0.3, R - 9.4, ALARM)], { size: 1.3, tone: "lit" }));
    out.push(`<path class="iso-line" data-tone="hi" data-heavy="" data-free="" d="${k.pathOf(hand((10 / 12) * Math.PI * 2 + 0.09, R - 12, 3).map(at))}"/>`);
    out.push(`<path class="iso-line" data-tone="hi" data-heavy="" data-free="" d="${k.pathOf(hand((2 / 12) * Math.PI * 2, R - 7.4, 3.6).map(at))}"/>`);
    out.push(Lp(hand(Math.PI * 0.62, R - 6.6, 4.4), { tone: "mid", free: true }));
    out.push(S(G.disc(DS, DS + 0.9, 1.5, F, P), { tone: "mid" }));
    // glass glint
    out.push(Lp(Array.from({ length: 8 }, (_, i) => pt(DS + 0.4, R - 6.5, -0.95 + i * 0.07)), { tone: "faint", free: true }));

    return out.join("");
  },
};
