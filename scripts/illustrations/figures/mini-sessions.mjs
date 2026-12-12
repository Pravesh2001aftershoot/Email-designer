// Mini sessions: golden hour on location. A gold reflector is clipped into a
// holder arm on a light stand, tilted to throw warm light back at the
// subject; apple boxes and a sandbag sit beside it. The gold disc is lit.
import { scene, k, G } from "../lib.mjs";

const STAND = [6, -6];
const HEAD_Z = 70;
const R = 30;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const len = (v) => Math.hypot(v[0], v[1], v[2]);

export default {
  id: "mini-sessions",
  label: "Gold reflector",
  alt: "A gold reflector held in a holder arm on a light stand, with apple boxes beside it",
  build() {
    const n = G.unit3([0.82, 0.32, 0.46]);
    const h = G.unit3(G.cross3([0, 0, 1], n));
    const v = G.cross3(n, h);
    const tilt = (35 * Math.PI) / 180;
    const d = G.add3(G.mul3(h, Math.cos(tilt)), G.mul3(v, Math.sin(tilt)));
    const HEAD = [STAND[0], STAND[1], HEAD_Z];
    const C = G.add3(HEAD, G.mul3(n, 5));
    const s = scene(
      [[C[0] + R, C[1] - R, C[2] + R * 0.9], [C[0] - R, C[1] + R, C[2] - R * 0.9], [STAND[0] + 18, STAND[1] + 18, 0], [STAND[0] - 18, STAND[1] - 18, 0], [-62, 52, 0], [-62, 52, 30], [40, 30, 0]],
      { pad: 26, elevation: 30 },
    );
    const { P, S, L, D, slab, cyl, halo, depth, faceX, faceY } = s;
    const out = [];
    const rod = (a, b, r, style = { tone: "mid" }) => S(G.solidOf([[0, r], [len(sub(b, a)), r]], G.frameAlong(a, sub(b, a)), P, { steps: 10 }), style);

    // ── light stand: far legs, pole, near legs ──
    const [x, y] = STAND;
    const HUB = 26;
    const legs = [0, 1, 2].map((i) => {
      const a = 0.5 + (i * Math.PI * 2) / 3;
      const foot = [x + 18 * Math.cos(a), y + 18 * Math.sin(a), 0];
      return { foot, d: depth(foot) };
    });
    const c = depth([x, y, 0]);
    out.push(halo({ x: x - 16, y: y - 16, w: 32, d: 32, r: 16 }, 0, 0.5));
    const leg = (l) => rod([x, y, HUB], l.foot, 1) + cyl(l.foot[0], l.foot[1], 2, 0, 1.2, { tone: "lo" }, 14);
    legs.filter((l) => l.d <= c).forEach((l) => out.push(leg(l)));
    out.push(cyl(x, y, 2, 6, HEAD_Z - 8, { tone: "mid", crease: "none" }, 16));
    out.push(cyl(x, y, 2.8, HUB - 2, 4, { tone: "mid" }, 18));
    for (const z of [42, 58]) {
      out.push(cyl(x, y, 2.5, z, 3, { tone: "mid" }, 18));
      const kf = G.frameAlong([x + 1.8, y + 1.8, z + 1.5], [0.707, 0.707, 0]);
      out.push(S(G.disc(0.6, 3.4, 1.6, kf, P), { tone: "mid" }));
    }
    legs.filter((l) => l.d > c).forEach((l) => out.push(leg(l)));
    // sandbag draped over the nearest leg
    const near = legs.reduce((a, b) => (b.d > a.d ? b : a));
    const mid = G.lerp3([x, y, HUB], near.foot, 0.62);
    const bag = { x: mid[0] - 6, y: mid[1] - 4, w: 12, d: 8, r: 3.5 };
    out.push(S(k.slabOf(bag, mid[2] - 3, 5, P, 6, 0.6), { tone: "lo", inner: L(k.sideSeam(bag, mid[2] - 0.5, P, 6), { tone: "faint" }) }));
    out.push(slab({ x: mid[0] - 1.2, y: mid[1] - 4.6, w: 2.4, d: 9.2, r: 0.6 }, mid[2] + 2, 0.6, { tone: "mid", crease: "none" }, 2));

    // ── grip head and holder arm (behind the disc) ──
    out.push(cyl(x, y, 3.2, HEAD_Z - 3, 5, { tone: "mid" }, 20));
    const reach = R + 3;
    const A0 = G.add3(HEAD, G.mul3(d, -reach));
    const A1 = G.add3(HEAD, G.mul3(d, reach));
    out.push(rod(A0, HEAD, 1.3));
    out.push(rod(HEAD, A1, 1.1));

    // ── the reflector: disc, sprung rim, zip, clips ──
    const F = G.frameOf(C, n, h, v);
    out.push(S(G.disc(-0.6, 0, R, F, P), { tone: "hi", lit: true }));
    // reflective weave: rings and a few seams on the gold face
    const face = [];
    face.push(G.circleOf(F, 0.02, R - 3, P));
    out.push(L(face.join(""), { tone: "lit" }));
    out.push(L(G.spokesOf(F, 0.02, 0, R - 3, 12, P, { phase: 0.2 }), { tone: "faint" }));
    out.push(D([C], { size: 0.8, tone: "lit" }));
    out.push(S(G.ringBand(-0.9, 0.5, R - 0.4, R + 1.6, F, P, { fill: "facets" }), { tone: "mid" }));
    out.push(k.dotsSvg(G.dotsOf(F, 0.5, R + 0.6, 90, P, { all: true }), { size: 0.35, tone: "lo" }));
    // zip pull at the bottom of the rim
    const zp = G.pointOf(F, 0.5, R + 1.2, -Math.PI / 2 - 0.2);
    out.push(D([zp], { size: 1.1, tone: "mid" }));
    // spring clips gripping the rim at both arm ends
    for (const [end, sign] of [[A0, -1], [A1, 1]]) {
      const CF = G.frameOf(G.add3(end, G.mul3(n, 0)), d, h, n);
      out.push(S(G.prismOf(G.frameOf(G.add3(C, G.mul3(d, sign * (R - 1))), G.mul3(d, sign), G.cross3(n, d), n), [[-2.6, -2], [2.6, -2], [2.6, 2.4], [-2.6, 2.4]], 0, 4.4, P), { tone: "mid" }));
      out.push(D([G.add3(G.add3(C, G.mul3(d, sign * (R + 1.4))), G.mul3(n, 2.5))], { size: 0.5 }));
      void CF;
    }

    // ── apple boxes: a full box with a half box on top, front left ──
    const AB = { x: -62, y: 26, w: 30, d: 22, r: 1 };
    out.push(halo(AB, 0, 1));
    const box = (p, z, hgt) => {
      const parts = [S(k.slabOf(p, z, hgt, P, 2, 0.6), { tone: "mid", inner: L(k.sideSeam(p, z + hgt - 1.6, P, 2), { tone: "faint" }) })];
      // hand holds: closed slots on both visible faces
      const slot = (pl, a, b, w, hh) => {
        const pts = [];
        const r = hh / 2;
        for (let i = 0; i <= 8; i++) pts.push([a + w / 2 - r + r * Math.cos(-Math.PI / 2 + (i / 8) * Math.PI), b + r * Math.sin(-Math.PI / 2 + (i / 8) * Math.PI)]);
        for (let i = 0; i <= 8; i++) pts.push([a - w / 2 + r + r * Math.cos(Math.PI / 2 + (i / 8) * Math.PI), b + r * Math.sin(Math.PI / 2 + (i / 8) * Math.PI)]);
        return `<path class="iso-shade" data-shade="0" d="${pl.path(pts, true)}"/>` + L(pl.path(pts, true), { tone: "lo" });
      };
      parts.push(slot(faceY(p.y + p.d), p.x + p.w / 2, z + hgt * 0.62, 10, Math.min(3.4, hgt * 0.3)));
      parts.push(slot(faceX(p.x + p.w), p.y + p.d / 2, z + hgt * 0.62, 8, Math.min(3.4, hgt * 0.3)));
      // nail heads along the top edges
      parts.push(D([[p.x + 2, p.y + p.d - 0.8, z + hgt], [p.x + p.w - 2, p.y + p.d - 0.8, z + hgt], [p.x + p.w - 0.8, p.y + 2, z + hgt]], { size: 0.45 }));
      return parts.join("");
    };
    out.push(box(AB, 0, 18));
    const HALF = { x: AB.x + 3, y: AB.y + 2, w: 24, d: 18, r: 1 };
    out.push(box(HALF, 18, 8));
    // a folded lens cloth on the half box
    out.push(slab({ x: HALF.x + 4, y: HALF.y + 4, w: 9, d: 7, r: 0.8 }, 26, 0.8, { tone: "lo", crease: "none" }, 3));

    return out.join("");
  },
};
