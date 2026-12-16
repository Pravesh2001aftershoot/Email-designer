// Digital downloads purchased: a paper shopping bag from the studio with an
// SD card standing up out of it, and the paid receipt lying on the desk
// beside it. The files were bought; the card holds them. The card is the lit
// part.
import { scene, k, G } from "../lib.mjs";
import { tubePieces, tubeSvg } from "../kit/tube.mjs";

const BAG = { x: -48, y: -16, w: 80, d: 32, r: 0.6 };
const BAG_TOP = 42;
const HEM = 6;
const DEEP = BAG_TOP - 30;
const WALL = 0.9;
const OPEN = k.insetPlan(BAG, WALL);
const HANDLE_H = 15;
const CARD = { x0: 8, x1: 29, y0: -2.4, y1: -0.3, z0: DEEP, top: 72 };
const RECEIPT = { x: 44, y: -10, w: 24, d: 46 };
const SPARE = { x: -44, y: 26, w: 13, d: 15 };

export default {
  id: "digital-download-purchase",
  label: "Shopping bag with SD card",
  alt: "A paper shopping bag with an SD card standing up out of it, and a paid receipt beside it",
  build() {
    const s = scene(
      [
        ...k.boxCorners(BAG, 0, BAG_TOP),
        [BAG.x + 10, BAG.y + 5, BAG_TOP + HANDLE_H],
        [BAG.x + BAG.w - 10, BAG.y + BAG.d - 5, BAG_TOP + HANDLE_H],
        [CARD.x0, CARD.y0, CARD.top],
        [CARD.x1, CARD.y1, CARD.top],
        ...k.boxCorners(RECEIPT, 0, 0.4),
        ...k.boxCorners(SPARE, 0, 1.1),
      ],
      { pad: 26 },
    );
    const { P, S, L, D, slab, halo, plane, top, faceX, faceY, at } = s;
    const out = [];

    // ── rope handles: a run of tube that rises from the rim in a soft arch ──
    const handle = (y) => {
      const x0 = BAG.x + BAG.w / 2 - 12;
      const x1 = BAG.x + BAG.w / 2 + 12;
      const route = G.fillet(
        [[x0, y, BAG_TOP - 0.2], [x0 + 3, y, BAG_TOP + HANDLE_H], [x1 - 3, y, BAG_TOP + HANDLE_H], [x1, y, BAG_TOP - 0.2]],
        7,
        8,
        { P, tube: 1 },
      );
      return tubePieces(route, 1, P, { maxLength: 12 })
        .sort((a, b) => s.depth(a.mid) - s.depth(b.mid))
        .map((piece) => tubeSvg(piece, { tone: "mid" }))
        .join("");
    };

    // ── the bag ──
    out.push(halo(BAG, 0, 2));
    out.push(handle(BAG.y + 4));
    out.push(
      S(k.slabOf(BAG, 0, BAG_TOP, P, 2, 0), {
        tone: "mid",
        inner: L(k.sideSeam(BAG, BAG_TOP - HEM, P, 2) + k.sideSeam(BAG, 3.5, P, 2), { tone: "faint" }),
      }),
    );

    // side gusset on the right (+x) face: a centre crease and the folds that
    // meet it at the bottom
    const fx = faceX(BAG.x + BAG.w);
    const mid = BAG.y + BAG.d / 2;
    out.push(L(fx.path([[mid, 3.5 + BAG.d / 2], [mid, BAG_TOP]]), { tone: "faint" }));
    out.push(L(fx.path([[BAG.y, 3.5], [mid, 3.5 + BAG.d / 2], [BAG.y + BAG.d, 3.5]]), { tone: "faint" }));

    // printed studio label on the front (+y) face: a frame, an aperture mark
    // and the studio name as two rule lines
    const fy = faceY(BAG.y + BAG.d);
    const cx = BAG.x + BAG.w / 2;
    const lb = { a0: cx - 14, b0: 11, a1: cx + 14, b1: 31 };
    out.push(L(fy.rect(lb.a0, lb.b0, lb.a1, lb.b1), { tone: "lo" }));
    out.push(L(fy.circle(cx, 24.5, 3.8, 28), { tone: "lo" }));
    const blades = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const b = a + Math.PI / 2.4;
      blades.push(fy.path([[cx + 3.8 * Math.cos(a), 24.5 + 3.8 * Math.sin(a)], [cx + 1.4 * Math.cos(b), 24.5 + 1.4 * Math.sin(b)]]));
    }
    out.push(L(blades.join(""), { tone: "faint", free: true }));
    out.push(L(fy.path([[cx - 9, 17], [cx + 9, 17]]), { tone: "mid", free: true }));
    out.push(L(fy.path([[cx - 6, 14], [cx + 6, 14]]), { tone: "lo", free: true }));

    // inside the bag, clipped to the opening: the floor and the far walls
    const opening = k.onTop(k.ringOf(OPEN, 2), BAG_TOP, P, true);
    const inside = [];
    inside.push(`<path class="iso-shade" data-shade="0" d="${k.onTop(k.ringOf(OPEN, 2), DEEP, P, true)}"/>`);
    const wx = plane([OPEN.x, 0, 0], [0, 1, 0], [0, 0, 1]);
    inside.push(`<path class="iso-shade" data-shade="2" d="${wx.rect(OPEN.y, DEEP, OPEN.y + OPEN.d, BAG_TOP)}"/>`);
    const wy = plane([0, OPEN.y, 0], [1, 0, 0], [0, 0, 1]);
    inside.push(`<path class="iso-shade" data-shade="3" d="${wy.rect(OPEN.x, DEEP, OPEN.x + OPEN.w, BAG_TOP)}"/>`);
    inside.push(L(k.segment([OPEN.x, OPEN.y, DEEP], [OPEN.x, OPEN.y, BAG_TOP], P), { tone: "faint" }));
    // the inner face of the folded hem, along the far walls
    inside.push(L(wx.path([[OPEN.y, BAG_TOP - HEM], [OPEN.y + OPEN.d, BAG_TOP - HEM]]) + wy.path([[OPEN.x, BAG_TOP - HEM], [OPEN.x + OPEN.w, BAG_TOP - HEM]]), { tone: "faint" }));
    out.push(`<clipPath id="dp-open"><path d="${opening}"/></clipPath><g clip-path="url(#dp-open)">${inside.join("")}</g>`);

    // ── the SD card, standing in the bag: lit ──
    // It shows through the opening and above the rim, and the near walls hide
    // the rest: clip it to the opening plus everything above the near rim.
    const A = at([BAG.x, BAG.y + BAG.d, BAG_TOP]);
    const B = at([BAG.x + BAG.w, BAG.y + BAG.d, BAG_TOP]);
    const C = at([BAG.x + BAG.w, BAG.y, BAG_TOP]);
    const above = k.pathOf([A, B, C, [C[0], -1000], [A[0], -1000]], true);
    const card = [];
    const F = G.frameOf([0, 0, 0], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
    const outline = [[CARD.x0, CARD.z0], [CARD.x1, CARD.z0], [CARD.x1, CARD.top - 5], [CARD.x1 - 5, CARD.top], [CARD.x0, CARD.top]];
    card.push(S(G.prismOf(F, outline, CARD.y0, CARD.y1, P), { tone: "hi", lit: true, crease: "lo" }));
    const face = faceY(CARD.y1);
    const panel = [CARD.x0 + 2.4, BAG_TOP + 3, CARD.x1 - 2.4, CARD.top - 9];
    card.push(`<path class="iso-tint" d="${face.rect(...panel)}"/>`);
    card.push(L(face.rect(...panel), { tone: "lit" }));
    card.push(L(face.path([[panel[0] + 3, panel[3] - 4], [panel[0] + 15, panel[3] - 4]]), { tone: "lit", free: true }));
    card.push(L(face.path([[panel[0] + 3, panel[3] - 7.5], [panel[0] + 10, panel[3] - 7.5]]), { tone: "lo", free: true }));
    card.push(k.faceTextSvg(k.sideMatrix([panel[2] - 1.6, CARD.y1, panel[1] + 2.2], panel[1] + 2.2, P, "left"), "128GB", { size: 3, tone: "lit", anchor: "end" }));
    const grip = [];
    for (let x = CARD.x0 + 2.4; x < CARD.x1 - 6; x += 1.8) grip.push(face.path([[x, CARD.top - 5.6], [x, CARD.top - 2.4]]));
    card.push(L(grip.join(""), { tone: "lo", free: true }));
    // write-protect slider on the left edge
    const lx = plane([CARD.x0, 0, 0], [0, 1, 0], [0, 0, 1]);
    card.push(L(lx.rect(CARD.y0 + 0.4, CARD.top - 26, CARD.y1 - 0.4, CARD.top - 20), { tone: "lo" }));
    out.push(`<clipPath id="dp-card"><path d="${opening}"/><path d="${above}"/></clipPath><g clip-path="url(#dp-card)">${card.join("")}</g>`);
    out.push(L(opening, { tone: "lo" }));

    // front handle, painted after the card
    out.push(handle(BAG.y + BAG.d - 4));

    // ── a spare SD card lying on the desk in front of the bag ──
    const sp = [[SPARE.x, SPARE.y], [SPARE.x + SPARE.w, SPARE.y], [SPARE.x + SPARE.w, SPARE.y + SPARE.d - 2], [SPARE.x + SPARE.w - 2, SPARE.y + SPARE.d], [SPARE.x, SPARE.y + SPARE.d]];
    out.push(halo({ ...SPARE, r: 1 }, 0, 0.5));
    out.push(S(k.extrude(sp, 0, 1.1, P), { tone: "mid" }));
    const st = top(1.1);
    out.push(L(st.rect(SPARE.x + 1.6, SPARE.y + 4, SPARE.x + SPARE.w - 1.6, SPARE.y + SPARE.d - 1.6), { tone: "lo" }));
    const pins = [];
    for (let x = SPARE.x + 1.6; x < SPARE.x + SPARE.w - 2; x += 1.6) pins.push(st.path([[x, SPARE.y + 0.8], [x, SPARE.y + 2.8]]));
    out.push(L(pins.join(""), { tone: "lo", free: true }));

    // ── the receipt on the desk, torn edge nearest the viewer ──
    const R = RECEIPT;
    const teeth = [];
    const n = 8;
    for (let i = 0; i <= n; i++) teeth.push([R.x + R.w - (R.w * i) / n, R.y + R.d - (i % 2 ? 1.6 : 0)]);
    const ring = [[R.x, R.y], [R.x + R.w, R.y], ...teeth];
    out.push(halo({ x: R.x, y: R.y, w: R.w, d: R.d, r: 0.5 }, 0, 0.4));
    out.push(S(k.extrude(ring, 0, 0.4, P), { tone: "hi", crease: "none" }));
    const rz = 0.4;
    const rt = top(rz);
    const line = (y, from, to, tone = "lo") => L(rt.path([[R.x + from, R.y + y], [R.x + to, R.y + y]]), { tone, free: true });
    // header: studio name and date
    out.push(line(4, 6, 18, "mid"));
    out.push(line(6.6, 9, 15));
    out.push(L(rt.path([[R.x + 3, R.y + 9.5], [R.x + R.w - 3, R.y + 9.5]]), { tone: "faint", dotted: true }));
    // line items: name on the left, price on the right
    for (const [y, w] of [[13, 10], [16.5, 12], [20, 8]]) {
      out.push(line(y, 3, 3 + w));
      out.push(line(y, R.w - 8, R.w - 3));
    }
    out.push(L(rt.path([[R.x + 3, R.y + 23.5], [R.x + R.w - 3, R.y + 23.5]]), { tone: "faint", dotted: true }));
    // total, heavier
    out.push(line(27, 3, 9, "mid"));
    out.push(line(27, R.w - 10, R.w - 3, "mid"));
    // paid stamp: a ring with a check
    const c = [R.x + R.w / 2, R.y + 36];
    out.push(L(k.ring(c[0], c[1], 4.6, rz, P, 32), { tone: "mid" }));
    out.push(L(k.onTop([[c[0] - 2.2, c[1] - 0.2], [c[0] - 0.4, c[1] + 1.8], [c[0] + 2.4, c[1] - 1.8]], rz, P), { tone: "mid", free: true }));
    out.push(D([[R.x + 1.6, R.y + 1.6, rz]], { size: 0.4 }));

    return out.join("");
  },
};

