// Anniversary: the wedding album lies open on a wooden book cradle, its
// padded boards resting on two angled wedges. One mounted print is lit.
import { scene, k, G } from "../lib.mjs";

const BASE = { x: -66, y: -42, w: 132, d: 84, r: 3 };
const BASE_H = 5;
const FOOT_Z = -4;
const TILT = (13 * Math.PI) / 180;
const GUT = 2.4; // half the gap at the gutter
const WEDGE_L = 56;
const COVER = { y0: -38, y1: 38, len: 60, t: 2.6 };
const PAGES = { y0: -35.5, y1: 35.5, len: 57, t: 4 };
const Z0 = BASE_H;

export default {
  id: "anniversary",
  label: "Wedding album",
  alt: "A wedding album lying open on a wooden book cradle, its mounted prints showing",
  build() {
    const tip = (sign) => [sign * (GUT + Math.cos(TILT) * COVER.len), 0, Z0 + Math.sin(TILT) * COVER.len + 8];
    const s = scene([...k.boxCorners(BASE, FOOT_Z, BASE_H), [tip(-1)[0], -38, tip(-1)[2]], [tip(1)[0], 38, tip(1)[2]], [tip(-1)[0], 38, tip(-1)[2]], [tip(1)[0], -38, tip(1)[2]]], {
      pad: 26,
      elevation: 34,
    });
    const { P, S, L, D, slab, halo, feet, screws, labelPlate, plane, photo, faceY } = s;
    const out = [];
    const F = G.frameOf([0, 0, 0], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
    const u = (sign) => [sign * Math.cos(TILT), Math.sin(TILT)]; // along the board, in x–z
    const n = (sign) => [-sign * Math.sin(TILT), Math.cos(TILT)]; // board normal, in x–z
    const off = (p, v, t) => [p[0] + v[0] * t, p[1] + v[1] * t];
    const quad = (g, sign, len, t) => {
      const a = g;
      const b = off(a, u(sign), len);
      const c = off(b, n(sign), t);
      const d = off(a, n(sign), t);
      return sign < 0 ? [a, d, c, b] : [a, b, c, d];
    };

    // ── cradle base on feet ──
    out.push(halo(BASE, FOOT_Z, 2));
    out.push(feet(BASE, 10, 4, FOOT_Z, 0));
    out.push(S(k.slabOf(BASE, 0, BASE_H, P, 6, 1), { tone: "mid", inner: L(k.sideSeam(BASE, 2, P, 6), { tone: "faint" }) }));
    // wood grain: lines running the full length of the near face
    const fy = faceY(BASE.y + BASE.d);
    out.push(L(fy.path([[BASE.x + BASE.r, 3.6], [BASE.x + BASE.w - BASE.r, 3.6]]), { tone: "faint" }));
    out.push(screws(k.corners(BASE, 5), BASE_H, 1.3));
    // brass name plate on the near edge
    const NP = { x: 18, y: BASE.y + BASE.d - 0.2, w: 30, d: 0.9, r: 0.3 };
    out.push(slab(NP, 0.9, 3.2, { tone: "mid" }, 2));
    const np = faceY(NP.y + NP.d);
    out.push(L(np.path([[22, 2.9], [38, 2.9]]) + np.path([[22, 1.8], [33, 1.8]]), { tone: "lo", free: true }));
    out.push(D([np.p(19.4, 2.5), np.p(46.6, 2.5)], { size: 0.45 }));

    const half = (sign) => {
      const parts = [];
      const g = [sign * GUT, Z0];
      // wedge: a triangle under the board
      const wedge = sign < 0 ? [[-GUT, Z0], [-GUT - WEDGE_L, Z0 + Math.tan(TILT) * WEDGE_L], [-GUT - WEDGE_L, Z0]] : [[GUT, Z0], [GUT + WEDGE_L, Z0], [GUT + WEDGE_L, Z0 + Math.tan(TILT) * WEDGE_L]];
      const wh = Math.tan(TILT) * WEDGE_L;
      const wy = faceY(30);
      const grain = sign > 0 ? wy.path([[GUT + 14, Z0 + 0.4], [GUT + WEDGE_L, Z0 + 0.4 + wh * 0.42]]) : "";
      parts.push(S(G.prismOf(F, wedge, -30, 30, P), { tone: "mid", inner: L(grain, { tone: "faint" }) }));
      if (sign > 0) {
        const ex = s.faceX(GUT + WEDGE_L);
        parts.push(D([ex.p(-22, Z0 + wh * 0.4), ex.p(22, Z0 + wh * 0.4)], { size: 0.55 }));
        parts.push(L(ex.circle(-22, Z0 + wh * 0.4, 1.6, 14) + ex.circle(22, Z0 + wh * 0.4, 1.6, 14), { tone: "lo" }));
      }
      // felt strip where the board rests
      // cover board, padded: a thin board plus a soft edge line
      const cover = quad(g, sign, COVER.len, COVER.t);
      const coverSeam = faceY(COVER.y1).path([off(g, n(sign), COVER.t * 0.5), off(off(g, u(sign), COVER.len), n(sign), COVER.t * 0.5)].map(([x, z]) => [x, z]));
      parts.push(S(G.prismOf(F, cover, COVER.y0, COVER.y1, P), { tone: "lo", inner: L(coverSeam, { tone: "faint" }) }));
      // page block
      const pg = off(off(g, n(sign), COVER.t), u(sign), 1.4);
      const pages = quad(pg, sign, PAGES.len, PAGES.t);
      const fyp = faceY(PAGES.y1);
      const leaves = [0.25, 0.5, 0.75].map((f) => fyp.path([off(pg, n(sign), PAGES.t * f), off(off(pg, u(sign), PAGES.len), n(sign), PAGES.t * f)])).join("");
      parts.push(S(G.prismOf(F, pages, PAGES.y0, PAGES.y1, P), { tone: "mid", inner: L(leaves, { tone: "faint" }) }));
      // the page surface as a plane: a from the gutter outward, b along y
      const o = off(pg, n(sign), PAGES.t + 0.05);
      const pl = plane([o[0], 0, o[1]], [u(sign)[0], 0, u(sign)[1]], [0, 1, 0]);
      return { parts, pl };
    };

    const mount = (pl, a0, b0, a1, b1, lit) => {
      const parts = [];
      // mat board: a shaded border with the print inside
      parts.push(`<path class="iso-shade" data-shade="3" d="${pl.rect(a0 - 2, b0 - 2, a1 + 2, b1 + 2)}"/>`);
      parts.push(L(pl.rect(a0 - 2, b0 - 2, a1 + 2, b1 + 2), { tone: "faint" }));
      parts.push(photo(pl, a0, b0, a1, b1, { up: -1, lit, tone: lit ? "lit" : "mid" }));
      // photo corners: little triangles over each corner
      const c = 3.2;
      for (const [x, y, sx, sy] of [[a0, b0, 1, 1], [a1, b0, -1, 1], [a0, b1, 1, -1], [a1, b1, -1, -1]]) {
        const tri = [[x - sx * 0.6, y - sy * 0.6], [x + sx * c, y - sy * 0.6], [x - sx * 0.6, y + sy * c]];
        parts.push(`<path class="iso-fill" d="${pl.path(tri, true)}"/>`);
        parts.push(L(pl.path(tri, true), { tone: "lo" }));
      }
      return parts.join("");
    };

    // far (left) half first
    const left = half(-1);
    out.push(...left.parts);
    out.push(mount(left.pl, 8, -24, 50, 22, false));
    out.push(L(left.pl.path([[14, 28], [36, 28]]), { tone: "lo", free: true }));

    // spine roll under the gutter
    const SF = G.frameAlong([0, COVER.y0, Z0 + 1.2], [0, 1, 0]);
    out.push(S(G.disc(0, COVER.y1 - COVER.y0, 2.6, SF, P), { tone: "lo" }));

    const right = half(1);
    out.push(...right.parts);
    out.push(mount(right.pl, 8, -26, 30, -4, true));
    out.push(mount(right.pl, 36, -26, 52, -4, false));
    out.push(mount(right.pl, 8, 4, 52, 26, false));

    // ribbon bookmark: from the gutter down the right page and over its near edge
    const ra = 4;
    out.push(`<path class="iso-shade" data-shade="2" d="${right.pl.path([[ra - 1.6, -10], [ra + 1.6, -10], [ra + 1.6, PAGES.y1], [ra - 1.6, PAGES.y1]], true)}"/>`);
    out.push(L(right.pl.path([[ra - 1.6, -10], [ra - 1.6, PAGES.y1]]) + right.pl.path([[ra + 1.6, -10], [ra + 1.6, PAGES.y1]]), { tone: "lo" }));
    const top = right.pl.p(ra, PAGES.y1);
    const hang = faceY(COVER.y1 + 0.1);
    const x0 = top[0] - 1.6 * Math.cos(TILT);
    const x1 = top[0] + 1.6 * Math.cos(TILT);
    const tail = [[x0, top[2] - 0.4], [x1, top[2] + 0.6], [x1, Z0 - 0.6], [(x0 + x1) / 2, Z0 + 1.2], [x0, Z0 - 1.6]];
    out.push(`<path class="iso-shade" data-shade="1" d="${hang.path(tail, true)}"/>`);
    out.push(L(hang.path(tail, true), { tone: "lo" }));

    return out.join("");
  },
};
