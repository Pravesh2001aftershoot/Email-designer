// Gallery expiring: an hourglass that has nearly run out. Turned end plates,
// three turned posts and a glass bulb; most of the sand already lies in the
// bottom, a thin stream still falls. The sand is the lit part.
import { scene, k, G } from "../lib.mjs";

const R_PLATE = 27;
const FOOT_Z = -3;
const LOW = 6; // top of the bottom plate
const HIGH = 76; // underside of the top plate
const NECK = (LOW + HIGH) / 2;
const POST_R = 20.5;
const POSTS = [225, 345, 105].map((d) => (d * Math.PI) / 180);

// glass profile: [s, r, smooth] along the vertical axis, s = height
const GLASS = [
  [LOW + 3, 0],
  [LOW + 3, 6],
  [LOW + 5, 11.5, 1],
  [LOW + 11, 15.6, 1],
  [LOW + 18, 15.4, 1],
  [LOW + 25, 10.5, 1],
  [NECK - 4, 3.6, 1],
  [NECK, 1.7, 1],
  [NECK + 4, 3.6, 1],
  [HIGH - 25, 10.5, 1],
  [HIGH - 18, 15.4, 1],
  [HIGH - 11, 15.6, 1],
  [HIGH - 5, 11.5, 1],
  [HIGH - 3, 6],
  [HIGH - 3, 0],
];

export default {
  id: "gallery-expiring",
  label: "Hourglass running out",
  alt: "An hourglass with most of its sand already fallen",
  build() {
    const plate = { x: -R_PLATE, y: -R_PLATE, w: R_PLATE * 2, d: R_PLATE * 2, r: R_PLATE };
    const s = scene([...k.boxCorners(plate, FOOT_Z, HIGH + 7)], { pad: 30 });
    const { P, S, L, D, cyl, halo } = s;
    const AX = (x, y, z) => G.frameOf([x, y, z], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
    const out = [];

    // ── bottom plate on three bun feet ──
    out.push(halo(plate, FOOT_Z, 2));
    const feet = [45, 165, 285].map((d) => [Math.cos((d * Math.PI) / 180) * 19, Math.sin((d * Math.PI) / 180) * 19]);
    for (const [x, y] of s.byDepth(feet)) out.push(S(G.sphereOf([x, y, FOOT_Z + 1.6], 2.6, P), { tone: "lo" }));
    out.push(cyl(0, 0, R_PLATE, 0, 3.6, { tone: "mid" }, 48, 0));
    out.push(cyl(0, 0, R_PLATE - 2, 3.6, LOW - 3.6, { tone: "mid" }, 48, 0.6));
    out.push(L(k.sideArc(0, 0, R_PLATE, 1.8, P, 48), { tone: "faint" }));
    out.push(L(k.ring(0, 0, R_PLATE - 5.5, LOW, P, 64), { tone: "faint" }));
    // brass seat for the glass, screwed down
    out.push(cyl(0, 0, 8.6, LOW, 1.2, { tone: "mid" }, 40));
    out.push(D([0, 120, 240].map((d) => [Math.cos((d * Math.PI) / 180) * 7, Math.sin((d * Math.PI) / 180) * 7, LOW + 1.2]), { size: 0.45 }));

    // ── turned posts: rings and beads along a slim shaft ──
    const len = HIGH - LOW;
    const unusedProfile = [
      [0, 3.2],
      [2.4, 3.2],
      [3.4, 2.4, 1],
      [6, 2.1, 1],
      [len / 2 - 5, 1.9, 1],
      [len / 2 - 2, 2.9, 1],
      [len / 2, 3.2, 1],
      [len / 2 + 2, 2.9, 1],
      [len / 2 + 5, 1.9, 1],
      [len - 6, 2.1, 1],
      [len - 3.4, 2.4, 1],
      [len - 2.4, 3.2],
      [len, 3.2],
    ];
    const post = (a) => {
      const x = Math.cos(a) * POST_R;
      const y = Math.sin(a) * POST_R;
      const mid = LOW + len / 2;
      return [
        cyl(x, y, 3.2, LOW, 2.4, { tone: "mid" }, 16),
        cyl(x, y, 2.5, LOW + 2.4, 1.6, { tone: "mid" }, 14),
        cyl(x, y, 1.9, LOW + 4, mid - 3.2 - LOW - 4, { tone: "mid", crease: "none" }, 12),
        cyl(x, y, 2.6, mid - 3.2, 1.2, { tone: "mid" }, 14),
        cyl(x, y, 3.3, mid - 2, 4, { tone: "mid" }, 16),
        cyl(x, y, 2.6, mid + 2, 1.2, { tone: "mid" }, 14),
        cyl(x, y, 1.9, mid + 3.2, HIGH - 4 - mid - 3.2, { tone: "mid", crease: "none" }, 12),
        cyl(x, y, 2.5, HIGH - 4, 1.6, { tone: "mid" }, 14),
        cyl(x, y, 3.2, HIGH - 2.4, 2.4, { tone: "mid" }, 16),
        L(k.sideArc(x, y, 1.9, LOW + len * 0.25, P, 12) + k.sideArc(x, y, 1.9, LOW + len * 0.75, P, 12), { tone: "faint" }),
      ].join("");
    };
    const byDepthA = [...POSTS].sort((a, b) => s.depth([Math.cos(a), Math.sin(a), 0]) - s.depth([Math.cos(b), Math.sin(b), 0]));
    out.push(post(byDepthA[0]));

    // brass cap under the glass
    out.push(cyl(0, 0, 6.6, LOW + 1.2, 1.8, { tone: "mid" }, 36));
    // ── glass: see-through, the sand drawn inside it ──
    const GF = AX(0, 0, 0);
    const glass = S(G.lathe(GLASS, GF, P, { rims: "none", steps: 28, smooth: false }), { tone: "lo", crease: "none" })
      .replace('class="iso-fill"', 'class="iso-fill" style="fill-opacity:.35"')
      .replace(/class="iso-shade"/g, 'class="iso-shade" style="opacity:.5"')
      .replace('class="iso-top"', 'class="iso-top" style="opacity:.4"');
    out.push(glass);
    // sand: a pile in the bottom bulb, a little left in the top, a falling stream
    const pile = [
      [LOW + 3.6, 0],
      [LOW + 3.6, 5.4],
      [LOW + 5.4, 10.6, 1],
      [LOW + 11, 14.6, 1],
      [LOW + 17, 14.4, 1],
      [LOW + 19.5, 12.6],
      [LOW + 26, 2.6, 1],
      [LOW + 27, 0],
    ];
    out.push(S(G.lathe(pile, GF, P, { steps: 28, smooth: { rows: 2 } }), { tone: "hi", lit: true, crease: "none" }));
    out.push(S(G.disc(LOW + 27, NECK + 0.4, 0.4, GF, P), { tone: "hi", lit: true, crease: "none" }));
    out.push(S(G.solidOf([[NECK + 0.6, 1.6], [NECK + 6.5, 6.4]], GF, P, { steps: 24 }), { tone: "hi", lit: true, crease: "none" }));
    // the glass outline over its contents, with a highlight along the near side
    out.push(L(G.silhouetteOf(GLASS.slice(1, -1).map(([a, b]) => [a, b]), GF, P), { tone: "mid" }));
    const shine = [];
    for (const [a, b] of [[LOW + 7, LOW + 20], [HIGH - 20, HIGH - 7]]) {
      const pts = [];
      for (let z = a; z <= b; z += 1) {
        const r = radiusAt(z) - 2.2;
        const ang = (115 * Math.PI) / 180;
        pts.push(s.at([Math.cos(ang) * r, Math.sin(ang) * r, z]));
      }
      shine.push(L(k.pathOf(pts), { tone: "faint", free: true }));
    }
    out.push(shine.join(""));
    // brass caps where the glass meets the plates
    out.push(cyl(0, 0, 6.6, HIGH - 3, 3, { tone: "mid" }, 36));
    out.push(L(k.sideArc(0, 0, 6.6, HIGH - 1.5, P, 24), { tone: "faint" }));

    // front posts
    out.push(post(byDepthA[1]), post(byDepthA[2]));

    // ── top plate ──
    out.push(cyl(0, 0, R_PLATE - 2, HIGH, 2.4, { tone: "mid" }, 48));
    out.push(cyl(0, 0, R_PLATE, HIGH + 2.4, 3.6, { tone: "mid" }, 48, 0.8));
    out.push(L(k.sideArc(0, 0, R_PLATE, HIGH + 4.2, P, 48), { tone: "faint" }));
    out.push(L(k.ring(0, 0, R_PLATE - 4.5, HIGH + 6, P, 64), { tone: "faint" }));
    out.push(L(k.ring(0, 0, R_PLATE - 7, HIGH + 6, P, 64), { tone: "faint" }));
    // post caps through the top plate
    const caps = POSTS.map((a) => [Math.cos(a) * POST_R, Math.sin(a) * POST_R]);
    out.push(L(caps.map(([x, y]) => k.ring(x, y, 2.2, HIGH + 6, P, 14)).join(""), { tone: "lo" }));
    out.push(D(caps.map(([x, y]) => [x, y, HIGH + 6]), { size: 0.5 }));
    // a small turned finial at the centre
    out.push(S(G.solidOf([[0, 4.2], [1.2, 4.2], [2.6, 2.6, 1], [3.6, 0.8]], AX(0, 0, HIGH + 6), P), { tone: "mid" }));

    return out.join("");
  },
};

function radiusAt(z) {
  for (let i = 1; i < GLASS.length; i++) {
    const [s0, r0] = GLASS[i - 1];
    const [s1, r1] = GLASS[i];
    if (z >= s0 && z <= s1 && s1 > s0) return r0 + ((r1 - r0) * (z - s0)) / (s1 - s0);
  }
  return 0;
}
