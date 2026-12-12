// Gallery delivered: a keepsake presentation box, opened. The hinged lid
// stands back with its felt lining showing, and a stack of matted prints sits
// in the felt-lined tray. The top print is the lit part.
import { scene, k, G } from "../lib.mjs";

const BOX = { x: -50, y: -38, w: 100, d: 76, r: 2.5 };
const FOOT_Z = -3;
const RIM = 18;
const FLOOR = 5;
const WALL = 3.2;
const OPEN = k.insetPlan(BOX, WALL);
const STACK = k.insetPlan(OPEN, 3.4);
const STACK_TOP = 25;
const LID_H = 72;
const LID_T = 11;
const TILT = (16 * Math.PI) / 180;
const USB = { x: 60, y: 20, w: 8, d: 22, r: 1.5 };

export default {
  id: "gallery-delivered",
  label: "Keepsake box of prints",
  alt: "An open keepsake box holding a stack of matted prints",
  build() {
    const up = [0, -Math.sin(TILT), Math.cos(TILT)];
    const back = [0, -Math.cos(TILT), -Math.sin(TILT)];
    const hinge = [0, BOX.y, RIM];
    const lidTop = [0, hinge[1] + up[1] * LID_H, hinge[2] + up[2] * LID_H];
    const s = scene(
      [...k.boxCorners(BOX, FOOT_Z, RIM), [BOX.x, lidTop[1] + back[1] * LID_T, lidTop[2]], [BOX.x + BOX.w, lidTop[1] + back[1] * LID_T, lidTop[2]], ...k.boxCorners(USB, 0, 4)],
      { pad: 34 },
    );
    const { P, S, L, D, slab, cyl, halo, plane, top, faceY, faceX, photo } = s;
    const out = [];

    // ── lid, opened past upright on its hinges ──
    const FL = G.frameOf([BOX.x, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
    const yz = (p) => [p[1], p[2]];
    const add = (a, b, t) => [a[0] + b[0] * t, a[1] + b[1] * t, a[2] + b[2] * t];
    const c0 = hinge;
    const c1 = add(hinge, up, LID_H);
    const c2 = add(c1, back, LID_T);
    const c3 = add(hinge, back, LID_T);
    out.push(S(G.prismOf(FL, [yz(c0), yz(c1), yz(c2), yz(c3)], 0, BOX.w, P), { tone: "mid" }));
    // the inside of the lid: a rim, then a felt panel and a ribbon strap across it
    const lid = plane([BOX.x, hinge[1], hinge[2]], [1, 0, 0], up);
    const lw = BOX.w;
    out.push(L(lid.rect(3, 3, lw - 3, LID_H - 3), { tone: "lo" }));
    out.push(`<path class="iso-shade" data-shade="1" d="${lid.rect(5, 5, lw - 5, LID_H - 5)}"/>`);
    out.push(L(lid.rect(5, 5, lw - 5, LID_H - 5), { tone: "faint" }));
    // studio card tucked in the lid: a small plate with printed lines
    out.push(`<path class="iso-fill" d="${lid.rect(lw / 2 - 18, LID_H - 30, lw / 2 + 18, LID_H - 12)}"/>`);
    out.push(L(lid.rect(lw / 2 - 18, LID_H - 30, lw / 2 + 18, LID_H - 12), { tone: "lo" }));
    out.push(L(lid.path([[lw / 2 - 12, LID_H - 17], [lw / 2 + 12, LID_H - 17]]), { tone: "mid", free: true }));
    out.push(L(lid.path([[lw / 2 - 9, LID_H - 21.5], [lw / 2 + 9, LID_H - 21.5]]), { tone: "lo", free: true }));
    out.push(L(lid.path([[lw / 2 - 6, LID_H - 25], [lw / 2 + 6, LID_H - 25]]), { tone: "lo", free: true }));
    // corner pockets that hold the card
    for (const [a, b, da, db] of [[lw / 2 - 18, LID_H - 30, 1, 1], [lw / 2 + 18, LID_H - 30, -1, 1], [lw / 2 - 18, LID_H - 12, 1, -1], [lw / 2 + 18, LID_H - 12, -1, -1]]) {
      out.push(`<path class="iso-shade" data-shade="2" d="${lid.path([[a, b], [a + 5 * da, b], [a, b + 5 * db]], true)}"/>`);
      out.push(L(lid.path([[a + 5 * da, b], [a, b + 5 * db]]), { tone: "lo" }));
    }
    // ribbon strap: runs from rim to rim
    out.push(`<path class="iso-shade" data-shade="0" d="${lid.rect(5, 18, lw - 5, 23)}"/>`);
    out.push(L(lid.path([[5, 18], [lw - 5, 18]]) + lid.path([[5, 23], [lw - 5, 23]]), { tone: "lo" }));

    // ── the box ──
    out.push(halo(BOX, FOOT_Z, 2));
    for (const [x, y] of s.byDepth(k.corners(BOX, 7))) out.push(cyl(x, y, 3.4, FOOT_Z, 3, { tone: "lo" }, 20));
    out.push(S(k.slabOf(BOX, 0, RIM, P, 4, 0.8), { tone: "mid", inner: L(k.sideSeam(BOX, 3, P, 4), { tone: "faint" }) }));
    // embossed panel on the front face and the right face
    const fy = faceY(BOX.y + BOX.d);
    out.push(L(fy.rect(BOX.x + 8, 6, BOX.x + BOX.w - 8, RIM - 3), { tone: "faint" }));
    out.push(L(fy.rect(-11, 8.5, 11, RIM - 5.5), { tone: "lo" }));
    out.push(L(fy.path([[-7, 11.5], [7, 11.5]]), { tone: "mid", free: true }));
    const fx = faceX(BOX.x + BOX.w);
    out.push(L(fx.rect(BOX.y + 8, 6, BOX.y + BOX.d - 8, RIM - 3), { tone: "faint" }));
    // finger notch at the front of the rim
    out.push(L(k.ring(0, BOX.y + BOX.d - WALL / 2, 1.2, RIM, P, 14), { tone: "lo" }));

    // inside the tray, clipped to the opening: felt floor and the far walls
    const opening = k.onTop(k.ringOf(OPEN, 3), RIM, P, true);
    const inside = [];
    inside.push(`<path class="iso-shade" data-shade="0" d="${k.onTop(k.ringOf(OPEN, 3), FLOOR, P, true)}"/>`);
    const wx = plane([OPEN.x, 0, 0], [0, 1, 0], [0, 0, 1]);
    inside.push(`<path class="iso-shade" data-shade="2" d="${wx.rect(OPEN.y, FLOOR, OPEN.y + OPEN.d, RIM)}"/>`);
    const wy = plane([0, OPEN.y, 0], [1, 0, 0], [0, 0, 1]);
    inside.push(`<path class="iso-shade" data-shade="3" d="${wy.rect(OPEN.x, FLOOR, OPEN.x + OPEN.w, RIM)}"/>`);
    inside.push(L(k.segment([OPEN.x, OPEN.y, FLOOR], [OPEN.x, OPEN.y, RIM], P), { tone: "faint" }));
    // felt ribbon lying under the stack, its loop showing at the front
    inside.push(slab(STACK, FLOOR, RIM - FLOOR, { tone: "hi", crease: "lo" }, 2));
    out.push(`<clipPath id="gd-open"><path d="${opening}"/></clipPath><g clip-path="url(#gd-open)">${inside.join("")}</g>`);
    out.push(L(opening, { tone: "lo" }));

    // hinges on the back edge
    for (const x of [-32, 22]) {
      const F = G.frameAlong([x, BOX.y - 0.6, RIM], [1, 0, 0]);
      out.push(S(G.disc(0, 10, 1.8, F, P), { tone: "mid" }));
      out.push(L(G.arcOf(F, 3.3, 1.8, P) + G.arcOf(F, 6.7, 1.8, P), { tone: "lo" }));
    }

    // ── the stack above the rim: one sheet per line ──
    const above = STACK_TOP - RIM;
    const seams = [];
    for (let z = RIM + 1; z < STACK_TOP - 0.5; z += 1) seams.push(k.sideSeam(STACK, z, P, 2));
    out.push(S(k.slabOf(STACK, RIM, above, P, 2), { tone: "hi", crease: "lo", inner: L(seams.join(""), { tone: "faint" }) }));
    // the top print: a mat board with its window and the photograph: lit
    const TOPP = STACK;
    const tz = STACK_TOP + 0.8;
    out.push(S(k.slabOf(TOPP, STACK_TOP, 0.8, P, 2, 0.4), { tone: "hi", lit: true, crease: "none" }));
    const tp = top(tz);
    const win = { a0: TOPP.x + 9, b0: TOPP.y + 8, a1: TOPP.x + TOPP.w - 9, b1: TOPP.y + TOPP.d - 13 };
    out.push(`<path class="iso-fill" d="${tp.rect(win.a0, win.b0, win.a1, win.b1)}"/>`);
    out.push(L(tp.rect(win.a0 - 1, win.b0 - 1, win.a1 + 1, win.b1 + 1), { tone: "lit" }));
    out.push(photo(tp, win.a0, win.b0, win.a1, win.b1, { up: -1, tone: "mid" }));
    // signature line under the window
    out.push(L(k.lineOnTop([win.a1 - 18, win.b1 + 6], [win.a1, win.b1 + 6], tz, P), { tone: "lit", free: true }));
    // ribbon pull: a tab coming out from under the top print at the right end
    const tab = { x: TOPP.x + TOPP.w - 1, y: -4, w: 5.5, d: 8, r: 0.4 };
    out.push(slab(tab, STACK_TOP - 0.4, 0.5, { tone: "mid", crease: "none" }, 1));
    out.push(L(k.segment([tab.x + 5.5, -4, STACK_TOP + 0.1], [tab.x + 5.5, -4, RIM], P) + k.segment([tab.x + 5.5, 4, STACK_TOP + 0.1], [tab.x + 5.5, 4, RIM], P), { tone: "lo" }));

    // ── a wooden USB drive with the full-resolution files, on the bench ──
    out.push(halo(USB, 0, 1));
    out.push(S(k.slabOf(USB, 0, 4, P, 3, 0.4), { tone: "mid" }));
    out.push(L(k.sideSeam(USB, 2, P, 3), { tone: "faint" }));
    out.push(L(k.lineOnTop([USB.x + 2, USB.y + 6], [USB.x + USB.w - 2, USB.y + 6], 4, P) + k.lineOnTop([USB.x + 2, USB.y + 9], [USB.x + USB.w - 2, USB.y + 9], 4, P), { tone: "faint" }));
    const plug = { x: USB.x + 1.6, y: USB.y - 7, w: USB.w - 3.2, d: 7.2, r: 0.3 };
    out.push(slab(plug, 0.6, 2.4, { tone: "lo" }, 1));
    out.push(L(k.planOutline({ x: plug.x + 1.2, y: plug.y + 1.5, w: 1.4, d: 2, r: 0.2 }, 3, P, 1) + k.planOutline({ x: plug.x + plug.w - 2.6, y: plug.y + 1.5, w: 1.4, d: 2, r: 0.2 }, 3, P, 1), { tone: "mid" }));
    out.push(L(k.ring(USB.x + USB.w / 2, USB.y + USB.d - 4, 1.2, 4, P, 12), { tone: "lo" }));

    return out.join("");
  },
};
