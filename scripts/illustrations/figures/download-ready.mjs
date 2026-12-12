// Download ready: a desk card reader with the SD card seated in its slot,
// cabled to a small external drive. The files are ready to copy. The card is
// the lit part.
import { scene, k, G } from "../lib.mjs";
import { tubePieces, tubeSvg } from "../kit/tube.mjs";

const READER = { x: -30, y: -20, w: 60, d: 40, r: 6 };
const FOOT_Z = -2.4;
const R_TOP = 12;
const CARD = { x0: -13, x1: 13, y0: -4.4, y1: -2.3, top: 34 };
const DRIVE = { x: -96, y: 8, w: 40, d: 52, r: 5 };
const D_TOP = 10;
const SPARE = [40, 18];
const x0last = (g) => { let last = 0; for (let x = g.x + 6; x < g.x + g.w - 4; x += 3.2) last = x; return last; };

export default {
  id: "download-ready",
  label: "Card reader and drive",
  alt: "An SD card seated in a desk card reader, cabled to an external drive",
  build() {
    const s = scene(
      [...k.boxCorners(READER, FOOT_Z, R_TOP), [0, CARD.y0, CARD.top], ...k.boxCorners(DRIVE, 0, D_TOP), [SPARE[0] + 14, SPARE[1] + 18, 0]],
      { pad: 34 },
    );
    const { P, S, L, D, slab, cyl, halo, faceY, faceX, top, byDepth, labelPlate } = s;
    const out = [];

    // ── external drive, furthest back ──
    out.push(halo(DRIVE, 0, 2));
    out.push(S(k.slabOf(DRIVE, 0, D_TOP, P, 6, 0.8), { tone: "mid", inner: L(k.sideSeam(DRIVE, 2.4, P, 6) + k.sideSeam(DRIVE, D_TOP - 2.4, P, 6), { tone: "faint" }) }));
    // rubber bumper band between the seams: ribbed on the visible faces
    const dfx = faceX(DRIVE.x + DRIVE.w);
    const ribs = [];
    for (let y = DRIVE.y + 6; y < DRIVE.y + DRIVE.d - 5; y += 3) ribs.push(dfx.path([[y, 2.4], [y, D_TOP - 2.4]]));
    out.push(L(ribs.join(""), { tone: "faint" }));
    out.push(L(k.planOutline(k.insetPlan(DRIVE, 4), D_TOP, P, 5), { tone: "faint" }));
    // grooved lid: lines that run between the inset groove's sides
    const g = k.insetPlan(DRIVE, 4);
    const lid = [];
    for (let x = g.x + 6; x < g.x + g.w - 4; x += 3.2) lid.push(k.lineOnTop([x, g.y + 0.4], [x, g.y + 14], D_TOP, P));
    lid.push(k.lineOnTop([g.x + 6, g.y + 14], [x0last(g), g.y + 14], D_TOP, P));
    out.push(L(lid.join(""), { tone: "faint" }));
    out.push(labelPlate({ x: g.x + 6, y: g.y + 22, w: 20, d: 12, r: 0.8 }, D_TOP, { lines: [0.8, 0.5] }));
    // activity light on the front face
    out.push(D([[DRIVE.x + DRIVE.w - 6, DRIVE.y + DRIVE.d, 5]], { size: 0.9, tone: "hi" }));

    // ── the reader ──
    out.push(halo(READER, FOOT_Z, 2));
    for (const [x, y] of byDepth(k.corners(READER, 6))) out.push(cyl(x, y, 3, FOOT_Z, R_TOP * 0 + 2.4, { tone: "lo" }, 18));
    out.push(S(k.slabOf(READER, 0, R_TOP, P, 8, 1.2), { tone: "mid", inner: L(k.sideSeam(READER, 3, P, 8), { tone: "faint" }) }));
    out.push(L(k.planOutline(k.insetPlan(READER, 3), R_TOP, P, 6), { tone: "faint" }));
    out.push(s.screws(k.corners(READER, 4.6), R_TOP, 1.2));
    // SD slot (the card stands in it) and microSD slot: closed slots
    const slot = { x: CARD.x0 - 1.4, y: CARD.y0 - 1, w: CARD.x1 - CARD.x0 + 2.8, d: CARD.y1 - CARD.y0 + 2, r: 0.8 };
    out.push(`<path class="iso-shade" data-shade="0" d="${k.planOutline(slot, R_TOP, P, 3)}"/>`);
    out.push(L(k.planOutline(slot, R_TOP, P, 3), { tone: "mid" }));
    const micro = { x: -7, y: 7, w: 14, d: 1.8, r: 0.6 };
    out.push(`<path class="iso-shade" data-shade="0" d="${k.planOutline(micro, R_TOP, P, 3)}"/>`);
    out.push(L(k.planOutline(micro, R_TOP, P, 3), { tone: "mid" }));
    // engraved card icons beside each slot
    out.push(L(k.onTop([[18, -5], [22, -5], [22, -1], [19.4, -1], [18, -2.4]], R_TOP, P, true), { tone: "lo" }));
    out.push(L(k.onTop([[10, 7], [12.4, 7], [12.4, 9.4], [10.8, 9.4], [10, 8.6]], R_TOP, P, true), { tone: "lo" }));
    // status light on the top front edge
    out.push(L(k.ring(-20, 12, 1.5, R_TOP, P, 14), { tone: "lo" }));
    out.push(D([[-20, 12, R_TOP]], { size: 1, tone: "hi" }));
    // front face: a vent of closed slots
    const fy = faceY(READER.y + READER.d);
    for (let i = 0; i < 7; i++) {
      const a = 2 + i * 3;
      out.push(L(fy.path([[a, 4.4], [a + 1.4, 4.4], [a + 1.4, 8.4], [a, 8.4]], true), { tone: "lo" }));
    }

    // ── USB-C cable from the reader's front to the drive, lying on the desk ──
    const r = 1.3;
    const front = READER.y + READER.d;
    const end = [-22, front + 5.2, 3.2];
    const port = [DRIVE.x + DRIVE.w + 5.2, 40, 3.2];
    const route = G.fillet([end, [-22, front + 10, r], [-26, 40, r], [port[0] + 7, 40, r], port], 6, 8, { P, tube: r });
    out.push(slab({ x: -25, y: front, w: 6, d: 5.2, r: 1.4 }, 0.6, 5.2, { tone: "mid" }, 3, 0.3));
    out.push(slab({ x: DRIVE.x + DRIVE.w, y: 37, w: 5.2, d: 6, r: 1.4 }, 0.6, 5.2, { tone: "mid" }, 3, 0.3));
    for (const piece of tubePieces(route, r, P, { maxLength: 14 }).sort((a, b) => s.depth(a.mid) - s.depth(b.mid))) out.push(tubeSvg(piece, { tone: "mid" }));

    // ── the SD card, seated: lit ──
    const F = G.frameOf([0, 0, 0], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
    const outline = [[CARD.x0, R_TOP], [CARD.x1, R_TOP], [CARD.x1, CARD.top - 4], [CARD.x1 - 4, CARD.top], [CARD.x0, CARD.top]];
    out.push(S(G.prismOf(F, outline, CARD.y0, CARD.y1, P), { tone: "hi", lit: true, crease: "lo" }));
    const face = faceY(CARD.y1);
    // label panel, grip ridges and a size mark
    out.push(L(face.rect(CARD.x0 + 2, R_TOP + 4, CARD.x1 - 2, CARD.top - 7), { tone: "lit" }));
    out.push(`<path class="iso-tint" d="${face.rect(CARD.x0 + 2, R_TOP + 4, CARD.x1 - 2, CARD.top - 7)}"/>`);
    out.push(L(face.path([[CARD.x0 + 5, CARD.top - 11], [CARD.x0 + 16, CARD.top - 11]]), { tone: "lit", free: true }));
    out.push(L(face.path([[CARD.x0 + 5, CARD.top - 14], [CARD.x0 + 12, CARD.top - 14]]), { tone: "lo", free: true }));
    out.push(k.faceTextSvg(k.sideMatrix([CARD.x1 - 3.5, CARD.y1, R_TOP + 6.2], R_TOP + 6.2, P, "left"), "64GB", { size: 2.6, tone: "lit", anchor: "end" }));
    const grip = [];
    for (let x = CARD.x0 + 2; x < CARD.x1 - 5; x += 1.6) grip.push(face.path([[x, CARD.top - 4.4], [x, CARD.top - 2]]));
    out.push(L(grip.join(""), { tone: "lo", free: true }));

    // ── a spare card lying on the desk ──
    const spare = [[SPARE[0], SPARE[1]], [SPARE[0] + 13, SPARE[1]], [SPARE[0] + 13, SPARE[1] + 13], [SPARE[0] + 11, SPARE[1] + 15], [SPARE[0], SPARE[1] + 15]];
    out.push(halo({ x: SPARE[0], y: SPARE[1], w: 13, d: 15, r: 1 }, 0, 0.5));
    out.push(S(k.extrude(spare, 0, 1.1, P), { tone: "mid" }));
    const sp = top(1.1);
    out.push(L(sp.rect(SPARE[0] + 1.6, SPARE[1] + 4, SPARE[0] + 11.4, SPARE[1] + 13.4), { tone: "lo" }));
    const pins = [];
    for (let x = SPARE[0] + 1.6; x < SPARE[0] + 11; x += 1.6) pins.push(sp.path([[x, SPARE[1] + 0.8], [x, SPARE[1] + 2.8]]));
    out.push(L(pins.join(""), { tone: "lo", free: true }));

    return out.join("");
  },
};
