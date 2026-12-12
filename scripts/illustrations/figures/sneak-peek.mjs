// Sneak peek: a medium-format camera with its waist-level finder hood open.
// Look down into the hood and the first frame is already on the ground glass:
// that image is the lit part.
import { scene, k, G } from "../lib.mjs";

const BODY = { x: -28, y: -28, w: 56, d: 56, r: 3 };
const BODY_Z = 0;
const BODY_H = 48;
const TOP = BODY_Z + BODY_H;
const BACK = { x: -28, y: -40, w: 56, d: 12, r: 2.5 };
const SEAT = { x: -26, y: -26, w: 52, d: 52, r: 2.5 };
const SEAT_H = 4;
const GLASS_Z = TOP + SEAT_H;
const GLASS = { x: -21, y: -21, w: 42, d: 42, r: 0.6 };
const HOOD_H = 22;
const LENS_O = [0, 28, 24];

export default {
  id: "sneak-peek",
  label: "Waist-level finder",
  alt: "A medium-format camera with its finder hood open, a photograph showing on the ground glass",
  build() {
    const s = scene(
      [...k.boxCorners(BACK, -2, TOP), ...k.boxCorners(BODY, -2, GLASS_Z + HOOD_H), [0, 62, 24 + 17], [0, 62, 24 - 17], [42, 0, 30]],
      { pad: 30, elevation: 42 },
    );
    const { P, S, L, D, slab, halo, faceX, faceY, top, photo } = s;
    const out = [];
    const F = G.frameAlong(LENS_O, [0, 1, 0]);

    out.push(halo({ x: -32, y: -42, w: 66, d: 84, r: 10 }, -2, 1));

    // ── film back (behind the body) ──
    out.push(S(k.slabOf(BACK, 2, TOP - 4, P, 4, 0.6), { tone: "mid", inner: L(k.sideSeam(BACK, 8, P, 4), { tone: "faint" }) }));
    out.push(L(k.planOutline(k.insetPlan(BACK, 2.4), TOP - 2, P, 3), { tone: "faint" }));
    // dark-slide handle: a thin bar standing above the back's top
    out.push(slab({ x: -16, y: -36, w: 32, d: 2.4, r: 1 }, TOP - 2, 3, { tone: "mid" }, 3, 0.3));
    // film counter window on the back's +x face
    const bx = faceX(BACK.x + BACK.w);
    out.push(`<path class="iso-shade" data-shade="0" d="${bx.rect(-37, 30, -31, 36)}"/>`);
    out.push(L(bx.rect(-37, 30, -31, 36), { tone: "lo" }));
    out.push(D([[BACK.x + BACK.w, -34, 33]], { size: 0.7, tone: "hi" }));
    // back latch knob
    out.push(S(G.disc(0, 2.4, 3.2, G.frameAlong([BACK.x + BACK.w, -34, 14], [1, 0, 0]), P), { tone: "mid" }));

    // ── body ──
    out.push(S(k.slabOf(BODY, BODY_Z, BODY_H, P, 4, 0.8), { tone: "mid", inner: L(k.sideSeam(BODY, 6, P, 4) + k.sideSeam(BODY, TOP - 6, P, 4), { tone: "faint" }) }));
    // leatherette panels: closed outlines on both visible faces, with a dimple texture
    const fy = faceY(BODY.y + BODY.d);
    const fx = faceX(BODY.x + BODY.w);
    out.push(L(fy.rect(-24, 9, 24, TOP - 9), { tone: "lo" }));
    out.push(L(fx.rect(-24, 9, 24, TOP - 9), { tone: "lo" }));
    const dimples = [];
    for (let a = -21; a <= 21; a += 6) for (let b = 12; b <= TOP - 12; b += 6) dimples.push(fx.p(a, b));
    out.push(D(dimples, { size: 0.45, tone: "faint" }));
    // strap lugs near the top corners of the +x face
    for (const y of [-22, 22]) {
      out.push(slab({ x: BODY.x + BODY.w, y: y - 2, w: 3, d: 4, r: 1 }, TOP - 9, 4, { tone: "mid" }, 2, 0.3));
      out.push(L(k.ring(BODY.x + BODY.w + 1.5, y, 0.8, TOP - 5, P, 10), { tone: "lo" }));
    }
    // winding crank on the +x face: a boss, a hub, a folding arm and a handle
    const CF = G.frameAlong([BODY.x + BODY.w, 2, 26], [1, 0, 0]);
    out.push(S(G.disc(0, 2, 11, CF, P), { tone: "mid" }));
    out.push(L(G.circleOf(CF, 2, 9, P), { tone: "faint" }));
    out.push(S(G.disc(2, 6, 7, CF, P), { tone: "mid" }));
    out.push(k.fadedSvg(G.ribsOf(CF, 2, 6, 7, 40, P, { fade: [0.04, 0.4] }), { tone: "lo" }));
    out.push(S(G.prismOf(CF, [[-2, -2], [2, -2], [2, 15], [-2, 15]], 6, 8, P), { tone: "mid" }));
    const HF = G.frameAlong(G.pointOf(CF, 8, 13, Math.PI / 2), [1, 0, 0]);
    out.push(S(G.disc(0, 5, 2.4, HF, P), { tone: "mid" }));
    out.push(S(G.disc(6, 7, 3, CF, P), { tone: "mid" }));
    out.push(D([G.pointOf(CF, 8, 0, 0)], { size: 0.6, tone: "hi" }));

    // ── finder seat on top ──
    out.push(S(k.slabOf(SEAT, TOP, SEAT_H, P, 4, 0.5), { tone: "mid" }));
    // ground glass: dark well, the image, a focusing grid and the centre spot
    const tg = top(GLASS_Z + 0.05);
    out.push(`<path class="iso-shade" data-shade="1" d="${tg.rect(GLASS.x, GLASS.y, GLASS.x + GLASS.w, GLASS.y + GLASS.d)}"/>`);
    out.push(photo(tg, GLASS.x + 2, GLASS.y + 5, GLASS.x + GLASS.w - 2, GLASS.y + GLASS.d - 5, { up: -1, lit: true, tone: "lit" }));
    const grid = [];
    for (const f of [1 / 3, 2 / 3]) {
      grid.push(tg.path([[GLASS.x + GLASS.w * f, GLASS.y], [GLASS.x + GLASS.w * f, GLASS.y + GLASS.d]]));
      grid.push(tg.path([[GLASS.x, GLASS.y + GLASS.d * f], [GLASS.x + GLASS.w, GLASS.y + GLASS.d * f]]));
    }
    out.push(L(grid.join(""), { tone: "faint" }));
    out.push(L(tg.circle(0, 0, 4, 28), { tone: "lo" }));
    out.push(L(tg.rect(GLASS.x, GLASS.y, GLASS.x + GLASS.w, GLASS.y + GLASS.d), { tone: "lo" }));
    out.push(D(k.corners(SEAT, 2.2).map(([x, y]) => [x, y, GLASS_Z]), { size: 0.45 }));

    // ── hood: four sprung panels, far ones first ──
    const t = 1.2;
    out.push(slab({ x: SEAT.x + 1, y: SEAT.y + 1, w: SEAT.w - 2, d: t, r: 0.3 }, GLASS_Z, HOOD_H, { tone: "mid" }, 2, 0.3)); // back
    out.push(slab({ x: SEAT.x + 1, y: SEAT.y + 1 + t, w: t, d: SEAT.d - 2 - t, r: 0.3 }, GLASS_Z, HOOD_H - 2, { tone: "mid" }, 2, 0.3)); // left
    // inner faces get a printed hinge line and a spring dot
    out.push(L(k.segment([SEAT.x + 1 + t, SEAT.y + 3, GLASS_Z + 3], [SEAT.x + 1 + t, SEAT.y + SEAT.d - 1, GLASS_Z + 3], P), { tone: "faint" }));
    out.push(L(k.segment([SEAT.x + 2 + t, SEAT.y + 1 + t, GLASS_Z + 3], [SEAT.x + SEAT.w - 1, SEAT.y + 1 + t, GLASS_Z + 3], P), { tone: "faint" }));
    // magnifier flap folded up against the back panel, with its round lens
    const mag = faceY(SEAT.y + 1 + t + 0.1);
    out.push(L(mag.circle(0, GLASS_Z + 13, 6, 32), { tone: "lo" }));
    out.push(L(mag.circle(0, GLASS_Z + 13, 4.6, 32), { tone: "faint" }));
    out.push(slab({ x: SEAT.x + SEAT.w - 1 - t, y: SEAT.y + 1 + t, w: t, d: SEAT.d - 2 - t, r: 0.3 }, GLASS_Z, 11, { tone: "mid" }, 2, 0.3)); // right
    out.push(slab({ x: SEAT.x + 1 + t, y: SEAT.y + SEAT.d - 1 - t, w: SEAT.w - 2 - 2 * t, d: t, r: 0.3 }, GLASS_Z, 8, { tone: "mid" }, 2, 0.3)); // front, lower
    // nameplate on the front panel's outer face
    const fp = faceY(SEAT.y + SEAT.d - 1);
    out.push(L(fp.rect(-9, GLASS_Z + 2, 9, GLASS_Z + 6), { tone: "lo" }));
    out.push(L(fp.path([[-6, GLASS_Z + 4], [5, GLASS_Z + 4]]), { tone: "lo", free: true }));

    // ── lens on the front, along +y ──
    out.push(S(G.disc(0, 3, 18, F, P), { tone: "mid" }));
    out.push(k.dotsSvg(G.dotsOf(F, 3, 16.2, 6, P, { fade: [0.04, 0.42], all: true }), { size: 0.5 }));
    out.push(S(G.solidOf([[3, 15], [12, 15], [12, 16], [22, 16], [22, 14.5], [27, 14.5], [27, 16.5], [31, 16.5]], F, P), { tone: "mid", inner: L(G.arcOf(F, 12, 16, P) + G.arcOf(F, 22, 16, P) + G.arcOf(F, 27, 16.5, P), { tone: "faint" }) }));
    out.push(k.fadedSvg(G.ribsOf(F, 12.4, 21.6, 16, 72, P, { fade: [0.04, 0.42] }), { tone: "lo" }));
    // aperture scale dots on the narrow ring
    out.push(k.dotsSvg(G.dotsOf(F, 24.7, 14.5, 18, P, { fade: [0.04, 0.42], phase: 0.1 }), { size: 0.45, tone: "mid" }));
    // front element: rings and a glint
    out.push(L(G.circleOf(F, 31, 14, P), { tone: "lo" }));
    out.push(L(G.circleOf(F, 31, 10.5, P), { tone: "faint" }));
    out.push(`<path class="iso-shade" data-shade="0" d="${G.circleOf(F, 31, 9.5, P)}"/>`);
    out.push(L(G.circleOf(F, 31, 9.5, P), { tone: "mid" }));
    out.push(L(G.circleOf(F, 31, 4, P), { tone: "faint" }));
    // shutter release on the front face, right of the lens
    const RF = G.frameAlong([20, BODY.y + BODY.d, 10], [0, 1, 0]);
    out.push(S(G.disc(0, 3, 3, RF, P), { tone: "mid" }));
    out.push(L(G.circleOf(RF, 3, 1.6, P), { tone: "lo" }));

    return out.join("");
  },
};
