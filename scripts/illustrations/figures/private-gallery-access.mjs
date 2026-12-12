// Private gallery access: an archival print case lying on the bench, shut
// with a three-wheel combination lock. Only the right code opens it, the way
// only the client's link and PIN open the gallery. The lock is the lit part.
import { scene, k, G } from "../lib.mjs";

const CASE = { x: -50, y: -35, w: 100, d: 70, r: 3 };
const FOOT_Z = -3;
const SPLIT = 13;
const TOP_Z = 26;
const LID = k.insetPlan(CASE, -0.6);
const FRONT = CASE.y + CASE.d;
const LOCK = { x: 10, w: 31 };

export default {
  id: "private-gallery-access",
  label: "Locked print case",
  alt: "An archival print case shut with a three-wheel combination lock",
  build() {
    const s = scene([...k.boxCorners(LID, FOOT_Z, TOP_Z + 1)], { pad: 40 });
    const { P, S, L, D, slab, cyl, halo, faceY, faceX, labelPlate, byDepth } = s;
    const out = [];

    // ── shell: base and lid, the lid a hair proud so its lip shows ──
    out.push(halo(CASE, FOOT_Z, 2));
    for (const [x, y] of byDepth(k.corners(CASE, 10))) {
      out.push(cyl(x, y, 3.2, FOOT_Z, 1, { tone: "lo" }, 20));
      out.push(cyl(x, y, 2.4, FOOT_Z + 1, 2, { tone: "mid" }, 20));
    }
    out.push(S(k.slabOf(CASE, 0, SPLIT, P, 6, 0), { tone: "mid", inner: L(k.sideSeam(CASE, 2.2, P, 6), { tone: "faint", dotted: true }) }));
    out.push(S(k.slabOf(LID, SPLIT, TOP_Z - SPLIT, P, 6, 1), { tone: "mid", inner: L(k.sideSeam(LID, TOP_Z - 2.2, P, 6) + k.sideSeam(LID, SPLIT + 1.4, P, 6), { tone: "faint" }) }));
    // stitched panel and label plate on the lid
    out.push(L(k.planOutline(k.insetPlan(LID, 6), TOP_Z, P, 4), { tone: "lo", dotted: true }));
    out.push(L(k.planOutline(k.insetPlan(LID, 9), TOP_Z, P, 4), { tone: "faint" }));
    out.push(labelPlate({ x: 6, y: -16, w: 30, d: 14, r: 1 }, TOP_Z, { lines: [0.85, 0.5, 0.65] }));
    // a band of webbing across the lid, wrapping the visible front face
    const band = { x: -16, y: LID.y - 0.3, w: 9, d: LID.d + 0.6, r: 0 };
    out.push(slab(band, TOP_Z, 0.4, { tone: "lo", crease: "none" }, 1));
    const fyl = faceY(LID.y + LID.d + 0.3);
    out.push(`<path class="iso-shade" data-shade="1" d="${fyl.rect(band.x, SPLIT + 3, band.x + band.w, TOP_Z + 0.4)}"/>`);
    out.push(L(fyl.path([[band.x, TOP_Z + 0.4], [band.x, SPLIT + 3], [band.x + band.w, SPLIT + 3], [band.x + band.w, TOP_Z + 0.4]]), { tone: "lo" }));
    // buckle where the band ends on the face
    out.push(slab({ x: band.x - 1, y: LID.y + LID.d + 0.3, w: band.w + 2, d: 1.2, r: 0.4 }, SPLIT + 1.6, 3.2, { tone: "mid" }, 2));

    // vents of the archival case on the right face: closed slots
    const fx = faceX(CASE.x + CASE.w);
    for (let i = 0; i < 5; i++) {
      const a = -15 + i * 6;
      out.push(L(fx.path([[a, 3.4], [a + 3, 3.4], [a + 3, 7.6], [a, 7.6]], true), { tone: "lo" }));
    }

    // ── handle, folded down against the front face ──
    for (const x of [-32, -2]) {
      out.push(slab({ x, y: FRONT - 0.2, w: 8, d: 2.6, r: 1 }, SPLIT - 2.4, 6, { tone: "mid" }, 3, 0.3));
      out.push(D([[x + 2, FRONT + 2.4, SPLIT + 1.6], [x + 6, FRONT + 2.4, SPLIT + 1.6]], { size: 0.45 }));
    }
    out.push(S(k.slabOf({ x: -34, y: FRONT + 2.4, w: 44, d: 3.6, r: 1.6 }, 2.6, 5, P, 4, 0.5), { tone: "mid" }));
    out.push(L(k.sideSeam({ x: -34, y: FRONT + 2.4, w: 44, d: 3.6, r: 1.6 }, 5.1, P, 4), { tone: "faint" }));

    // ── the combination lock: the lit part ──
    const body = { x: LOCK.x, y: FRONT - 0.2, w: LOCK.w, d: 3, r: 1.2 };
    out.push(S(k.slabOf(body, 1.4, SPLIT - 1.4, P, 4, 0.4), { tone: "hi", lit: true }));
    const fb = faceY(FRONT + 2.8);
    // window the wheels show through
    out.push(`<path class="iso-shade" data-shade="0" d="${fb.rect(LOCK.x + 3.4, 2.6, LOCK.x + 23.8, 10.4)}"/>`);
    out.push(L(fb.rect(LOCK.x + 3.4, 2.6, LOCK.x + 23.8, 10.4), { tone: "lit" }));
    // three thumb wheels on one axle along x, each knurled, digits facing out
    for (let i = 0; i < 3; i++) {
      const x0 = LOCK.x + 4.2 + i * 6.6;
      const F = G.frameAlong([x0, FRONT + 1.2, 6.5], [1, 0, 0]);
      out.push(S(G.disc(0, 5.6, 4.4, F, P), { tone: "mid" }));
      out.push(k.fadedSvg(G.ribsOf(F, 0.4, 5.2, 4.4, 20, P, { fade: [0.05, 0.5], seams: true }), { tone: "lo" }));
    }
    // the set digits: one tick each, the line across them marks the code
    
    // screws
    out.push(D([[LOCK.x + 1.7, FRONT + 2.8, 3], [LOCK.x + 1.7, FRONT + 2.8, 10]], { size: 0.45 }));
    // hasp coming down from the lid into the lock
    out.push(slab({ x: LOCK.x + 8, y: FRONT + 0.2, w: 14, d: 1.8, r: 0.8 }, SPLIT - 0.8, 8, { tone: "mid" }, 2, 0.3));
    out.push(L(k.sideRing([LOCK.x + 15, FRONT + 2, SPLIT + 4.6], 1.2, "y", P), { tone: "lo" }));
    out.push(D([[LOCK.x + 10, FRONT + 2, SPLIT + 4.6], [LOCK.x + 20, FRONT + 2, SPLIT + 4.6]], { size: 0.45 }));

    // ── metal corner guards, top and bottom, painted back to front ──
    const guards = [];
    for (const [cx, cy] of [[CASE.x, CASE.y], [CASE.x + CASE.w, CASE.y], [CASE.x, CASE.y + CASE.d], [CASE.x + CASE.w, CASE.y + CASE.d]]) {
      const g = { x: cx < 0 ? cx - 0.8 : cx - 8.2, y: cy < 0 ? cy - 0.8 : cy - 8.2, w: 9, d: 9, r: 2.2 };
      guards.push({ at: [cx, cy, 0], svg: slab(g, -0.4, 4.4, { tone: "mid" }, 3, 0.4) + slab(g, TOP_Z - 4.4, 5, { tone: "mid" }, 3, 0.4) + D([[g.x + 4.5, g.y + 4.5, TOP_Z + 0.6]], { size: 0.5 }) });
    }
    guards.sort((a, b) => s.depth(a.at) - s.depth(b.at));
    // far guards sit behind the shell: draw them first
    const far = guards.slice(0, 1).map((g) => g.svg).join("");
    const near = guards.slice(1).map((g) => g.svg).join("");
    return far + out.join("") + near;
  },
};
