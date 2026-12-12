// Studio news: a model of the studio set. A paper backdrop hangs from its
// roll between two stands and sweeps onto the floor, a stool waits on it,
// and a softbox on a light stand faces the set. The softbox front is lit.
import { scene, k, G } from "../lib.mjs";

const BASE = { x: -76, y: -64, w: 152, d: 116, r: 3 };
const BASE_H = 4;
const Z = 0; // floor top
const BAR_Z = 104;
const STAND_X = 52;
const STAND_Y = -52;
const ROLL_R = 6;
const PAPER_X = 44;
const PAPER_Y = STAND_Y + ROLL_R; // front of the roll
const COVE_R = 14;
const PAPER_FRONT = 26;
const LIGHT = [-54, 24];
const LIGHT_Z = 66;
const SB = { x0: -50, depth: 26, back: 12, front: 34 };
const STOOL = [12, 2];

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const len = (v) => Math.hypot(v[0], v[1], v[2]);

export default {
  id: "studio-news",
  label: "Studio set",
  alt: "A model photo studio: a paper backdrop on stands, a stool and a softbox light",
  build() {
    const s = scene([...k.boxCorners(BASE, -BASE_H, 0), [STAND_X, STAND_Y, BAR_Z + 4], [-STAND_X, STAND_Y, BAR_Z + 4], [SB.x0 + SB.depth, LIGHT[1] + SB.front / 2, LIGHT_Z + SB.front / 2 + 2]], { pad: 22, elevation: 30 });
    const { P, S, L, D, slab, cyl, halo, screws, depth, faceX, faceY } = s;
    const out = [];
    const rod = (a, b, r, style = { tone: "mid" }) => S(G.solidOf([[0, r], [len(sub(b, a)), r]], G.frameAlong(a, sub(b, a)), P, { steps: 10 }), style);
    /** Tripod legs and a pole: far legs, pole, near legs. */
    const stand = (x, y, top, hub, spread, phase = 0.4) => {
      const legs = [0, 1, 2].map((i) => {
        const a = phase + (i * Math.PI * 2) / 3;
        return { foot: [x + spread * Math.cos(a), y + spread * Math.sin(a), Z], d: depth([x + spread * Math.cos(a), y + spread * Math.sin(a), Z]) };
      });
      const c = depth([x, y, 0]);
      const leg = (l) => rod([x, y, hub], l.foot, 0.9) + cyl(l.foot[0], l.foot[1], 1.8, Z, 1, { tone: "lo" }, 14);
      const parts = [];
      legs.filter((l) => l.d <= c).forEach((l) => parts.push(leg(l)));
      parts.push(cyl(x, y, 1.6, Z + 6, top - Z - 6, { tone: "mid", crease: "none" }, 16));
      parts.push(cyl(x, y, 2.6, hub - 2, 4, { tone: "mid" }, 18)); // leg hub collar
      parts.push(cyl(x, y, 2.2, hub + 22, 3, { tone: "mid" }, 18)); // section lock
      // lock knob on the collar, facing the viewer
      const kf = G.frameAlong([x + 1.6, y + 1.6, hub + 23.5], [0.707, 0.707, 0]);
      parts.push(S(G.disc(0.6, 3, 1.4, kf, P), { tone: "mid" }));
      legs.filter((l) => l.d > c).forEach((l) => parts.push(leg(l)));
      return parts.join("");
    };

    // ── floor base ──
    out.push(halo(BASE, -BASE_H, 2));
    out.push(S(k.slabOf(BASE, -BASE_H, BASE_H, P, 4, 0.8), { tone: "mid" }));
    out.push(L(k.planOutline(k.insetPlan(BASE, 3), Z, P, 3), { tone: "faint" }));
    out.push(screws(k.corners(BASE, 6), Z, 1.3));
    // tape marks on the floor where the stool goes
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const cx = STOOL[0] + dx * 20;
      const cy = STOOL[1] + dy * 20;
      out.push(L(k.onTop([[cx - dx * 5, cy], [cx, cy], [cx, cy - dy * 5]], Z + 0.6, P), { tone: "lo", free: true }));
    }

    // ── backdrop stands, crossbar and roll ──
    out.push(stand(-STAND_X, STAND_Y, BAR_Z + 2, 30, 10, 1.047));
    out.push(stand(STAND_X, STAND_Y, BAR_Z + 2, 30, 10, 0));
    const XF = G.frameAlong([-STAND_X - 4, STAND_Y, BAR_Z], [1, 0, 0]);
    out.push(S(G.disc(0, 2 * STAND_X + 8, 1.2, XF, P), { tone: "mid" }));
    // stand tops: cups holding the bar
    for (const x of [-STAND_X, STAND_X]) out.push(cyl(x, STAND_Y, 2.4, BAR_Z - 2.5, 3.5, { tone: "mid" }, 16));
    const RF = G.frameAlong([-PAPER_X, STAND_Y, BAR_Z], [1, 0, 0]);
    out.push(S(G.disc(0, 2 * PAPER_X, ROLL_R, RF, P), { tone: "hi", inner: L(G.arcOf(RF, 2, ROLL_R, P) + G.arcOf(RF, 2 * PAPER_X - 2, ROLL_R, P), { tone: "faint" }) }));
    out.push(L(G.circleOf(RF, 2 * PAPER_X, ROLL_R - 1.6, P), { tone: "lo" }));
    out.push(`<path class="iso-shade" data-shade="0" d="${G.circleOf(RF, 2 * PAPER_X, 2.2, P)}"/>`);
    out.push(L(G.circleOf(RF, 2 * PAPER_X, 2.2, P), { tone: "mid" }));

    // ── the paper sweep: vertical drop, cove, floor ──
    const prof = [];
    prof.push([PAPER_Y, BAR_Z]);
    prof.push([PAPER_Y, Z + COVE_R]);
    for (let i = 1; i <= 8; i++) {
      const a = (i / 8) * (Math.PI / 2);
      prof.push([PAPER_Y + COVE_R - COVE_R * Math.cos(a), Z + COVE_R - COVE_R * Math.sin(a) + 0.15]);
    }
    prof.push([PAPER_FRONT, Z + 0.15]);
    const edge = (x) => prof.map(([y, z]) => s.at([x, y, z]));
    const outline = [...edge(-PAPER_X), ...edge(PAPER_X).reverse()];
    out.push(`<path class="iso-fill" d="${k.pathOf(outline, true)}"/>`);
    // tones: the drop faces +y, the cove turns up, the floor faces up
    const band = (i0, i1, cls) => `<path class="${cls}" d="${k.pathOf([...edge(-PAPER_X).slice(i0, i1 + 1), ...edge(PAPER_X).slice(i0, i1 + 1).reverse()], true)}"/>`;
    out.push(band(0, 1, 'iso-shade" data-shade="3'));
    out.push(band(1, 5, 'iso-shade" data-shade="3'));
    out.push(band(5, 10, "iso-top"));
    out.push(L(k.pathOf(edge(-PAPER_X)) + k.pathOf(edge(PAPER_X)), { tone: "hi" }));
    out.push(L(k.segment([-PAPER_X, PAPER_FRONT, Z + 0.15], [PAPER_X, PAPER_FRONT, Z + 0.15], P), { tone: "hi" }));
    // where the paper leaves the roll
    out.push(L(k.segment([-PAPER_X, PAPER_Y, BAR_Z], [PAPER_X, PAPER_Y, BAR_Z], P), { tone: "lo" }));
    // the floor clamp holding the paper's front edge: two sandbags
    for (const x of [-30, 30]) {
      const bag = { x: x - 7, y: PAPER_FRONT - 5, w: 14, d: 7, r: 3 };
      out.push(S(k.slabOf(bag, Z + 0.15, 3.4, P, 6, 0.6), { tone: "lo", inner: L(k.sideSeam(bag, Z + 1.8, P, 6), { tone: "faint" }) }));
    }

    // ── light stand with softbox, front left ──
    const [lx, ly] = LIGHT;
    out.push(stand(lx, ly, LIGHT_Z - 4, 24, 15, 1.2));
    // tilt bracket and speed ring
    out.push(slab({ x: lx - 2, y: ly - 3, w: 4, d: 6, r: 1 }, LIGHT_Z - 5, 5, { tone: "mid" }, 2, 0.3));
    const BF = G.frameAlong([lx + 2, ly + 3.6, LIGHT_Z - 2.5], [0, 1, 0]);
    out.push(S(G.disc(0, 2, 3, BF, P), { tone: "mid" }));
    out.push(k.fadedSvg(G.ribsOf(BF, 0, 2, 3, 18, P, { fade: [0.04, 0.4] }), { tone: "lo" }));
    const LF = G.frameAlong([lx + 2, ly, LIGHT_Z], [1, 0, 0]);
    out.push(S(G.disc(0, 4, 8, LF, P), { tone: "mid" }));
    out.push(k.dotsSvg(G.dotsOf(LF, 4, 6.4, 8, P, { all: true }), { size: 0.5 }));
    // the softbox: a square frustum along +x, its diffuser facing the set
    const x0 = lx + 6;
    const x1 = x0 + SB.depth;
    const b = SB.back / 2;
    const f = SB.front / 2;
    const c = (x, h, dy, dz) => s.at([x, ly + dy * h, LIGHT_Z + dz * h]);
    const poly = (pts) => k.pathOf(pts, true);
    const BACKQ = [c(x0, b, -1, -1), c(x0, b, 1, -1), c(x0, b, 1, 1), c(x0, b, -1, 1)];
    const FRONTQ = [c(x1, f, -1, -1), c(x1, f, 1, -1), c(x1, f, 1, 1), c(x1, f, -1, 1)];
    out.push(`<path class="iso-fill" d="${poly([BACKQ[3], BACKQ[2], BACKQ[1], FRONTQ[1], FRONTQ[0], FRONTQ[3]])}"/>`);
    out.push(`<path class="iso-top" d="${poly([BACKQ[3], BACKQ[2], FRONTQ[2], FRONTQ[3]])}"/>`);
    out.push(`<path class="iso-shade" data-shade="2" d="${poly([BACKQ[2], BACKQ[1], FRONTQ[1], FRONTQ[2]])}"/>`);
    // fabric seams: rods from the speed ring to each corner
    out.push(L(k.pathOf([BACKQ[2], FRONTQ[2]]), { tone: "lo" }));
    // stitched seams across the side panels (edge to edge)
    const mid = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    const seams = [0.5].map((t) => k.pathOf([mid(BACKQ[3], FRONTQ[3], t), mid(BACKQ[2], FRONTQ[2], t), mid(BACKQ[1], FRONTQ[1], t)])).join("");
    out.push(L(seams, { tone: "faint" }));
    out.push(L(poly([BACKQ[3], BACKQ[2], BACKQ[1], FRONTQ[1], FRONTQ[0], FRONTQ[3]]), { tone: "mid" }));
    // diffuser front: lit
    out.push(`<path class="iso-tint" d="${poly(FRONTQ)}"/>`);
    const fx = faceX(x1 + 0.05);
    out.push(L(fx.rect(ly - f + 3.5, LIGHT_Z - f + 3.5, ly + f - 3.5, LIGHT_Z + f - 3.5), { tone: "lit" }));
    const g = f - 3.5;
    out.push(L([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => fx.path([[ly + a * f, LIGHT_Z + b * f], [ly + a * g, LIGHT_Z + b * g]])).join(""), { tone: "lit" }));
    out.push(D([fx.p(ly, LIGHT_Z)], { size: 0.7, tone: "lit" }));
    out.push(L(poly(FRONTQ), { tone: "lit" }));
    // power cable from the speed ring down the pole to the floor
    out.push(L(k.pathOf([s.at([lx + 2.2, ly - 1.8, LIGHT_Z - 6]), s.at([lx + 2.2, ly - 1.8, 30]), s.at([lx + 2.8, ly - 1.4, 22]), s.at([lx + 6, ly - 2, Z + 0.3]), s.at([lx + 16, ly + 18, Z + 0.3])]), { tone: "lo" }));
    out.push(D([[lx + 2.2, ly - 1.8, LIGHT_Z - 6], [lx + 16, ly + 18, Z + 0.3]], { size: 1, tone: "mid" }));

    // ── stool on the paper ──
    const [sx, sy] = STOOL;
    const SEAT_Z = 30;
    const legs = [0, 1, 2, 3].map((i) => {
      const a = Math.PI / 4 + (i * Math.PI) / 2;
      return { top: [sx + 7 * Math.cos(a), sy + 7 * Math.sin(a), SEAT_Z - 2], foot: [sx + 11 * Math.cos(a), sy + 11 * Math.sin(a), Z + 0.15] };
    });
    legs.sort((p, q) => depth(p.foot) - depth(q.foot));
    out.push(halo({ x: sx - 12, y: sy - 12, w: 24, d: 24, r: 12 }, Z, 0.3));
    for (const l of legs.slice(0, 3)) out.push(rod(l.top, l.foot, 1.1));
    // footrest ring
    const FR = G.frameAlong([sx, sy, 12], [0, 0, 1]);
    out.push(S(G.ringBand(0, 1.2, 8.6, 9.8, FR, P), { tone: "mid" }));
    out.push(rod(legs[3].top, legs[3].foot, 1.1));
    out.push(cyl(sx, sy, 8, SEAT_Z - 3, 3, { tone: "mid" }, 32));
    out.push(S(k.cylinder(sx, sy, 12, SEAT_Z, 3, P, 56, 0.6), { tone: "hi", crease: "lo" }));
    out.push(L(k.ring(sx, sy, 9.6, SEAT_Z + 3, P, 48), { tone: "faint" }));

    return out.join("");
  },
};
