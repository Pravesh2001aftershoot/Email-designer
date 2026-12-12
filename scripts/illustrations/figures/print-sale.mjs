// Print & album sale: a wooden print browser bin full of matted prints, a
// framed print leaning against its side, and a sale tag hanging on the front.
// The sale tag is the lit part.
import { scene, k, G } from "../lib.mjs";

const BIN = { x: -44, y: -30, w: 88, d: 60, r: 0.6 };
const LEG_H = 9;
const FLOOR_Z = LEG_H;
const WALL = 2.6;
const SIDE_TOP = 40;
const FRONT_TOP = 27;
const TILT = (13 * Math.PI) / 180;

export default {
  id: "print-sale",
  label: "Print browser bin",
  alt: "A wooden browser bin of matted prints with a framed print leaning against it and a sale tag",
  build() {
    const s = scene([...k.boxCorners(BIN, 0, 70), [62, -30, 0], [62, 14, 40], [-44, 30, 0]], { pad: 30 });
    const { P, S, L, D, slab, halo, faceX, faceY, plane, photo } = s;
    const out = [];
    const xr = BIN.x + BIN.w;
    const yf = BIN.y + BIN.d;

    out.push(halo(k.insetPlan(BIN, -4), 0, 2));
    // ── legs (back to front) ──
    const legs = s.byDepth(k.corners(BIN, 0)).map(([x, y]) => [x < 0 ? BIN.x : xr - 5, y < 0 ? BIN.y : yf - 5]);
    for (const [x, y] of legs) out.push(slab({ x, y, w: 5, d: 5, r: 0.4 }, 0, LEG_H, { tone: "mid" }, 2));
    // floor of the bin
    out.push(S(k.slabOf(BIN, FLOOR_Z, WALL, P, 2), { tone: "mid" }));

    // walls: back (-y) and left (-x) first
    const plank = (plan, z0, z1, tone = "mid", seamsAt = []) =>
      S(k.slabOf(plan, z0, z1 - z0, P, 2, 0.4), {
        tone,
        inner: L(seamsAt.map((z) => k.sideSeam(plan, z, P, 2)).join(""), { tone: "faint" }),
      });
    out.push(plank({ x: BIN.x, y: BIN.y, w: BIN.w, d: WALL, r: 0.3 }, FLOOR_Z, SIDE_TOP));
    out.push(plank({ x: BIN.x, y: BIN.y, w: WALL, d: BIN.d, r: 0.3 }, FLOOR_Z, SIDE_TOP));

    // ── matted prints, standing on edge and leaning back, back to front ──
    const v = [0, -Math.sin(TILT), Math.cos(TILT)];
    const a = [0, Math.cos(TILT), Math.sin(TILT)];
    const prints = [
      { y: -18, w: 70, h: 48 },
      { y: -11, w: 76, h: 44 },
      { y: -4, w: 64, h: 50 },
      { y: 3, w: 74, h: 42 },
      { y: 10, w: 70, h: 46, front: true },
    ];
    for (const p of prints) {
      const o = [0, p.y, FLOOR_Z + WALL];
      const F = G.frameOf(o, a, [1, 0, 0], v);
      const rect = [[-p.w / 2, 0], [p.w / 2, 0], [p.w / 2, p.h], [-p.w / 2, p.h]];
      const T = 1.2;
      const face = plane([o[0] + a[0] * T, o[1] + a[1] * T, o[2] + a[2] * T], [1, 0, 0], v);
      let inner = "";
      if (p.front) {
        // mat window with its bevel and the photograph in it
        inner += L(face.rect(-p.w / 2 + 7, 7, p.w / 2 - 7, p.h - 6), { tone: "lo" });
        inner += L(face.rect(-p.w / 2 + 8.2, 8.2, p.w / 2 - 8.2, p.h - 7.2), { tone: "faint" });
        inner += photo(face, -p.w / 2 + 8.2, 8.2, p.w / 2 - 8.2, p.h - 7.2, { tone: "mid" });
        // signature line on the mat under the window
        inner += L(face.path([[p.w / 2 - 22, 4], [p.w / 2 - 10, 4]]), { tone: "lo", free: true });
      } else {
        // only the top strip shows: its window's top edge runs edge to edge across the hidden part
        inner += L(face.path([[-p.w / 2 + 7, p.h - 6], [p.w / 2 - 7, p.h - 6]]), { tone: "faint" });
      }
      out.push(S(G.prismOf(F, rect, 0, T, P), { tone: "hi", crease: "lo", inner }));
    }

    // right (+x) wall with a hand hold, then the front wall
    const rw = { x: xr - WALL, y: BIN.y, w: WALL, d: BIN.d, r: 0.3 };
    out.push(plank(rw, FLOOR_Z, SIDE_TOP, "mid", [FLOOR_Z + 10.4, FLOOR_Z + 20.8]));
    const fx = faceX(xr);
    const hold = [];
    for (let i = 0; i <= 10; i++) hold.push([8 + 3 * Math.cos(-Math.PI / 2 + (i / 10) * Math.PI), 34 + 3 * Math.sin(-Math.PI / 2 + (i / 10) * Math.PI)]);
    for (let i = 0; i <= 10; i++) hold.push([-8 + 3 * Math.cos(Math.PI / 2 + (i / 10) * Math.PI), 34 + 3 * Math.sin(Math.PI / 2 + (i / 10) * Math.PI)]);
    out.push(`<path class="iso-shade" data-shade="0" d="${fx.path(hold, true)}"/>` + L(fx.path(hold, true), { tone: "mid" }));
    out.push(D([[xr, BIN.y + 4, FLOOR_Z + 5], [xr, yf - 4, FLOOR_Z + 5], [xr, BIN.y + 4, FLOOR_Z + 26], [xr, yf - 4, FLOOR_Z + 26]], { size: 0.5 }));

    const fw = { x: BIN.x, y: yf - WALL, w: BIN.w, d: WALL, r: 0.3 };
    out.push(plank(fw, FLOOR_Z, FRONT_TOP, "mid", [FLOOR_Z + 9]));
    out.push(D([[BIN.x + 4, yf, FLOOR_Z + 4.5], [xr - 4, yf, FLOOR_Z + 4.5], [BIN.x + 4, yf, FLOOR_Z + 13.5], [xr - 4, yf, FLOOR_Z + 13.5]], { size: 0.5 }));
    // the side walls' front edges rise above the front wall: corner posts
    for (const x of [BIN.x, xr - WALL]) out.push(slab({ x, y: yf - WALL, w: WALL, d: WALL, r: 0.3 }, FRONT_TOP, SIDE_TOP - FRONT_TOP, { tone: "mid" }, 2));

    // ── sale tag hanging from a nail on the front wall: the lit part ──
    const tagX = -14;
    const nail = [tagX, yf, FRONT_TOP - 3];
    const fy = faceY(yf + 0.6);
    const tag = [[-7, -1], [-4, 3], [4, 3], [7, -1], [7, -16], [-7, -16]];
    const tagF = G.frameOf([tagX, yf, FRONT_TOP - 7], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
    const tagFace = plane([tagX, yf + 0.6, FRONT_TOP - 7], [1, 0, 0], [0, 0, 1]);
    out.push(
      S(G.prismOf(tagF, tag, 0, 0.6, P), {
        tone: "hi",
        lit: true,
        crease: "none",
        inner:
          L(tagFace.circle(0, 0.6, 1, 12), { tone: "lit" }) +
          L(tagFace.path([[-5, -12.6], [5, -12.6]]), { tone: "lit", free: true }) +
          k.faceTextSvg(k.sideMatrix([tagX, yf + 0.6, FRONT_TOP - 13.2], FRONT_TOP - 13.2, P, "left"), "30%", { size: 4.6, tone: "lit", anchor: "middle" }),
      }),
    );
    // string from the tag's hole up over the nail
    out.push(L(fy.path([[tagX - 1, FRONT_TOP - 6.2], [tagX, FRONT_TOP - 3], [tagX + 1, FRONT_TOP - 6.2]]), { tone: "lit" }));
    out.push(D([nail], { size: 0.9, tone: "hi" }));

    // ── framed print leaning on the right wall ──
    const ft = (14 * Math.PI) / 180;
    const fh = 34;
    const fa = [Math.cos(ft), 0, Math.sin(ft)];
    const fv = [-Math.sin(ft), 0, Math.cos(ft)];
    const T2 = 3;
    const ox = xr + fh * Math.sin(ft) + 0.2;
    const fo = [ox, 0, 0];
    const FF = G.frameOf(fo, fa, [0, 1, 0], fv);
    const span = [-27, 11];
    const fr = [[span[0], 0], [span[1], 0], [span[1], fh], [span[0], fh]];
    const front = plane([ox + fa[0] * T2, 0, fa[2] * T2], [0, 1, 0], fv);
    // the frame face as seen: moulding, mat and photograph; u runs along +y, so the picture is drawn mirrored left-right
    const fin =
      L(front.rect(span[0] + 3.4, 3.4, span[1] - 3.4, fh - 3.4), { tone: "lo" }) +
      L(front.path([[span[0], 0], [span[0] + 3.4, 3.4]]) + front.path([[span[1], 0], [span[1] - 3.4, 3.4]]) + front.path([[span[0], fh], [span[0] + 3.4, fh - 3.4]]) + front.path([[span[1], fh], [span[1] - 3.4, fh - 3.4]]), { tone: "faint" }) +
      L(front.rect(span[0] + 8, 8, span[1] - 8, fh - 8), { tone: "faint" }) +
      photo(front, span[0] + 8, 8, span[1] - 8, fh - 8, { tone: "mid" });
    out.push(halo({ x: xr + 2, y: span[0], w: 10, d: span[1] - span[0], r: 2 }, 0, 1));
    out.push(S(G.prismOf(FF, fr, 0, T2, P), { tone: "mid", inner: fin }));
    // the hanging wire's two screw eyes on top of the frame
    out.push(D([[ox + fv[0] * fh + fa[0] * 1.5, span[0] + 6, fv[2] * fh + fa[2] * 1.5], [ox + fv[0] * fh + fa[0] * 1.5, span[1] - 6, fv[2] * fh + fa[2] * 1.5]], { size: 0.6, tone: "mid" }));

    return out.join("");
  },
};
