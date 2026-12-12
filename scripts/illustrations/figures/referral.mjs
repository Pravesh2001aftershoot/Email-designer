// Refer a friend: an instant camera pushing a fresh print out of its front
// slot, with a second print already lying beside it, ready to hand on.
// The print coming out is the lit part.
import { scene, k, G } from "../lib.mjs";

const BODY = { x: -36, y: -20, w: 72, d: 40, r: 5 };
const BODY_H = 54;
const FRONT = BODY.y + BODY.d; // front face, facing +y
const LENS = [-6, 30]; // x, z
const SLOT_Z = 9;
const PRINT = { x: -21, y: FRONT + 1.7, w: 34, d: 32, r: 0.6 }; // square-ish instant print

export default {
  id: "referral",
  label: "Instant camera",
  alt: "An instant camera ejecting a print, with a second print lying beside it",
  build() {
    const s = scene([...k.boxCorners(BODY, 0, BODY_H), [-21, FRONT + 36, 0], [80, -10, 0], [60, -40, 0], [-6, FRONT + 10, 46]], { pad: 30 });
    const { P, S, L, D, slab, cyl, halo, faceX, faceY, plane, photo } = s;
    const out = [];
    const fy = faceY(FRONT);
    const fx = faceX(BODY.x + BODY.w);

    // ── body ──
    out.push(halo(BODY, 0, 2));
    out.push(
      S(k.slabOf(BODY, 0, BODY_H, P, 6, 1), {
        tone: "mid",
        inner: L(k.sideSeam(BODY, 16, P, 6) + k.sideSeam(BODY, BODY_H - 9, P, 6), { tone: "faint" }),
      }),
    );
    // leatherette band between the seams on the side: vertical grip ribs, seam to seam
    const ribs = [];
    for (let a = BODY.y + 6; a <= BODY.y + BODY.d - 6; a += 2.4) ribs.push(fx.path([[a, 16], [a, BODY_H - 9]]));
    out.push(L(ribs.join(""), { tone: "lo" }));
    // film door hinge and latch on the side, below the band
    out.push(slab({ x: BODY.x + BODY.w - 0.2, y: -3, w: 1.4, d: 6, r: 0.5 }, 6, 5, { tone: "mid" }, 2));
    // strap lug near the top of the side
    out.push(slab({ x: BODY.x + BODY.w - 0.2, y: BODY.y + 6, w: 2.4, d: 5, r: 1 }, BODY_H - 7, 4, { tone: "mid" }, 2));
    out.push(D([[BODY.x + BODY.w + 2.2, BODY.y + 8.5, BODY_H - 5]], { size: 0.5 }));

    // top: shot counter window, mode dial, and the viewfinder housing
    const T = BODY_H;
    out.push(L(k.planOutline({ x: 14, y: -12, w: 9, d: 6, r: 1 }, T, P, 3), { tone: "lo" }));
    out.push(`<path class="iso-shade" data-shade="0" d="${k.onTop(k.ringOf(k.insetPlan({ x: 14, y: -12, w: 9, d: 6, r: 1 }, 1.2), 3), T, P, true)}"/>`);
    out.push(k.faceTextSvg(k.topMatrix([18.5, -8.2], T, P, "x"), "8", { size: 2.6, tone: "hi", anchor: "middle" }));
    out.push(cyl(-24, -8, 5, T, 3, { tone: "mid" }, 28, 0.4));
    out.push(L(k.knurl(-24, -8, 5, T, T + 3, 30, P), { tone: "lo" }));
    out.push(L(k.lineOnTop([-24, -8], [-24 + 3.6, -8 + 3.6], T + 3, P), { tone: "hi" }));
    const VF = { x: -34, y: 6, w: 18, d: 14, r: 2 };
    out.push(S(k.slabOf(VF, T, 7, P, 3, 0.5), { tone: "mid" }));

    // ── front face details ──
    // viewfinder window on the housing front
    const vf = faceY(VF.y + VF.d);
    out.push(`<path class="iso-shade" data-shade="0" d="${vf.rect(VF.x + 4, T + 1.6, VF.x + VF.w - 4, T + 5.6)}"/>`);
    out.push(L(vf.rect(VF.x + 4, T + 1.6, VF.x + VF.w - 4, T + 5.6), { tone: "lo" }));
    // flash window with its fresnel ridges running edge to edge
    const FL = [14, 40, 32, 50];
    out.push(slab({ x: FL[0] - 1, y: FRONT - 0.3, w: FL[2] - FL[0] + 2, d: 1.2, r: 0.5 }, FL[1] - 1, FL[3] - FL[1] + 2, { tone: "mid" }, 2, 0.3));
    const ff = faceY(FRONT + 0.9);
    out.push(`<path class="iso-shade" data-shade="3" d="${ff.rect(FL[0], FL[1], FL[2], FL[3])}"/>`);
    out.push(L([1, 2, 3, 4, 5, 6, 7, 8].map((i) => ff.path([[FL[0], FL[1] + i * 1.1], [FL[2], FL[1] + i * 1.1]])).join(""), { tone: "faint" }));
    out.push(L(ff.rect(FL[0], FL[1], FL[2], FL[3]), { tone: "lo" }));
    // light sensor and self-timer lamp
    out.push(L(fy.circle(23, 34, 1.6, 14), { tone: "lo" }));
    out.push(D([fy.p(23, 34)], { size: 0.7, tone: "mid" }));
    // a ridge below the band carries the eject slot
    out.push(slab({ x: BODY.x + 6, y: FRONT - 0.3, w: BODY.w - 12, d: 2, r: 0.8 }, 4, 9.6, { tone: "mid" }, 3, 0.4));
    const sf = faceY(FRONT + 1.7);
    out.push(`<path class="iso-shade" data-shade="0" d="${sf.rect(PRINT.x - 1.5, SLOT_Z - 0.6, PRINT.x + PRINT.w + 1.5, SLOT_Z + 1.6)}"/>`);
    out.push(L(sf.rect(PRINT.x - 1.5, SLOT_Z - 0.6, PRINT.x + PRINT.w + 1.5, SLOT_Z + 1.6), { tone: "lo" }));
    out.push(D([sf.p(BODY.x + 9, 8.8), sf.p(BODY.x + BODY.w - 9, 8.8)], { size: 0.5 }));

    // ── the print coming out of the slot: the lit part ──
    const pz = SLOT_Z;
    out.push(halo({ x: PRINT.x + 2, y: FRONT + 6, w: PRINT.w - 4, d: PRINT.d - 10, r: 1 }, 0, 0.5));
    out.push(S(k.slabOf(PRINT, pz, 0.7, P, 2), { tone: "hi", lit: true, crease: "none" }));
    const pt = s.top(pz + 0.7);
    // image area: equal margins on three sides, the wide one at the near end
    const img = [PRINT.x + 3, PRINT.y + 3, PRINT.x + PRINT.w - 3, PRINT.y + PRINT.d - 9];
    out.push(photo(pt, img[0], img[1], img[2], img[3], { up: -1, tone: "lit", lit: true }));

    // ── lens on its barrel, along +y out of the front ──
    const F = G.frameOf([LENS[0], FRONT, LENS[1]], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
    out.push(S(G.disc(0, 3, 17, F, P), { tone: "mid" }));
    out.push(S(G.disc(3, 9, 14, F, P), { tone: "mid" }));
    out.push(k.fadedSvg(G.ribsOf(F, 3.4, 8.6, 14, 64, P, { fade: [0.1, 0.55], seams: true }), { tone: "lo" }));
    out.push(S(G.disc(9, 11, 11.5, F, P), { tone: "hi" }));
    // glass: dark disc, element rings and a catch-light
    const glass = G.circleOf(F, 11, 8.8, P);
    out.push(`<path class="iso-shade" data-shade="0" d="${glass}"/>`);
    out.push(L(glass, { tone: "mid" }));
    out.push(L(G.circleOf(F, 11, 6, P), { tone: "faint" }));
    out.push(L(G.circleOf(F, 11, 2.6, P), { tone: "lo" }));
    out.push(L(G.circleOf(F, 11, 10.4, P), { tone: "faint" }));
    out.push(L(G.arcOf(F, 11, 7.4, P, { least: -1, from: 1.9, to: 2.8, trim: 0 }), { tone: "hi", free: true }));
    // shutter button: a short round plunger out of the front
    const B = G.frameOf([24, FRONT, 22], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
    out.push(S(G.disc(0, 1.2, 5, B, P), { tone: "mid" }));
    out.push(S(G.disc(1.2, 3.2, 3.6, B, P), { tone: "hi" }));

    // ── a second print lying on the table, turned, nearer on the right ──
    const c = [60, -16];
    const ang = (-22 * Math.PI) / 180;
    const ux = [Math.cos(ang), Math.sin(ang), 0];
    const vy = [-Math.sin(ang), Math.cos(ang), 0];
    const ring = [[-17, -17], [17, -17], [17, 17], [-17, 17]].map(([a, b]) => [c[0] + ux[0] * a + vy[0] * b, c[1] + ux[1] * a + vy[1] * b]);
    out.push(halo({ x: c[0] - 15, y: c[1] - 15, w: 30, d: 30, r: 2 }, 0, 0.5));
    out.push(s.prism(ring, 0, 0.7, { tone: "hi", crease: "none" }));
    const lp = plane([c[0], c[1], 0.7], ux, vy);
    out.push(photo(lp, -14, -14, 14, 10, { up: -1, tone: "mid" }));
    // handwritten caption on the wide bottom margin
    out.push(L(lp.path([[-8, 13.5], [-4, 12.6], [0, 13.8], [4, 12.8], [7, 13.4]]), { tone: "lo", free: true }));

    return out.join("");
  },
};
