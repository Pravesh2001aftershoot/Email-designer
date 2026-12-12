// Session booked: a self-inking date stamper standing on the appointment
// card it has just stamped. The fresh date impression is the lit part.
import { scene, k, G } from "../lib.mjs";

const CARD = { x: -58, y: -36, w: 114, d: 74, r: 2.4 };
const UNDER = { x: -64, y: -44, w: 114, d: 74, r: 2.4 };
const CARD_Z = 0.8;
const CARD_TOP = CARD_Z + 0.7;
const C = [-26, -12];
const FW = 30;
const FD = 22;
const PLATE_T = 2.4;
const CAP_Z = 34;
const MARK = { x: 8, y: 6, w: 34, d: 17, r: 2.2 };

export default {
  id: "session-booked",
  label: "Date stamper",
  alt: "A date stamper on an appointment card stamped with the session date",
  build() {
    const s = scene([...k.boxCorners(UNDER, 0, 1), ...k.boxCorners(CARD, 0, CARD_TOP), [C[0], C[1], 58], [C[0] + 24, C[1], 30]], { pad: 32 });
    const { P, S, L, D, slab, cyl, halo, faceY, faceX, top } = s;
    const out = [];
    const tp = top(CARD_TOP);

    // ── a second card underneath, and the appointment card ──
    out.push(halo(UNDER, 0, 1));
    out.push(slab(UNDER, 0, 0.8, { tone: "lo", crease: "none" }, 3));
    out.push(halo(k.insetPlan(CARD, 3), CARD_Z, 0.3));
    out.push(S(k.slabOf(CARD, CARD_Z, 0.7, P, 3), { tone: "mid", crease: "none" }));
    // a printed border, the studio header and form rows
    out.push(L(k.planOutline(k.insetPlan(CARD, 3.5), CARD_TOP, P, 3), { tone: "faint" }));
    out.push(L(tp.path([[MARK.x - 4, CARD.y + 9], [MARK.x + 22, CARD.y + 9]]), { tone: "mid", free: true }));
    out.push(L(tp.path([[MARK.x - 4, CARD.y + 13], [MARK.x + 12, CARD.y + 13]]), { tone: "lo", free: true }));
    // dotted write-in lines run to the border groove
    for (const y of [64, 69]) {
      out.push(L(tp.path([[CARD.x + 3.5, CARD.y + y], [CARD.x + CARD.w - 3.5, CARD.y + y]]), { tone: "faint" }));
    }
    // a tick box, ticked in pencil
    out.push(L(tp.rect(MARK.x + MARK.w - 7, CARD.y + 7, MARK.x + MARK.w - 2, CARD.y + 12), { tone: "lo" }));
    out.push(L(tp.path([[MARK.x + MARK.w - 6.2, CARD.y + 9.6], [MARK.x + MARK.w - 4.8, CARD.y + 11], [MARK.x + MARK.w - 2.6, CARD.y + 8]]), { tone: "mid", free: true }));

    // ── the fresh impression: the lit part ──
    const mark = `<path class="iso-tint" d="${k.onTop(k.ringOf(MARK, 4), CARD_TOP + 0.05, P, true)}" style="opacity:.55"/>`;
    out.push(mark);
    out.push(`<path class="iso-line" data-tone="lit" data-heavy="" d="${k.planOutline(MARK, CARD_TOP + 0.05, P, 4)}"/>`);
    out.push(L(k.planOutline(k.insetPlan(MARK, 1.6), CARD_TOP + 0.05, P, 4), { tone: "lit" }));
    out.push(k.faceTextSvg(k.topMatrix([MARK.x + MARK.w / 2, MARK.y + 10.8], CARD_TOP + 0.05, P, "x"), "12 DEC", { size: 6.4, tone: "lit", anchor: "middle" }));
    out.push(L(tp.path([[MARK.x + 5, MARK.y + 13.6], [MARK.x + MARK.w - 5, MARK.y + 13.6]]), { tone: "lit", free: true }));

    // ── the stamper ──
    const fx0 = C[0] - FW / 2;
    const fy0 = C[1] - FD / 2;
    out.push(halo({ x: fx0, y: fy0, w: FW, d: FD, r: 2 }, CARD_TOP, 1));
    // base skirt (the die housing) sitting on the card
    out.push(S(k.slabOf({ x: fx0 + 1, y: fy0 + 1, w: FW - 2, d: FD - 2, r: 1.6 }, CARD_TOP, 6, P, 3, 0.4), { tone: "mid" }));
    // back side plate
    out.push(slab({ x: fx0, y: fy0, w: FW, d: PLATE_T, r: 0.8 }, CARD_TOP + 6, CAP_Z - CARD_TOP - 6, { tone: "mid" }, 2, 0.3));
    // centre column and its spring, seen through the open ends
    out.push(cyl(C[0], C[1], 2.4, CARD_TOP + 6, CAP_Z - CARD_TOP - 6, { tone: "lo", crease: "none" }, 16));
    for (let z = CARD_TOP + 10; z < CAP_Z - 2; z += 2.6) out.push(L(k.sideArc(C[0], C[1], 4, z, P, 18), { tone: "mid" }));
    // ink pad drawer along the +x end, with a pull tab
    out.push(slab({ x: fx0 + FW - 4, y: fy0 + 3, w: 6, d: FD - 6, r: 0.8 }, CARD_TOP + 6.4, 3.2, { tone: "mid" }, 2, 0.3));
    out.push(slab({ x: fx0 + FW + 2, y: C[1] - 3, w: 2.4, d: 6, r: 0.8 }, CARD_TOP + 6.8, 2.4, { tone: "mid" }, 2));
    // date band wheels on an axle along y, poking out of the +x end
    const AX = G.frameOf([fx0 + FW - 2, fy0 + PLATE_T, 24], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
    out.push(S(G.disc(0, FD - PLATE_T * 2, 1.2, AX, P), { tone: "lo" }));
    const wheels = 5;
    const ww = (FD - PLATE_T * 2 - 1.6) / wheels;
    for (let i = 0; i < wheels; i++) {
      const s0 = 0.8 + i * ww + 0.25;
      const s1 = s0 + ww - 0.5;
      out.push(S(G.disc(s0, s1, 6.4, AX, P), { tone: "mid", inner: k.fadedSvg(G.ribsOf(AX, s0, s1, 6.4, 36, P, { fade: [0.05, 0.45], phase: i * 0.3 }), { tone: "lo" }) }));
      out.push(L(G.circleOf(AX, s1, 4.4, P), { tone: "faint" }));
    }
    // front side plate, with a closed index window
    const front = fy0 + FD;
    out.push(slab({ x: fx0, y: front - PLATE_T, w: FW, d: PLATE_T, r: 0.8 }, CARD_TOP + 6, CAP_Z - CARD_TOP - 6, { tone: "mid" }, 2, 0.3));
    const fy = faceY(front);
    out.push(`<path class="iso-shade" data-shade="0" d="${fy.rect(fx0 + 6, 18, fx0 + FW - 6, 26)}"/>`);
    out.push(L(fy.rect(fx0 + 6, 18, fx0 + FW - 6, 26), { tone: "lo" }));
    out.push(L(fy.path([[fx0 + 9, 22], [fx0 + FW - 9, 22]]), { tone: "mid", free: true }));
    out.push(D([[fx0 + 3, front, 12], [fx0 + FW - 3, front, 12], [fx0 + 3, front, CAP_Z - 3], [fx0 + FW - 3, front, CAP_Z - 3]], { size: 0.5 }));
    // cap
    const CAP = { x: fx0 - 1, y: fy0 - 1, w: FW + 2, d: FD + 2, r: 3 };
    out.push(S(k.slabOf(CAP, CAP_Z, 4, P, 4, 0.6), { tone: "mid", inner: L(k.sideSeam(CAP, CAP_Z + 1.4, P, 4), { tone: "faint" }) }));
    out.push(L(k.planOutline(k.insetPlan(CAP, 2.4), CAP_Z + 4, P, 4), { tone: "faint" }));
    // turned handle: neck, collar, domed knob with a knurled band
    const HF = G.frameOf([C[0], C[1], CAP_Z + 4], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
    out.push(S(G.disc(0, 1.4, 6.4, HF, P), { tone: "mid" }));
    out.push(S(G.disc(1.4, 5, 3.8, HF, P), { tone: "mid" }));
    out.push(
      S(G.solidOf([[5, 7.2], [7.4, 9.4, 1], [10, 10, 1], [13, 9.4, 1], [15.6, 7.4, 1], [17.2, 4.4, 1], [18, 0.6, 1]], HF, P), {
        tone: "mid",
        inner: k.fadedSvg(G.ribsOf(HF, 8.2, 11.8, 9.9, 44, P, { fade: [0.05, 0.4] }), { tone: "lo" }),
      }),
    );
    out.push(L(G.arcOf(HF, 8.2, 9.75, P), { tone: "faint" }));
    out.push(L(G.arcOf(HF, 11.8, 9.75, P), { tone: "faint" }));

    // ── fountain pen lying on the card, nearest the viewer ──
    const PF = G.frameOf([-48, 26, CARD_TOP + 2.2], [1, 0.12, 0], [0, 0, 1], [-0.12, 1, 0]);
    out.push(halo({ x: -48, y: 24, w: 46, d: 5, r: 2.4 }, CARD_TOP, 0.4));
    out.push(S(G.solidOf([[0, 1.2, 1], [1.4, 2.1, 1], [3, 2.2], [20, 2.2]], PF, P), { tone: "mid" }));
    out.push(S(G.disc(20, 22.2, 2.5, PF, P), { tone: "mid" }));
    out.push(S(G.solidOf([[22.2, 2.2], [32, 2], [36, 1.4, 1], [40, 0.6, 1], [42, 0.2, 1]], PF, P), { tone: "mid" }));
    // pocket clip
    out.push(L(G.arcOf(PF, 4, 2.2, P), { tone: "faint" }));
    out.push(L(G.arcOf(PF, 36, 1.45, P, { slope: -0.15 }), { tone: "faint" }));

    return out.join("");
  },
};
