// Time for new photos: a 35mm SLR ready on the bench with a fresh roll of
// film standing beside it, its leader out and ready to load. The film
// canister is the lit part.
import { scene, k, G } from "../lib.mjs";

const BODY = { x: -44, y: -14, w: 88, d: 28, r: 3 };
const BODY_H = 40;
const TOP = { x: -42, y: -12.5, w: 84, d: 25, r: 2.5 };
const TOP_Z = BODY_H;
const TOP_H = 6;
const DECK = TOP_Z + TOP_H;
const FRONT = BODY.y + BODY.d;
const LENS_Z = 22;
const CAN = [66, 22];
const CAN_R = 8;

const r2 = Math.SQRT1_2;

export default {
  id: "rebook",
  label: "SLR and fresh film",
  alt: "A 35mm film camera with a fresh roll of film standing beside it",
  build() {
    const s = scene([...k.boxCorners(BODY, 0, DECK + 16), [0, FRONT + 36, LENS_Z - 17], [CAN[0] + 30, CAN[1] - 14, 0], [CAN[0], CAN[1] + 8, 0], [-64, 46, 0]], { pad: 30 });
    const { P, S, L, D, slab, cyl, halo, faceX, faceY, plane } = s;
    const out = [];
    const fy = faceY(FRONT);
    const fx = faceX(BODY.x + BODY.w);

    // ── lens cap lying on the bench, front left ──
    out.push(halo({ x: -64, y: 34, w: 24, d: 24, r: 12 }, 0, 1));
    out.push(cyl(-52, 46, 12, 0, 2.6, { tone: "mid" }, 56, 0.4));
    out.push(L(k.ring(-52, 46, 10, 2.6, P, 48), { tone: "faint" }));
    out.push(L(k.knurl(-52, 46, 12, 0.3, 2.3, 60, P), { tone: "faint" }));
    out.push(L(k.lineOnTop([-56, 46], [-48, 46], 2.6, P), { tone: "lo" }));
    out.push(D([[-50.5, 46, 2.6], [-53.5, 46, 2.6]], { size: 0.5 }));

    // ── body ──
    out.push(halo(BODY, 0, 2));
    out.push(
      S(k.slabOf(BODY, 0, BODY_H, P, 4, 0.6), {
        tone: "mid",
        inner: L(k.sideSeam(BODY, 6, P, 4) + k.sideSeam(BODY, BODY_H - 5, P, 4), { tone: "lo" }),
      }),
    );
    // leatherette between the trim lines: a fine pebble of dots on the front
    const pebble = [];
    for (let x = BODY.x + 3; x < BODY.x + BODY.w - 2; x += 4.2)
      for (let z = 8.6; z < BODY_H - 6; z += 4.2) {
        const dx = x - 0;
        const dz = z - LENS_Z;
        if (dx * dx + dz * dz < 21 * 21) continue;
        pebble.push(fy.p(x + ((z * 7) % 4.2) * 0.5, z));
      }
    out.push(D(pebble, { size: 0.32, tone: "faint" }));
    // a strap lug with its split ring
    const LUG = G.frameOf([BODY.x + BODY.w, 0, BODY_H - 9], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
    out.push(S(G.disc(0, 2.4, 2.6, LUG, P), { tone: "mid" }));
    const ringPl = plane([BODY.x + BODY.w + 2.4, 0, BODY_H - 9], [0, 1, 0], [0, 0, 1]);
    out.push(L(ringPl.circle(0, -3.4, 3.6, 28), { tone: "mid" }));
    // grip bulge on the front left (the right hand's side)
    out.push(S(k.slabOf({ x: BODY.x + 2, y: FRONT - 1, w: 14, d: 4, r: 1.8 }, 5, BODY_H - 10, P, 4, 0.4), { tone: "mid" }));
    // self-timer lever and lens release button around the mount
    out.push(slab({ x: 24, y: FRONT - 0.3, w: 3, d: 2, r: 0.8 }, 26, 9, { tone: "mid" }, 2, 0.3));
    const REL = G.frameOf([-24, FRONT, 18], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
    out.push(S(G.disc(0, 1.6, 2.6, REL, P), { tone: "hi" }));

    // ── top plate, prism, controls ──
    out.push(S(k.slabOf(TOP, TOP_Z, TOP_H, P, 4, 0.6), { tone: "mid" }));
    // rewind crank on the left
    out.push(cyl(-30, 0, 6.5, DECK, 3, { tone: "mid" }, 32, 0.4));
    out.push(L(k.knurl(-30, 0, 6.5, DECK, DECK + 3, 40, P), { tone: "lo" }));
    out.push(slab({ x: -31.2, y: -1.2, w: 11, d: 2.4, r: 1.2 }, DECK + 3, 1.2, { tone: "hi" }, 3));
    out.push(cyl(-21.5, 0, 1.6, DECK + 4.2, 3.4, { tone: "hi" }, 16));
    // the prism hump: a trapezoid extruded front to back
    const PR = G.frameOf([0, 0, DECK], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
    const trap = [[-15, 0], [15, 0], [10, 13], [-10, 13]];
    out.push(S(G.prismOf(PR, trap, -11, 11, P), { tone: "mid", crease: "lo" }));
    // name plate on the prism front and the hot shoe on top
    const pf = plane([0, 11, DECK], [1, 0, 0], [0, 0, 1]);
    out.push(L(pf.rect(-8, 4, 8, 8.6), { tone: "lo" }));
    out.push(L(pf.path([[-5.6, 6.3], [5.6, 6.3]]), { tone: "mid", free: true }));
    out.push(slab({ x: -6, y: -7, w: 12, d: 14, r: 0.8 }, DECK + 13, 1.4, { tone: "mid" }, 2, 0.3));
    out.push(L(k.lineOnTop([-6, -3], [6, -3], DECK + 14.4, P) + k.lineOnTop([-6, 3], [6, 3], DECK + 14.4, P), { tone: "lo" }));
    // shutter speed dial with ticks, shutter button, film advance lever
    out.push(cyl(24, -1, 7, DECK, 4, { tone: "mid" }, 36, 0.4));
    out.push(L(k.knurl(24, -1, 7, DECK, DECK + 4, 44, P), { tone: "lo" }));
    const t = k.radialTicks(24, -1, 6, 24, 4, DECK + 4, [1, 2], P);
    out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
    out.push(L(k.ring(24, -1, 2.8, DECK + 4, P, 20), { tone: "lo" }));
    out.push(cyl(34.5, 5, 2.4, DECK, 2.6, { tone: "hi" }, 20));
    out.push(cyl(34.5, 5, 1.5, DECK + 2.6, 1, { tone: "hi" }, 16));
    out.push(slab({ x: 30, y: -10, w: 12, d: 3, r: 1.4 }, DECK + 4.6, 1.4, { tone: "hi" }, 3));
    out.push(cyl(31.5, -8.5, 1.6, DECK + 4, 0.6, { tone: "mid" }, 14));
    out.push(D([[-38, 9, DECK], [38, 9, DECK], [-38, -9, DECK]], { size: 0.45 }));

    // ── lens: mount, barrel, focus ring, aperture ring, front, glass ──
    const F = G.frameOf([0, FRONT, LENS_Z], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
    out.push(S(G.disc(0, 2.4, 19, F, P, { steps: 56 }), { tone: "mid" }));
    out.push(L(G.arcOf(F, 2.4, 17.4, P), { tone: "faint" }));
    out.push(S(G.disc(2.4, 8, 16.5, F, P, { steps: 56 }), { tone: "hi" }));
    const ap = G.dotsOf(F, 5.2, 16.5, 22, P, { fade: [0.04, 0.42] });
    out.push(k.dotsSvg(ap, { size: 0.45, tone: "mid" }));
    out.push(S(G.disc(8, 20, 17.5, F, P, { steps: 56 }), { tone: "mid" }));
    out.push(k.fadedSvg(G.ribsOf(F, 9, 19, 17.5, 64, P, { fade: [0.1, 0.55], seams: true }), { tone: "lo" }));
    out.push(S(G.disc(20, 30, 15.5, F, P, { steps: 56 }), { tone: "hi" }));
    out.push(L(G.arcOf(F, 24, 15.5, P), { tone: "faint" }));
    out.push(k.dotsSvg(G.dotsOf(F, 22, 15.5, 30, P, { fade: [0.04, 0.42] }), { size: 0.4, tone: "lo" }));
    out.push(S(G.disc(30, 33, 14.6, F, P, { steps: 56 }), { tone: "mid" }));
    const glass = G.circleOf(F, 33, 11.2, P);
    out.push(`<path class="iso-shade" data-shade="0" d="${glass}"/>`);
    out.push(L(glass, { tone: "mid" }));
    out.push(L(G.circleOf(F, 33, 13.2, P), { tone: "faint" }));
    out.push(L(G.circleOf(F, 33, 7.6, P), { tone: "faint" }));
    out.push(L(G.circleOf(F, 33, 3.4, P), { tone: "lo" }));
    out.push(L(G.arcOf(F, 33, 9.2, P, { least: -1, from: 1.9, to: 2.9, trim: 0 }), { tone: "hi", free: true }));

    // ── fresh film canister: the lit part ──
    const [cx, cy] = CAN;
    out.push(halo({ x: cx - 9, y: cy - 9, w: 18, d: 18, r: 9 }, 0, 1));
    // leader tongue: behind the canister on screen? It leaves toward screen-right, at the
    // side facing the viewer, so it is drawn after the canister.
    out.push(cyl(cx, cy, CAN_R + 0.4, 0, 1.6, { tone: "hi", lit: true }, 40));
    out.push(
      S(k.cylinder(cx, cy, CAN_R, 1.6, 22.4, P, 48), {
        tone: "hi",
        lit: true,
        inner: L(k.sideArc(cx, cy, CAN_R, 6, P, 32) + k.sideArc(cx, cy, CAN_R, 18, P, 32), { tone: "lit" }),
      }),
    );
    out.push(cyl(cx, cy, CAN_R + 0.4, 24, 1.6, { tone: "hi", lit: true }, 40));
    out.push(L(k.ring(cx, cy, CAN_R - 1.4, 25.6, P, 36), { tone: "lit" }));
    out.push(cyl(cx, cy, 3, 25.6, 2.6, { tone: "hi", lit: true }, 24));
    out.push(L(k.knurl(cx, cy, 3, 25.6, 28.2, 18, P), { tone: "lit" }));
    // the film leader: a strip leaving the felt lip toward screen-right
    const n = [r2, r2, 0];
    const tdir = [r2, -r2, 0];
    const o = [cx + n[0] * CAN_R, cy + n[1] * CAN_R, 0];
    const LF = G.frameOf(o, n, tdir, [0, 0, 1]);
    const strip = [[0, 3], [21, 3], [21, 11], [10, 22], [0, 22]];
    const sp = plane([o[0] + n[0] * 0.4, o[1] + n[1] * 0.4, 0], tdir, [0, 0, 1]);
    const holes = [];
    for (let a = 1.6; a < 20; a += 2.8) {
      holes.push(sp.rect(a, 4.2, a + 1.4, 5.8));
      if (a + 1.4 < 9) holes.push(sp.rect(a, 19.2, a + 1.4, 20.8));
    }
    out.push(S(G.prismOf(LF, strip, 0, 0.4, P), { tone: "mid", crease: "none", inner: L(holes.join(""), { tone: "lo" }) }));
    // felt light-trap lip where the leader leaves
    out.push(S(G.prismOf(G.frameOf([cx + n[0] * (CAN_R - 0.6), cy + n[1] * (CAN_R - 0.6), 0], n, tdir, [0, 0, 1]), [[-2.4, 1.6], [0.6, 1.6], [0.6, 24], [-2.4, 24]], 0, 1, P), { tone: "lo", lit: true }));

    return out.join("");
  },
};
