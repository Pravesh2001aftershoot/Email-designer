// Selections received: a contact sheet on a light table, with the client's
// chosen frames circled in grease pencil. The circles are the lit part.
import { scene, k, G } from "../lib.mjs";

const TABLE = { x: -72, y: -52, w: 144, d: 104, r: 5 };
const FOOT_Z = -5;
const TABLE_H = 15;
const RIM = 6;
const PANEL = k.insetPlan(TABLE, RIM);
const PANEL_Z = TABLE_H - 1.2;
const SHEET = { x: -46, y: -40, w: 92, d: 74, r: 0.4 };
const SHEET_Z = PANEL_Z + 0.3;
const STRIP_D = 18;
const FRAME_W = 19;
const COLS = 4;
const ROWS = 3;
const CHOSEN = [[0, 1], [1, 2], [2, 0]];
const LOUPE = { col: 3, row: 2, r: 9, h: 14 };

export default {
  id: "selections-received",
  label: "Light table",
  alt: "A contact sheet on a light table with the chosen frames circled, a loupe and a grease pencil",
  build() {
    const s = scene([...k.boxCorners(TABLE, FOOT_Z, TABLE_H), [0, 0, TABLE_H + 22]], { pad: 30 });
    const { P, S, L, D, slab, cyl, halo, feet, screws, faceY, faceX, top } = s;
    const out = [];

    // ── the light table ──
    out.push(halo(TABLE, FOOT_Z, 2));
    out.push(feet(TABLE, 10, 4.2, FOOT_Z, 0));
    out.push(S(k.slabOf(TABLE, 0, TABLE_H, P, 8, 1), { tone: "mid", inner: L(k.sideSeam(TABLE, 4, P, 8), { tone: "faint" }) }));
    // recessed glass panel: the frame's inner wall, then the glowing glass
    out.push(L(k.planOutline(PANEL, TABLE_H, P, 6), { tone: "lo" }));
    out.push(`<path class="iso-top" d="${k.onTop(k.ringOf(PANEL, 6), PANEL_Z, P, true)}"/>`);
    out.push(L(k.planOutline(PANEL, PANEL_Z, P, 6), { tone: "faint" }));
    // the panel's back wall is seen as a thin band between the rim edge and the glass
    out.push(L(k.planOutline(k.insetPlan(TABLE, 2.6), TABLE_H, P, 6), { tone: "faint" }));
    out.push(screws(k.corners(TABLE, 3), TABLE_H, 1.2));
    // dimmer knob and power rocker on the front (+y) face
    const front = TABLE.y + TABLE.d;
    const fy = faceY(front);
    const KF = G.frameAlong([44, front, 7.5], [0, 1, 0]);
    out.push(S(G.disc(0, 1.2, 5.4, KF, P), { tone: "mid" }));
    out.push(S(G.disc(1.2, 4.6, 4.4, KF, P), { tone: "mid", inner: L(G.arcOf(KF, 2.4, 4.4, P), { tone: "faint" }) }));
    out.push(L(G.circleOf(KF, 4.6, 2.2, P), { tone: "faint" }));
    out.push(L(fy.path([[44, 9.8], [44, 11.4]]), { tone: "hi", free: true }));
    out.push(slab({ x: 30, y: front - 0.2, w: 7, d: 1.6, r: 0.6 }, 4.6, 6, { tone: "mid" }, 3, 0.3));
    out.push(L(fy.path([[30, 7.6], [37, 7.6]]), { tone: "faint" }));
    // a dial scale around the dimmer
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.85 + (i / 6) * 1.3);
      out.push(L(fy.path([[44 + 6.8 * Math.cos(a), 7.5 - 6.8 * Math.sin(a)], [44 + 8 * Math.cos(a), 7.5 - 8 * Math.sin(a)]]), { tone: "lo", free: true }));
    }
    // vents on the right (+x) face
    const fx = faceX(TABLE.x + TABLE.w);
    for (let i = 0; i < 8; i++) {
      const a = -36 + i * 5;
      out.push(L(fx.path([[a, 4], [a + 2, 4], [a + 2, 10], [a, 10]], true), { tone: "lo" }));
    }

    // ── the contact sheet ──
    out.push(slab(SHEET, PANEL_Z, 0.3, { tone: "mid", crease: "none" }, 1));
    const tp = top(SHEET_Z);
    const x0 = SHEET.x + 4;
    const frameAt = (col, row) => {
      const y0 = SHEET.y + 5 + row * (STRIP_D + 4);
      return { a0: x0 + col * (FRAME_W + 2.2) + 1.2, b0: y0 + 3.4, a1: x0 + col * (FRAME_W + 2.2) + 1.2 + FRAME_W, b1: y0 + STRIP_D - 3.4 };
    };
    for (let row = 0; row < ROWS; row++) {
      const y0 = SHEET.y + 5 + row * (STRIP_D + 4);
      const strip = { a0: x0, a1: x0 + COLS * (FRAME_W + 2.2) + 0.2, b0: y0, b1: y0 + STRIP_D };
      out.push(`<path class="iso-shade" data-shade="1" d="${tp.rect(strip.a0, strip.b0, strip.a1, strip.b1)}"/>`);
      out.push(L(tp.rect(strip.a0, strip.b0, strip.a1, strip.b1), { tone: "lo" }));
      // sprocket holes along both edges: closed slots
      for (let a = strip.a0 + 1.6; a < strip.a1 - 2; a += 3.4) {
        for (const b of [strip.b0 + 0.9, strip.b1 - 2.3]) out.push(L(tp.rect(a, b, a + 1.6, b + 1.4), { tone: "faint" }));
      }
      for (let col = 0; col < COLS; col++) {
        const f = frameAt(col, row);
        out.push(`<path class="iso-top" d="${tp.rect(f.a0, f.b0, f.a1, f.b1)}"/>`);
        out.push(s.photo(tp, f.a0, f.b0, f.a1, f.b1, { up: -1, tone: "lo" }));
      }
    }
    // frame numbers and a short caption on the sheet's lower margin
    out.push(L(k.lineOnTop([SHEET.x + 4, SHEET.y + SHEET.d - 3], [SHEET.x + 30, SHEET.y + SHEET.d - 3], SHEET_Z, P), { tone: "faint", free: true }));

    // ── chosen frames: grease-pencil loops (the lit part) ──
    for (const [col, row] of CHOSEN) {
      const f = frameAt(col, row);
      const ca = (f.a0 + f.a1) / 2;
      const cb = (f.b0 + f.b1) / 2;
      const ra = FRAME_W / 2 + 1.6;
      const rb = (f.b1 - f.b0) / 2 + 2.6;
      const pts = Array.from({ length: 40 }, (_, i) => {
        const t = (i / 40) * Math.PI * 2;
        const wob = 1 + 0.04 * Math.sin(t * 3 + col);
        return [ca + ra * wob * Math.cos(t), cb + rb * wob * Math.sin(t)];
      });
      out.push(`<path class="iso-line" data-tone="lit" data-heavy="" d="${tp.path(pts, true)}"/>`);
    }

    // ── loupe standing on a frame ──
    const lf = frameAt(LOUPE.col, LOUPE.row);
    const lc = [(lf.a0 + lf.a1) / 2, (lf.b0 + lf.b1) / 2];
    const LF = G.frameOf([lc[0], lc[1], SHEET_Z], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
    out.push(halo({ x: lc[0] - 9, y: lc[1] - 9, w: 18, d: 18, r: 9 }, SHEET_Z, 0.5));
    out.push(S(G.solidOf([[0, LOUPE.r], [LOUPE.h - 3, LOUPE.r - 2.2]], LF, P), { tone: "mid", inner: L(G.arcOf(LF, 2, LOUPE.r - 0.35, P, { slope: -2.2 / (LOUPE.h - 3) }), { tone: "faint" }) }));
    out.push(S(G.disc(LOUPE.h - 3, LOUPE.h, LOUPE.r - 1.4, LF, P), { tone: "mid", inner: L(G.ribsOf(LF, LOUPE.h - 3, LOUPE.h, LOUPE.r - 1.4, 40, P), { tone: "faint" }) }));
    // the lens: a magnified frame seen through the glass
    const lensZ = SHEET_Z + LOUPE.h;
    out.push(L(k.ring(lc[0], lc[1], LOUPE.r - 2.6, lensZ, P, 40), { tone: "lo" }));
    out.push(L(k.onTop([[lc[0] - 6.4, lc[1] + 1], [lc[0] - 2, lc[1] - 2.6], [lc[0] + 1, lc[1] - 0.4], [lc[0] + 4, lc[1] - 3.6], [lc[0] + 6.4, lc[1] - 1]], lensZ, P), { tone: "lo" }));
    out.push(L(k.onTop(Array.from({ length: 9 }, (_, i) => {
      const t = Math.PI * (1.1 + i * 0.05);
      return [lc[0] + 4.6 * Math.cos(t), lc[1] + 4.6 * Math.sin(t)];
    }), lensZ, P), { tone: "hi", free: true }));

    // ── grease pencil lying on the rim's front edge ──
    const PF = G.frameOf([-62, front - 9, PANEL_Z + 0.3 + 2], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
    const hex = Array.from({ length: 6 }, (_, i) => [2 * Math.cos((i * Math.PI) / 3 + Math.PI / 6), 2 * Math.sin((i * Math.PI) / 3 + Math.PI / 6)]);
    out.push(halo({ x: -62, y: front - 11, w: 56, d: 4, r: 2 }, PANEL_Z + 0.3, 0.5));
    out.push(S(G.prismOf(PF, hex, 0, 46, P), { tone: "mid" }));
    // paper wrap seams and the pull string
    for (const sx of [12, 24, 36]) out.push(L(G.arcOf(PF, sx, 2, P), { tone: "faint" }));
    out.push(S(G.solidOf([[46, 1.7], [52, 0.5, 1], [53, 0.2, 1]], PF, P), { tone: "lo" }));
    out.push(S(G.disc(-1, 0, 1.7, PF, P), { tone: "mid" }));

    return out.join("");
  },
};
