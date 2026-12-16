// Black Friday: a shop's A-frame sandwich board out on the pavement, its
// chalkboard announcing the sale, with a stack of ribboned parcels beside it.
// The chalkboard is the lit part. It says SALE rather than a figure, so the
// drawing stays true whatever discount the email offers.
import { scene, k, G } from "../lib.mjs";
import { tubePieces, tubeSvg } from "../kit/tube.mjs";

const TILT = (15 * Math.PI) / 180;
const BW = 60; // board width, along x
const BL = 80; // board length, along its slope
const T = 2.4; // board thickness
const SIN = Math.sin(TILT);
const COS = Math.cos(TILT);
const APEX = BL * COS;
const FOOT = BL * SIN;

const BOXES = [
  { x: 40, y: -14, w: 36, d: 32, r: 0.6, z: 0, h: 20 },
  { x: 44, y: -10, w: 27, d: 24, r: 0.6, z: 20, h: 16 },
  { x: 49.5, y: -5.5, w: 16, d: 15, r: 0.5, z: 36, h: 11 },
];

export default {
  id: "black-friday",
  label: "Sale sandwich board",
  alt: "A shop sandwich board with SALE chalked on it, beside a stack of parcels tied with ribbon",
  build() {
    const s = scene(
      [
        [-BW / 2, -FOOT - T, 0],
        [BW / 2, FOOT + T, 0],
        [-BW / 2, 0, APEX + 3],
        [BW / 2, 0, APEX + 3],
        ...BOXES.flatMap((b) => k.boxCorners(b, b.z, b.z + b.h)),
        [57.5, 2, 54],
      ],
      { pad: 28 },
    );
    const { P, S, L, D, at, slab, halo, plane, faceX, faceY } = s;
    const out = [];

    /** An SVG matrix that lays text on a plane, upright along the plane's v. */
    const textOn = (pl, a, b) => {
      const o = at(pl.p(a, b));
      const u = at(pl.p(a + 1, b));
      const dn = at(pl.p(a, b - 1));
      const f = (n) => Math.round(n * 1000) / 1000;
      return `matrix(${f(u[0] - o[0])} ${f(u[1] - o[1])} ${f(dn[0] - o[0])} ${f(dn[1] - o[1])} ${f(o[0])} ${f(o[1])})`;
    };

    out.push(halo({ x: -BW / 2 - 4, y: -FOOT - 6, w: BW + 8, d: FOOT * 2 + 12, r: 4 }, 0, 1));
    out.push(halo({ x: 36, y: -18, w: 44, d: 40, r: 4 }, 0, 1));

    // ── the board: back panel, then front panel ──
    const rect = [[-BW / 2, 0], [BW / 2, 0], [BW / 2, BL], [-BW / 2, BL]];
    const panel = (side) => {
      const o = [0, side * FOOT, 0];
      const v = [0, -side * SIN, COS];
      const a = [0, side * COS, side * SIN];
      return { o, v, a, F: G.frameOf(o, a, [1, 0, 0], v) };
    };
    const back = panel(-1);
    out.push(S(G.prismOf(back.F, rect, 0, T, P), { tone: "mid" }));

    const front = panel(1);
    const face = plane(G.add3(front.o, G.mul3(front.a, T)), [1, 0, 0], front.v);
    // frame grain: a mitre at each corner of the inset
    const IN = 5;
    const mitres =
      face.path([[-BW / 2, 0], [-BW / 2 + IN, IN]]) +
      face.path([[BW / 2, 0], [BW / 2 - IN, IN]]) +
      face.path([[-BW / 2, BL], [-BW / 2 + IN, BL - IN]]) +
      face.path([[BW / 2, BL], [BW / 2 - IN, BL - IN]]);
    out.push(S(G.prismOf(front.F, rect, 0, T, P), { tone: "mid", inner: L(mitres, { tone: "faint" }) }));

    // ── the chalkboard: lit ──
    const board = [[-BW / 2 + IN, IN], [BW / 2 - IN, IN], [BW / 2 - IN, BL - IN], [-BW / 2 + IN, BL - IN]];
    const chalk = plane(G.add3(front.o, G.mul3(front.a, T + 0.5)), [1, 0, 0], front.v);
    const lines = [];
    // SALE in a chalk burst, a double underline and two shorter rules
    lines.push(L(chalk.path([[-15, BL * 0.4], [15, BL * 0.4]]) + chalk.path([[-12, BL * 0.4 - 2.2], [12, BL * 0.4 - 2.2]]), { tone: "lit", free: true }));
    lines.push(L(chalk.path([[-9, BL * 0.28], [9, BL * 0.28]]), { tone: "lit", free: true }));
    lines.push(L(chalk.path([[-6, BL * 0.2], [6, BL * 0.2]]), { tone: "lo", free: true }));
    // a chalk burst around the word
    const burst = [];
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      if (Math.sin(ang) < -0.1) continue;
      const r0 = 20;
      const r1 = 23.5;
      const cx = 0;
      const cy = BL * 0.56;
      burst.push(chalk.path([[cx + r0 * Math.cos(ang), cy + r0 * 0.62 * Math.sin(ang)], [cx + r1 * Math.cos(ang), cy + r1 * 0.62 * Math.sin(ang)]]));
    }
    lines.push(L(burst.join(""), { tone: "lit", free: true }));
    const text = k.faceTextSvg(textOn(chalk, 0, BL * 0.5), "SALE", { size: 12, tone: "lit", anchor: "middle" });
    out.push(
      S(G.prismOf(front.F, board, T, T + 0.5, P), {
        tone: "hi",
        lit: true,
        crease: "none",
        inner: lines.join("") + text,
      }),
    );

    // ── hinges along the apex ──
    for (const x of [-BW / 2 + 6, BW / 2 - 13]) {
      const F = G.frameOf([x, 0, APEX + 0.6], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
      const oct = Array.from({ length: 12 }, (_, i) => [1.8 * Math.cos((i / 12) * Math.PI * 2), 1.8 * Math.sin((i / 12) * Math.PI * 2)]);
      out.push(S(G.prismOf(F, oct, 0, 7, P), { tone: "mid", crease: "none" }));
      out.push(D([[x + 7, 0, APEX + 0.6]], { size: 0.5, tone: "mid" }));
    }

    // ── parcels, each tied with a ribbon ──
    for (const b of BOXES) {
      const xr = b.x + b.w;
      const yf = b.y + b.d;
      const cx = b.x + b.w / 2;
      const cy = b.y + b.d / 2;
      const zt = b.z + b.h;
      const RW = 1.4; // half ribbon width
      const ribbon =
        // top: a cross of two bands
        k.lineOnTop([b.x, cy - RW], [xr, cy - RW], zt, P) +
        k.lineOnTop([b.x, cy + RW], [xr, cy + RW], zt, P) +
        k.lineOnTop([cx - RW, b.y], [cx - RW, yf], zt, P) +
        k.lineOnTop([cx + RW, b.y], [cx + RW, yf], zt, P) +
        // down the visible faces
        faceX(xr).path([[cy - RW, b.z], [cy - RW, zt]]) +
        faceX(xr).path([[cy + RW, b.z], [cy + RW, zt]]) +
        faceY(yf).path([[cx - RW, b.z], [cx - RW, zt]]) +
        faceY(yf).path([[cx + RW, b.z], [cx + RW, zt]]);
      // the lid's overlap, a seam a little below the top
      const lid = k.sideSeam(b, zt - Math.min(5, b.h * 0.3), P, 2);
      out.push(S(k.slabOf(b, b.z, b.h, P, 2), { tone: "mid", inner: L(lid, { tone: "faint" }) + L(ribbon, { tone: "lo" }) }));
    }

    // a bow on the top parcel: two loops and two tails
    const top = BOXES[2];
    const c = [top.x + top.w / 2, top.y + top.d / 2, top.z + top.h];
    const loop = (dir) => {
      const pts = [];
      for (let i = 0; i <= 16; i++) {
        const t = (i / 16) * Math.PI * 2;
        const along = 2.6 * (1 - Math.cos(t));
        const across = 1.9 * Math.sin(t);
        // the loop leans up and out from the knot
        pts.push([c[0] + dir[0] * along + dir[1] * across, c[1] + dir[1] * along - dir[0] * across, c[2] + 0.8 + along * 0.45]);
      }
      return pts;
    };
    const d = Math.SQRT1_2;
    const pieces = [
      ...tubePieces(loop([-d, d]), 0.75, P, { maxLength: 6 }),
      ...tubePieces(loop([d, -d]), 0.75, P, { maxLength: 6 }),
    ];
    out.push(pieces.sort((a, b) => s.depth(a.mid) - s.depth(b.mid)).map((p) => tubeSvg(p, { tone: "mid" })).join(""));
    // tails trailing toward the viewer
    out.push(L(k.onTop([[c[0], c[1]], [c[0] + 2, c[1] + 5.5]], c[2] + 0.05, P) + k.onTop([[c[0], c[1]], [c[0] + 5.5, c[1] + 2.4]], c[2] + 0.05, P), { tone: "mid" }));
    out.push(slab({ x: c[0] - 1.4, y: c[1] - 1.4, w: 2.8, d: 2.8, r: 1.2 }, c[2], 1.6, { tone: "mid" }, 4));

    return out.join("");
  },
};
