// Gift a session: a wrapped gift box, ribbon crossing the lid and running
// down the sides, a bow on top and a gift card tucked under the ribbon. The
// gift card is the lit part.
import { scene, k, G } from "../lib.mjs";

const BOX = { x: -38, y: -38, w: 76, d: 76, r: 0.8 };
const BOX_H = 40;
const LID = { x: -41, y: -41, w: 82, d: 82, r: 1.2 };
const LID_Z = 31;
const LID_TOP = 43;
const RW = 9; // ribbon width
const RT = 0.5; // ribbon thickness
const SPOOL = [78, 30];

export default {
  id: "gift-card",
  label: "Wrapped gift",
  alt: "A wrapped gift box with a ribbon, a bow and a gift card tucked under the ribbon",
  build() {
    const s = scene(
      [...k.boxCorners(LID, 0, LID_TOP + 18), [SPOOL[0] + 12, SPOOL[1] + 12, 0], [SPOOL[0] - 12, SPOOL[1] - 12, 0], [30, 66, 0]],
      { pad: 30 },
    );
    const { P, S, L, D, slab, cyl, halo, faceX, faceY, plane } = s;
    const out = [];
    const T = LID_TOP;

    // ── box ──
    out.push(halo(LID, 0, 2));
    out.push(S(k.slabOf(BOX, 0, BOX_H, P, 2, 0), { tone: "mid", inner: L(k.sideSeam(BOX, 3, P, 2), { tone: "faint" }) }));
    // wrapping paper pattern on the box faces: small diamonds below the lid
    const fx = faceX(BOX.x + BOX.w);
    const fy = faceY(BOX.y + BOX.d);
    const diamonds = [];
    for (const [pl, from, to] of [[fx, BOX.y + 4, BOX.y + BOX.d - 4], [fy, BOX.x + 4, BOX.x + BOX.w - 4]]) {
      for (let a = from + 4; a < to - 2; a += 10) {
        if (Math.abs(a) < RW / 2 + 4) continue;
        for (const b of [9, 21]) {
          const off = b === 21 ? 5 : 0;
          const c = a + off;
          if (c > to - 2 || Math.abs(c) < RW / 2 + 4) continue;
          diamonds.push(pl.path([[c, b - 2.4], [c + 1.8, b], [c, b + 2.4], [c - 1.8, b]], true));
        }
      }
    }
    out.push(L(diamonds.join(""), { tone: "faint" }));
    // ribbon down the box faces
    out.push(slab({ x: BOX.x + BOX.w, y: -RW / 2, w: RT, d: RW, r: 0 }, 0, LID_Z, { tone: "hi" }, 1));
    out.push(slab({ x: -RW / 2, y: BOX.y + BOX.d, w: RW, d: RT, r: 0 }, 0, LID_Z, { tone: "hi" }, 1));

    // tissue paper peeking under the lid's front edge: a scalloped sheet
    const tissue = [];
    const ty = LID.y + LID.d;
    for (let i = 0; i <= 12; i++) {
      const x = -34 + i * 2.5;
      tissue.push([x, ty + (i % 2 ? 4.4 : 2.2)]);
    }
    tissue.push([-4, ty - 2], [-34, ty - 2]);
    out.push(s.prism(tissue, LID_Z - 0.5, 0.5, { tone: "mid", crease: "none" }, { convex: false }));

    // ── lid ──
    out.push(S(k.slabOf(LID, LID_Z, LID_TOP - LID_Z, P, 3, 0.8), { tone: "hi", inner: L(k.sideSeam(LID, LID_Z + 2, P, 3), { tone: "faint" }) }));
    out.push(slab({ x: LID.x + LID.w, y: -RW / 2, w: RT, d: RW, r: 0 }, LID_Z, T - LID_Z + RT, { tone: "hi" }, 1));
    out.push(slab({ x: -RW / 2, y: LID.y + LID.d, w: RW, d: RT, r: 0 }, LID_Z, T - LID_Z + RT, { tone: "hi" }, 1));

    // ── gift card, tucked under the y-band: drawn before the ribbon on top ──
    const card = (() => {
      const c = [-22, 14];
      const a = (-24 * Math.PI) / 180;
      const rot = ([x, y]) => [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)];
      const ring = [[-14, -9], [14, -9], [14, 9], [-14, 9]].map(rot);
      const z = T + RT;
      const tp = plane([c[0], c[1], z + 0.6], [Math.cos(a), Math.sin(a), 0], [-Math.sin(a), Math.cos(a), 0]);
      return [
        s.prism(ring, z, 0.6, { tone: "hi", lit: true, crease: "none" }),
        L(tp.rect(-12, -7, 12, 7), { tone: "lit" }),
        // a small heart and three lines of greeting
        L(tp.path([[-8, 0.8], [-10, -1.2], [-9.4, -3], [-8, -2.4], [-6.6, -3], [-6, -1.2], [-8, 0.8]], true), { tone: "lit" }),
        L(tp.path([[-3, -3], [8, -3]]), { tone: "lo", free: true }),
        L(tp.path([[-3, 0], [6, 0]]), { tone: "lo", free: true }),
        L(tp.path([[-3, 3], [9, 3]]), { tone: "lo", free: true }),
        // punched hole with its string loop
        L(tp.circle(10.5, -4.6, 0.9, 12), { tone: "lit" }),
      ].join("");
    })();

    // ribbon across the lid top: x-band, then the y-band over it
    out.push(slab({ x: LID.x - 0.1, y: -RW / 2, w: LID.w + RT + 0.1, d: RW, r: 0 }, T, RT, { tone: "hi", crease: "lo" }, 1));
    out.push(card);
    out.push(slab({ x: -RW / 2, y: LID.y - 0.1, w: RW, d: LID.d + RT + 0.1, r: 0 }, T + RT, RT, { tone: "hi", crease: "lo" }, 1));
    // grosgrain ribs along the bands, edge to edge
    const ribs = [];
    for (const f of [-0.25, 0.25]) {
      ribs.push(k.lineOnTop([LID.x, f * RW], [LID.x + LID.w + RT, f * RW], T + RT, P));
    }
    out.push(L(ribs.join(""), { tone: "faint" }));
    out.push(L([-0.25, 0.25].map((f) => k.lineOnTop([f * RW, LID.y], [f * RW, LID.y + LID.d + RT], T + 2 * RT, P)).join(""), { tone: "faint" }));

    // ── bow: tails, back loop, knot, front loop ──
    const z0 = T + 2 * RT;
    const tail = (dir) => {
      // a flat strip from the knot toward a corner, with a V-notched end
      const [dx, dy] = dir;
      const n = [-dy, dx];
      const len = 26;
      const w = 3.4;
      const e = [dx * len, dy * len];
      const ring = [
        [n[0] * w, n[1] * w],
        [e[0] + n[0] * w, e[1] + n[1] * w],
        [e[0] - dx * 3, e[1] - dy * 3],
        [e[0] - n[0] * w, e[1] - n[1] * w],
        [-n[0] * w, -n[1] * w],
      ];
      return s.prism(ring, z0, RT, { tone: "hi", crease: "none" }, { convex: false });
    };
    const d1 = [Math.cos(0.5), Math.sin(0.5)];
    const d2 = [Math.cos(1.15), Math.sin(1.15)];
    out.push(tail(d1), tail(d2));

    // loops stand in the plane that faces the viewer (screen-horizontal and up),
    // so their teardrop shape reads; thickness runs toward the viewer.
    const r2 = Math.SQRT1_2;
    const U = [r2, -r2, 0];
    const A2 = [r2, r2, 0];
    const F = G.frameOf([0, 0, z0], A2, U, [0, 0, 1]);
    const loop = (sign) => [[sign * 1, 1.2], [sign * 9, 0.4], [sign * 18, 4], [sign * 23, 11], [sign * 21, 17], [sign * 13, 16.5], [sign * 3, 6.5]];
    const TH = 2.6;
    const loopSvg = (sign) => {
      const pts = loop(sign);
      const pl = plane([A2[0] * TH, A2[1] * TH, z0], U, [0, 0, 1]);
      const inner = pts.map(([a, b]) => [a * 0.6 + sign * 4.6, b * 0.6 + 3.4]);
      const hole = `<path class="iso-shade" data-shade="1" d="${pl.path(inner, true)}"/>`;
      return S(G.prismOf(F, sign < 0 ? [...pts].reverse() : pts, -TH, TH, P), { tone: "hi", crease: "lo", inner: hole + L(pl.path(inner, true), { tone: "lo" }) });
    };
    // the far loop (toward -U is screen-left, same depth) then the near one; both sit at one depth
    out.push(loopSvg(-1));
    out.push(loopSvg(1));
    out.push(S(G.sphereOf([A2[0] * 2.4, A2[1] * 2.4, z0 + 4.4], 4.6, P), { tone: "hi" }));
    out.push(L(k.segment([A2[0] * 2.4 + U[0] * -1.6, A2[1] * 2.4 + U[1] * -1.6, z0 + 0.8], [A2[0] * 6.8 + U[0] * 1.2, A2[1] * 6.8 + U[1] * 1.2, z0 + 6], P), { tone: "faint" }));

    // ── ribbon spool on the bench, nearest the viewer ──
    const [sx, sy] = SPOOL;
    out.push(halo({ x: sx - 12, y: sy - 12, w: 24, d: 24, r: 12 }, 0, 1));
    out.push(cyl(sx, sy, 12, 0, 1.6, { tone: "mid" }, 56, 0.4));
    out.push(cyl(sx, sy, 9.6, 1.6, 7, { tone: "hi" }, 48));
    out.push(L([3.4, 5.6].map((z) => k.sideArc(sx, sy, 9.6, z, P, 36)).join(""), { tone: "faint" }));
    out.push(cyl(sx, sy, 12, 8.6, 1.6, { tone: "mid" }, 56, 0.4));
    out.push(L(k.ring(sx, sy, 4.2, 10.2, P, 28), { tone: "lo" }));
    out.push(`<path class="iso-shade" data-shade="0" d="${k.onTop(k.circleRing(sx, sy, 3, 24), 10.2, P, true)}"/>`);
    out.push(L(k.ring(sx, sy, 3, 10.2, P, 24), { tone: "mid" }));
    out.push(D(k.circleRing(sx, sy, 8, 6).map(([x, y]) => [x, y, 10.2]), { size: 0.45 }));
    // loose ribbon end unrolling across the bench toward the box
    const lr = [[sx - 10, sy + 4.6], [sx - 34, sy + 14], [sx - 48, sy + 24], [sx - 48 + 3.2, sy + 24 + 8], [sx - 32, sy + 20.6], [sx - 9, sy + 11]];
    out.push(s.prism(lr, 0, RT, { tone: "hi", crease: "none" }, { convex: false }));

    return out.join("");
  },
};
