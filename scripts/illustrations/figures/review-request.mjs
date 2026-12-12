// Review request: the studio guestbook lies open on a desk blotter, a pen
// waiting in its holder. A row of five stars on the fresh page is lit.
import { scene, k, G } from "../lib.mjs";

const PAD = { x: -54, y: -60, w: 108, d: 100, r: 2.5 };
const PAD_H = 2;
const COVER = { x: -46, y: -31, w: 92, d: 62, r: 1.6 };
const COVER_Z = PAD_H;
const COVER_H = 2;
const PAGE_Z = COVER_Z + COVER_H;
const PAGE_Y0 = COVER.y + 1.6;
const PAGE_Y1 = COVER.y + COVER.d - 1.6;
const HALF = 43;
const HOLDER = [34, -46];

/** Height of the page surface at distance d from the gutter (0 … HALF). */
const pageZ = (d) => PAGE_Z + 0.6 + 3.4 * Math.sqrt(Math.min(1, d / 10)) * (1 - 0.06 * Math.max(0, (d - 10) / (HALF - 10)));

export default {
  id: "review-request",
  label: "Guestbook",
  alt: "An open guestbook with five stars on the page and a pen in its holder",
  build() {
    const s = scene([...k.boxCorners(PAD, -1, 8), [HOLDER[0] + 14, HOLDER[1] - 10, 52]], { pad: 28, elevation: 40 });
    const { P, S, L, D, slab, cyl, halo, top, faceY } = s;
    const out = [];

    // ── blotter pad with leather corners ──
    out.push(halo(PAD, -1, 2));
    out.push(S(k.slabOf(PAD, 0, PAD_H, P, 3, 0.5), { tone: "mid" }));
    for (const [cx, cy, sx, sy] of [[PAD.x, PAD.y, 1, 1], [PAD.x + PAD.w, PAD.y, -1, 1], [PAD.x, PAD.y + PAD.d, 1, -1], [PAD.x + PAD.w, PAD.y + PAD.d, -1, -1]]) {
      const tri = [[cx, cy], [cx + sx * 16, cy], [cx, cy + sy * 16]];
      out.push(S(k.extrude(tri, PAD_H, 0.6, P), { tone: "lo", crease: "none" }));
      out.push(L(k.onTop([[cx + sx * 12.5, cy], [cx, cy + sy * 12.5]], PAD_H + 0.6, P), { tone: "faint" }));
    }

    // ── the book: hard cover, then two curved page blocks ──
    out.push(halo(k.insetPlan(COVER, 2), COVER_Z, 0.5));
    out.push(S(k.slabOf(COVER, COVER_Z, COVER_H, P, 3, 0.4), { tone: "mid" }));
    const F = G.frameOf([0, 0, 0], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
    const profile = (sign) => {
      const pts = [[0, PAGE_Z]];
      for (const d of [0.4, 1.2, 2.5, 4.5, 7, 10, 16, 24, 33, HALF]) pts.push([sign * d, pageZ(d)]);
      pts.push([sign * HALF, PAGE_Z]);
      return sign > 0 ? pts.reverse() : pts;
    };
    // page edge lines on the near (+y) end: the stack of leaves
    const leaves = (sign) => {
      const fy = faceY(PAGE_Y1);
      const lines = [];
      for (const f of [0.35, 0.65]) {
        const pts = [];
        for (const d of [10, 16, 24, 33, HALF - 0.4]) pts.push([sign * d, PAGE_Z + (pageZ(d) - PAGE_Z) * f]);
        lines.push(fy.path(pts));
      }
      return L(lines.join(""), { tone: "faint" });
    };
    out.push(S(G.prismOf(F, profile(-1), PAGE_Y0, PAGE_Y1, P), { tone: "mid", inner: leaves(-1) }));
    out.push(S(G.prismOf(F, profile(1), PAGE_Y0, PAGE_Y1, P), { tone: "mid", inner: leaves(1) }));

    // writing on the left page: signed entries
    const zL = pageZ(26) + 0.05;
    const tl = top(zL);
    const rows = [[-38, -24, 0.9], [-38, -19, 0.7], [-38, -14, 0.8], [-38, -4, 0.85], [-38, 1, 0.6], [-38, 11, 0.9], [-38, 16, 0.5]];
    out.push(L(rows.map(([x, y, f]) => tl.path([[x, y], [x + 26 * f, y]])).join(""), { tone: "lo", free: true }));
    // signatures: little loops at the end of each entry
    for (const [y] of [[-9], [6], [21]]) {
      const pts = [];
      for (let i = 0; i <= 18; i++) {
        const t = i / 18;
        pts.push([-36 + 18 * t, y + 1.4 * Math.sin(t * Math.PI * 4) - 0.6 * t]);
      }
      out.push(L(tl.path(pts), { tone: "mid", free: true }));
    }

    // right page: a heading rule, five lit stars, then a few lines of a fresh entry
    const zR = pageZ(24) + 0.05;
    const tr = top(zR);
    out.push(L(tr.path([[14, -24], [38, -24]]), { tone: "lo", free: true }));
    const star = (cx, cy, R) => {
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 ? R * 0.45 : R;
        pts.push([cx + r * Math.sin(a + Math.PI / 2) * -1, cy + r * Math.cos(a + Math.PI / 2)]);
      }
      return tr.path(pts, true);
    };
    for (let i = 0; i < 5; i++) {
      const d = star(15 + i * 6, -15, 2.6);
      out.push(`<path class="iso-accent" d="${d}"/>`);
      out.push(L(d, { tone: "lit" }));
    }
    out.push(L([[14, -6, 0.9], [14, -1, 0.75], [14, 4, 0.5]].map(([x, y, f]) => tr.path([[x, y], [x + 25 * f, y]])).join(""), { tone: "lo", free: true }));

    // ribbon bookmark: from the gutter, across the right page and over its near edge
    const RX = 5;
    const zr = pageZ(RX) + 0.15;
    out.push(slab({ x: RX - 1.6, y: 6, w: 3.2, d: PAGE_Y1 - 6, r: 0 }, zr - 0.15, 0.15, { tone: "lo", crease: "none" }, 1));
    const ry = faceY(PAGE_Y1 + 0.05);
    const tail = [[RX - 1.6, zr], [RX + 1.6, zr], [RX + 1.6, -0.6], [RX, 0.8], [RX - 1.6, -0.6]];
    out.push(`<path class="iso-shade" data-shade="1" d="${ry.path(tail, true)}"/>`);
    out.push(L(ry.path(tail, true), { tone: "lo" }));
    // gutter shadow line
    out.push(L(k.segment([0, PAGE_Y0, PAGE_Z + 0.05], [0, PAGE_Y1, PAGE_Z + 0.05], P), { tone: "lo" }));

    // ── pen holder with a pen, back right ──
    const [hx, hy] = HOLDER;
    out.push(halo({ x: hx - 9, y: hy - 9, w: 18, d: 18, r: 9 }, 0, 1));
    out.push(cyl(hx, hy, 8.5, 0, 2, { tone: "lo" }, 40));
    out.push(S(k.cylinder(hx, hy, 7.5, 2, 15, P, 48, 0.5), { tone: "mid", inner: L(k.sideArc(hx, hy, 7.5, 6, P, 32) + k.sideArc(hx, hy, 7.5, 13, P, 32), { tone: "faint" }) }));
    out.push(`<path class="iso-shade" data-shade="0" d="${k.onTop(k.circleRing(hx, hy, 6.2, 40), 17, P, true)}"/>`);
    out.push(L(k.ring(hx, hy, 6.2, 17, P, 40), { tone: "lo" }));
    const PF = G.frameAlong([hx - 1.2, hy + 1.2, 17], [0.22, -0.12, 1]);
    out.push(S(G.solidOf([[0, 1.9], [26, 1.9], [26, 2.2], [40, 2.2], [42, 1.6]], PF, P), { tone: "mid", inner: L(G.arcOf(PF, 26, 2.2, P), { tone: "faint" }) }));
    // pocket clip on the cap
    out.push(S(G.prismOf(PF, [[2, -0.5], [3, -0.5], [3, 0.5], [2, 0.5]], 30, 40, P), { tone: "mid" }));
    out.push(L(G.arcOf(PF, 34, 2.2, P), { tone: "faint" }));
    // a second pencil leaning the other way
    const QF = G.frameAlong([hx + 1.8, hy - 0.8, 17], [-0.08, 0.2, 1]);
    out.push(S(G.solidOf([[0, 1.4], [24, 1.4], [27, 0.3]], QF, P, { steps: 6 }), { tone: "mid" }));

    return out.join("");
  },
};
