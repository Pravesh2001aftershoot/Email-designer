// Cart reminder: a small shop cart parked with the client's picks still in
// it: a framed print standing at the back and two rolled prints. A wire
// basket on four casters, a lower shelf and a push handle with a grip. The
// framed print, the thing left waiting, is the lit part.
import { scene, k, G } from "../lib.mjs";
import { tubePieces, tubeSvg } from "../kit/tube.mjs";

const B = { x: -34, y: -22, w: 70, d: 44, r: 1 };
const BOT = 24; // basket underside
const TOP = 54; // basket rim
const WALL = 1.2;
const OPEN = k.insetPlan(B, WALL);
const FLOOR = BOT + 2;
const LEGS = k.corners(B, 3);
const SHELF = { x: B.x + 1, y: B.y + 1, w: B.w - 2, d: B.d - 2, r: 0.6 };
const SHELF_Z = 11;
const WHEEL_R = 3.5;
const HANDLE = { x: -45, z: 67, y: 18 };
const LEAN = (8 * Math.PI) / 180;
// stands along x near the far (-y) wall, leaning back against it, facing the viewer
const PRINT = { x: -12, y: -15, half: 16, h: 38, t: 3 };

export default {
  id: "cart-reminder",
  label: "Cart with prints",
  alt: "A small shop cart holding a framed print and two rolled prints, waiting to be checked out",
  build() {
    const s = scene(
      [
        ...k.boxCorners(B, 0, TOP),
        [HANDLE.x - 2.5, -HANDLE.y, HANDLE.z + 2.5],
        [HANDLE.x - 2.5, HANDLE.y, HANDLE.z + 2.5],
        [PRINT.x - PRINT.half, PRINT.y - PRINT.h * Math.sin(LEAN), FLOOR + PRINT.h * Math.cos(LEAN)],
        [PRINT.x + PRINT.half, PRINT.y - PRINT.h * Math.sin(LEAN), FLOOR + PRINT.h * Math.cos(LEAN)],
      ],
      { pad: 30 },
    );
    const { P, S, L, D, at, slab, cyl, halo, plane, faceX, faceY, photo } = s;
    const out = [];
    const xr = B.x + B.w;
    const yf = B.y + B.d;

    out.push(halo(k.insetPlan(B, -3), 0, 1));

    // ── push handle, behind the basket: a bent tube with a grip across it ──
    const route = G.fillet(
      [[B.x + 1, -HANDLE.y, TOP - 3], [HANDLE.x, -HANDLE.y, HANDLE.z], [HANDLE.x, HANDLE.y, HANDLE.z], [B.x + 1, HANDLE.y, TOP - 3]],
      5,
      8,
      { P, tube: 1 },
    );
    out.push(
      tubePieces(route, 1, P, { maxLength: 10 })
        .sort((a, b) => s.depth(a.mid) - s.depth(b.mid))
        .map((piece) => tubeSvg(piece, { tone: "mid" }))
        .join(""),
    );
    const grip = G.frameOf([HANDLE.x, -11, HANDLE.z], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
    const round = (r, n = 16) => Array.from({ length: n }, (_, i) => [r * Math.cos((i / n) * Math.PI * 2), r * Math.sin((i / n) * Math.PI * 2)]);
    out.push(S(G.prismOf(grip, round(2.2), 0, 22, P), { tone: "mid", crease: "none" }));
    out.push(L(k.segment([HANDLE.x, -6, HANDLE.z + 2.2], [HANDLE.x, -4, HANDLE.z + 2.2], P) + k.segment([HANDLE.x, 4, HANDLE.z + 2.2], [HANDLE.x, 6, HANDLE.z + 2.2], P), { tone: "faint" }));

    // ── chassis: a caster, stem and leg at each corner, and the lower shelf ──
    const leg = ([x, y]) => {
      const parts = [];
      const wheel = G.frameOf([x, y - 1.2, WHEEL_R], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
      parts.push(S(G.prismOf(wheel, round(WHEEL_R, 20), 0, 2.4, P), { tone: "lo", crease: "none" }));
      parts.push(D([[x, y + 1.2, WHEEL_R]], { size: 0.6, tone: "mid" }));
      parts.push(slab({ x: x - 2.2, y: y - 2, w: 4.4, d: 4, r: 0.5 }, WHEEL_R * 2, 2, { tone: "mid" }, 2));
      parts.push(cyl(x, y, 1.3, WHEEL_R * 2 + 2, BOT - WHEEL_R * 2 - 2, { tone: "mid" }, 16));
      return parts.join("");
    };
    const order = s.byDepth(LEGS);
    out.push(leg(order[0]));
    const wires = [];
    for (let y = SHELF.y + 5; y < SHELF.y + SHELF.d - 2; y += 5) wires.push(k.lineOnTop([SHELF.x + 2, y], [SHELF.x + SHELF.w - 2, y], SHELF_Z + 1.2, P));
    out.push(S(k.slabOf(SHELF, SHELF_Z, 1.2, P, 2), { tone: "mid", inner: L(wires.join(""), { tone: "faint" }) }));
    for (const p of order.slice(1)) out.push(leg(p));

    // ── the basket ──
    out.push(S(k.slabOf(B, BOT, TOP - BOT, P, 2), { tone: "mid", inner: L(k.sideSeam(B, TOP - 3.5, P, 2) + k.sideSeam(B, BOT + 3, P, 2), { tone: "lo" }) }));
    // wire mesh on the two faces we see
    const mesh = [];
    const fx = faceX(xr);
    const fy = faceY(yf);
    for (let y = B.y + 5.5; y < yf - 2; y += 5.5) mesh.push(fx.path([[y, BOT + 3], [y, TOP - 3.5]]));
    for (let x = B.x + 5.5; x < xr - 2; x += 5.5) mesh.push(fy.path([[x, BOT + 3], [x, TOP - 3.5]]));
    for (let z = BOT + 9; z < TOP - 5; z += 6) mesh.push(fx.path([[B.y, z], [yf, z]]) + fy.path([[B.x, z], [xr, z]]));
    out.push(L(mesh.join(""), { tone: "faint" }));

    // inside, clipped to the opening: floor, the two far walls and their mesh
    const opening = k.onTop(k.ringOf(OPEN, 2), TOP, P, true);
    const inside = [];
    inside.push(`<path class="iso-shade" data-shade="0" d="${k.onTop(k.ringOf(OPEN, 2), FLOOR, P, true)}"/>`);
    const wx = plane([OPEN.x, 0, 0], [0, 1, 0], [0, 0, 1]);
    const wy = plane([0, OPEN.y, 0], [1, 0, 0], [0, 0, 1]);
    inside.push(`<path class="iso-shade" data-shade="2" d="${wx.rect(OPEN.y, FLOOR, OPEN.y + OPEN.d, TOP)}"/>`);
    inside.push(`<path class="iso-shade" data-shade="3" d="${wy.rect(OPEN.x, FLOOR, OPEN.x + OPEN.w, TOP)}"/>`);
    const inMesh = [];
    for (let y = OPEN.y + 5.5; y < OPEN.y + OPEN.d - 2; y += 5.5) inMesh.push(wx.path([[y, FLOOR], [y, TOP - 3.5]]));
    for (let x = OPEN.x + 5.5; x < OPEN.x + OPEN.w - 2; x += 5.5) inMesh.push(wy.path([[x, FLOOR], [x, TOP - 3.5]]));
    inside.push(L(inMesh.join(""), { tone: "faint" }));
    inside.push(L(k.segment([OPEN.x, OPEN.y, FLOOR], [OPEN.x, OPEN.y, TOP], P), { tone: "faint" }));
    out.push(`<clipPath id="cr-open"><path d="${opening}"/></clipPath><g clip-path="url(#cr-open)">${inside.join("")}</g>`);

    // ── what is in the cart, showing through the opening and above the near rim ──
    const A = at([B.x, yf, TOP]);
    const Bn = at([xr, yf, TOP]);
    const C = at([xr, B.y, TOP]);
    const above = k.pathOf([A, Bn, C, [C[0], -1000], [A[0], -1000]], true);
    const items = [];

    // the framed print, leaning back against the far wall: lit
    const v = [0, -Math.sin(LEAN), Math.cos(LEAN)];
    const a = [0, Math.cos(LEAN), Math.sin(LEAN)];
    const o = [PRINT.x, PRINT.y, FLOOR];
    const F = G.frameOf(o, a, [1, 0, 0], v);
    const { half, h, t } = PRINT;
    const face = plane(G.add3(o, G.mul3(a, t)), [1, 0, 0], v);
    const M = 3.2;
    const inner =
      L(face.rect(-half + M, M, half - M, h - M), { tone: "lit" }) +
      L(face.path([[-half, 0], [-half + M, M]]) + face.path([[half, 0], [half - M, M]]) + face.path([[-half, h], [-half + M, h - M]]) + face.path([[half, h], [half - M, h - M]]), { tone: "lit" }) +
      photo(face, -half + 7.5, 7.5, half - 7.5, h - 7.5, { tone: "lit", lit: true });
    items.push(S(G.prismOf(F, [[-half, 0], [half, 0], [half, h], [-half, h]], 0, t, P), { tone: "hi", lit: true, crease: "lo", inner }));

    // two rolled prints, each with a paper band, the spiral showing at the top
    for (const [x, y, r, len] of [[14, -8, 3.4, 40], [24, 0, 3, 34]]) {
      const zt = FLOOR + len;
      const spiral = [];
      for (let i = 0; i <= 30; i++) {
        const ang = (i / 30) * Math.PI * 4;
        const rr = r * (0.15 + 0.6 * (i / 30));
        spiral.push([x + rr * Math.cos(ang), y + rr * Math.sin(ang)]);
      }
      items.push(
        cyl(x, y, r, FLOOR, len, {
          tone: "mid",
          inner: L(k.sideArc(x, y, r, zt - 9, P) + k.sideArc(x, y, r, zt - 12, P), { tone: "lo" }) + L(k.onTop(spiral, zt, P), { tone: "faint", free: true }),
        }, 28),
      );
    }
    out.push(`<clipPath id="cr-in"><path d="${opening}"/><path d="${above}"/></clipPath><g clip-path="url(#cr-in)">${items.join("")}</g>`);
    out.push(L(opening, { tone: "lo" }));

    return out.join("");
  },
};
