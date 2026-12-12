// Welcome letter: a sealed envelope on a desk blotter, the letter card under
// it, with the brass seal stamp and wax stick that closed it. The wax seal
// is the lit part.
import { scene, k, G } from "../lib.mjs";

const PAD = { x: -64, y: -46, w: 128, d: 90, r: 1.6 };
const PAD_H = 1.6;
const RAIL_W = 11;
const RAIL_H = 3.2;
const ENV = { x: -34, y: -26, w: 68, d: 44, r: 0.8 };
const ENV_Z = PAD_H + 0.5;
const ENV_H = 1.4;
const ENV_TOP = ENV_Z + ENV_H;
const APEX = [ENV.x + ENV.w / 2, ENV.y + 27];
const SEAL_R = 6.6;

const rotated = (cx, cy, w, d, angle) => {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
};

export default {
  id: "welcome-client",
  label: "Sealed letter",
  alt: "A sealed envelope with a wax seal on a desk blotter, with a seal stamp and wax stick",
  build() {
    const s = scene([...k.boxCorners(PAD, -1, RAIL_H)], { pad: 26 });
    const { P, S, L, D, slab, halo, top } = s;
    const out = [];

    // ── blotter: pad with leather end rails ──
    out.push(halo(PAD, -1, 1));
    out.push(S(k.slabOf(PAD, 0, PAD_H, P, 3, 0.4), { tone: "mid" }));
    for (const x of [PAD.x, PAD.x + PAD.w - RAIL_W]) {
      const rail = { x, y: PAD.y, w: RAIL_W, d: PAD.d, r: 1.6 };
      out.push(S(k.slabOf(rail, 0, RAIL_H, P, 3, 0.5), { tone: "mid", inner: L(k.sideSeam(rail, 1.2, P, 3), { tone: "faint" }) }));
      out.push(L(k.lineOnTop([x + 2.4, PAD.y + 0.4], [x + 2.4, PAD.y + PAD.d - 0.4], RAIL_H, P), { tone: "lo", dotted: true }));
      out.push(L(k.lineOnTop([x + RAIL_W - 2.4, PAD.y + 0.4], [x + RAIL_W - 2.4, PAD.y + PAD.d - 0.4], RAIL_H, P), { tone: "lo", dotted: true }));
    }

    // ── wax stick, at the back right ──
    const WF = G.frameOf([14, -40, PAD_H + 2.6], [1, 0.22, 0], [0, 0, 1], [-0.22, 1, 0]);
    out.push(halo({ x: 14, y: -42, w: 30, d: 8, r: 3 }, PAD_H, 0.3));
    out.push(S(G.solidOf([[0, 2.2, 1], [0.8, 2.6], [26, 2.6]], WF, P), { tone: "mid" }));
    out.push(S(G.solidOf([[26, 2.6], [27.4, 2.2, 1], [28.4, 1.2, 1], [29, 0.3, 1]], WF, P), { tone: "lo" }));
    out.push(L(G.arcOf(WF, 8, 2.6, P), { tone: "faint" }));
    // the wick
    out.push(L(k.pathOf([G.pointOf(WF, 29, 0, 0), G.pointOf(WF, 31, 0.4, 0)].map((p) => k.iso(p, P))), { tone: "mid" }));
    out.push(D([G.pointOf(WF, 31, 0.4, 0)], { size: 0.45, tone: "mid" }));

    // ── letter card under the envelope, turned a little ──
    const letter = rotated(-22, -8, 52, 68, -0.32);
    out.push(halo({ x: -48, y: -40, w: 52, d: 64, r: 2 }, PAD_H, 0.2));
    out.push(S(k.extrude(letter, PAD_H, 0.4, P), { tone: "mid", crease: "none" }));
    const lz = PAD_H + 0.4;
    const lp = (u, v) => {
      // a point on the letter, u across (0..1), v down (0..1)
      const [a, b, , d] = letter;
      return [a[0] + (b[0] - a[0]) * u + (d[0] - a[0]) * v, a[1] + (b[1] - a[1]) * u + (d[1] - a[1]) * v];
    };
    // letterhead rule, greeting and body lines
    out.push(L(k.onTop([lp(0.14, 0.08), lp(0.6, 0.08)], lz, P), { tone: "mid", free: true }));
    out.push(L(k.onTop([lp(0.14, 0.14), lp(0.38, 0.14)], lz, P), { tone: "lo", free: true }));
    for (let i = 0; i < 9; i++) {
      const v = 0.24 + i * 0.07;
      out.push(L(k.onTop([lp(0.14, v), lp(i === 8 ? 0.5 : 0.86, v)], lz, P), { tone: "faint", free: true }));
    }

    // ── the envelope ──
    out.push(halo(k.insetPlan(ENV, 2), ENV_Z, 0.3));
    out.push(S(k.slabOf(ENV, PAD_H + 0.4, ENV_H + 0.1, P, 2), { tone: "hi", crease: "lo" }));
    const tp = top(ENV_TOP);
    const [x0, y0, x1, y1] = [ENV.x, ENV.y, ENV.x + ENV.w, ENV.y + ENV.d];
    const mid = [(x0 + x1) / 2, y0 + ENV.d * 0.62];
    // bottom flap seams, from the front corners to the meeting point, ending on the top flap's edge
    out.push(L(tp.path([[x0 + 0.4, y1 - 0.4], [mid[0] - 9, mid[1] - 2]]), { tone: "lo" }));
    out.push(L(tp.path([[x1 - 0.4, y1 - 0.4], [mid[0] + 9, mid[1] - 2]]), { tone: "lo" }));
    out.push(L(tp.path([[mid[0] - 9, mid[1] - 2], [mid[0] + 9, mid[1] - 2]]), { tone: "faint" }));
    // the top flap: a thin raised triangle from the back edge
    const flap = [[x0, y0], [x1, y0], APEX];
    out.push(S(k.extrude(flap, ENV_TOP, 0.25, P), { tone: "hi", crease: "lo" }));
    // a return address on the flap, printed
    out.push(L(k.lineOnTop([x0 + 10, y0 + 4], [x0 + 26, y0 + 4], ENV_TOP + 0.25, P), { tone: "lo", free: true }));
    // stamp corner on the front is hidden; postmark-free since it is hand delivered

    // ── wax seal at the flap's point: the lit part ──
    const sz = ENV_TOP + 0.25;
    const blob = Array.from({ length: 28 }, (_, i) => {
      const t = (i / 28) * Math.PI * 2;
      const r = SEAL_R * (1 + 0.07 * Math.sin(t * 5) + 0.05 * Math.sin(t * 3 + 1));
      return [APEX[0] + r * Math.cos(t), APEX[1] - 1.5 + r * Math.sin(t)];
    });
    out.push(S(k.extrude(blob, sz, 1.6, P, { convex: false }), { tone: "hi", lit: true }));
    const sc = [APEX[0], APEX[1] - 1.5];
    out.push(L(k.ring(sc[0], sc[1], SEAL_R - 2, sz + 1.6, P, 32), { tone: "lit" }));
    // a pressed sprig: a stem and four leaves
    const st = top(sz + 1.6);
    out.push(L(st.path([[sc[0] - 2.6, sc[1] + 2.4], [sc[0] + 2.4, sc[1] - 2.4]]), { tone: "lit", free: true }));
    for (const f of [0.25, 0.55]) {
      const p = [sc[0] - 2.6 + 5 * f, sc[1] + 2.4 - 4.8 * f];
      out.push(L(st.path([p, [p[0] - 1.8, p[1] - 0.6], [p[0] - 0.6, p[1] - 1.6], p]), { tone: "lit", free: true }));
      out.push(L(st.path([p, [p[0] + 0.6, p[1] + 1.8], [p[0] + 1.6, p[1] + 0.6], p]), { tone: "lit", free: true }));
    }

    // ── brass seal stamp lying on the blotter, in front ──
    const dir = [-0.42, 1, -0.04];
    const SF = G.frameAlong([46, -6, PAD_H + 6.4], dir);
    out.push(halo({ x: 30, y: -8, w: 18, d: 40, r: 6 }, PAD_H, 0.3));
    // head (the die) faces away, at s = 0; the handle runs toward the viewer
    out.push(S(G.disc(0, 3, 6.4, SF, P), { tone: "mid", inner: L(G.arcOf(SF, 1.5, 6.4, P), { tone: "faint" }) }));
    out.push(S(G.solidOf([[3, 4.2], [5, 3, 1], [8, 2.6, 1]], SF, P), { tone: "mid" }));
    out.push(S(G.disc(8, 9.6, 3.6, SF, P), { tone: "mid" }));
    out.push(
      S(G.solidOf([[9.6, 2.8], [14, 3.2, 1], [22, 4.2, 1], [30, 4.8, 1], [36, 4.6, 1], [40, 3.6, 1], [42.6, 1.6, 1], [43.2, 0.4, 1]], SF, P), {
        tone: "mid",
        inner: L(G.arcOf(SF, 26, 4.6, P, { slope: 0.075 }), { tone: "faint" }),
      }),
    );

    return out.join("");
  },
};
