// Shared helpers for the email illustrations. Every figure is a static
// isometric drawing made with the Anatomy kit (./kit, MIT) in a 400 × 300
// viewBox. Colours are not set here: the app maps the kit's classes to the
// email palette (src/email/iso-style.ts).
import * as k from "./kit/iso-kit.mjs";
import * as G from "./kit/lathe.mjs";

export { k, G };
export const W = 400;
export const H = 300;

/**
 * A scene: a projection fitted to `points` plus drawing helpers bound to it.
 * `points` are the extreme world points of the drawing (boxCorners, tips).
 */
export function scene(points, { pad = 30, azimuth = 45, elevation = 30, headroom = 0 } = {}) {
  const P = k.fitProjection(points, W, H, { pad, azimuth, elevation, headroom });
  const at = (p) => k.iso(p, P);
  const S = (paths, style) => k.solidSvg(paths, style);
  const L = (d, style) => k.lineSvg(d, style);
  /** Dots at world points. */
  const D = (pts, style) => k.dotsSvg(pts.map(at), style);
  const depth = (p) => k.depthOf([p[0], p[1], p[2] ?? 0], P);
  const byDepth = (pts) => [...pts].sort((a, b) => depth(a) - depth(b));

  const halo = (plan, z, h = 1) => `<path class="iso-halo" d="${k.haloOf(plan, z, h, P)}"/>`;
  const slab = (plan, z, h, style = {}, steps = 4, bevel = 0) => S(k.slabOf(plan, z, h, P, steps, bevel), style);
  const cyl = (x, y, r, z, h, style = {}, steps = 32, bevel = 0) => S(k.cylinder(x, y, r, z, h, P, steps, bevel), style);
  const prism = (ring, z, h, style = {}, opts = {}) => S(k.extrude(ring, z, h, P, opts), style);

  /** Screw heads on a top face: a ring and a dot each. */
  const screws = (pts, z, r = 1.6) =>
    L(pts.map(([x, y]) => k.ring(x, y, r, z, P, 14)).join(""), { tone: "lo" }) + D(pts.map(([x, y]) => [x, y, z]), { size: 0.5 });

  /** Rubber feet under a plan's corners, standing from z0 up to the plan's underside z1. */
  const feet = (plan, inset, r, z0, z1) =>
    byDepth(k.corners(plan, inset))
      .map(([x, y]) => cyl(x, y, r, z0, 1.2, { tone: "lo" }, 20) + cyl(x, y, r * 0.8, z0 + 1.2, z1 - z0 - 1.2, { tone: "mid" }, 20))
      .join("");

  /** A label plate on a top face: a thin slab, an inset groove, three rule lines and two screws. */
  const labelPlate = (plan, z, { lines = [0.8, 0.55, 0.65], tone = "lo" } = {}) => {
    const out = [slab(plan, z, 0.7, { tone: "lo", crease: "none" }, 3)];
    const top = z + 0.7;
    out.push(L(k.planOutline(k.insetPlan(plan, 1.2), top, P, 3), { tone: "faint" }));
    const n = lines.length;
    const x0 = plan.x + 4.5;
    lines.forEach((share, i) => {
      const y = plan.y + 2.5 + ((plan.d - 5) * (i + 0.5)) / n;
      out.push(L(k.lineOnTop([x0, y], [x0 + (plan.w - 9) * share, y], top, P), { tone, free: true }));
    });
    out.push(D([[plan.x + 2.4, plan.y + plan.d / 2, top], [plan.x + plan.w - 2.4, plan.y + plan.d / 2, top]], { size: 0.45 }));
    return out.join("");
  };

  /** A ruler strip with ticks hanging from its edge, along x. */
  const ruler = (plan, z, step = 4, every = 5) => {
    const t = k.topTicks(plan.x + 3, plan.x + plan.w - 3, step, every, plan.y + 0.6, z + 0.6, [plan.d * 0.3, plan.d * 0.55], P);
    return slab(plan, z, 0.6, { tone: "lo", crease: "none" }, 3) + L(t.minor, { tone: "lo" }) + L(t.major, { tone: "mid" });
  };

  /**
   * A flat plane in the world: origin `o` and unit directions `u`, `v`.
   * `p(a, b)` is a world point, `path` a polyline in plane coordinates.
   */
  const plane = (o, u, v) => {
    const p = (a, b) => [o[0] + u[0] * a + v[0] * b, o[1] + u[1] * a + v[1] * b, o[2] + u[2] * a + v[2] * b];
    const path = (pts, closed = false) => k.pathOf(pts.map(([a, b]) => at(p(a, b))), closed);
    const rect = (a0, b0, a1, b1) => path([[a0, b0], [a1, b0], [a1, b1], [a0, b1]], true);
    const circle = (a, b, r, steps = 24) =>
      path(Array.from({ length: steps }, (_, i) => [a + r * Math.cos((i / steps) * Math.PI * 2), b + r * Math.sin((i / steps) * Math.PI * 2)]), true);
    return { o, u, v, p, path, rect, circle };
  };
  const top = (z) => plane([0, 0, z], [1, 0, 0], [0, 1, 0]);
  /** The +x face at x, with a running along y and b up z. */
  const faceX = (x) => plane([x, 0, 0], [0, 1, 0], [0, 0, 1]);
  /** The +y face at y, with a running along x and b up z. */
  const faceY = (y) => plane([0, y, 0], [1, 0, 0], [0, 0, 1]);

  /**
   * A photograph printed on a plane, inside the rect [a0, b0]–[a1, b1]:
   * the image edge, two hills that run edge to edge, and a sun.
   * `up` is +1 when b grows toward the top of the picture.
   */
  const photo = (pl, a0, b0, a1, b1, { up = 1, sun = true, tone = "mid", lit = false } = {}) => {
    const w = a1 - a0;
    const h = b1 - b0;
    const y = (f) => (up > 0 ? b0 + h * f : b1 - h * f);
    const hills = [
      [a0, y(0.3)],
      [a0 + w * 0.32, y(0.62)],
      [a0 + w * 0.5, y(0.42)],
      [a0 + w * 0.7, y(0.68)],
      [a1, y(0.34)],
    ];
    const out = [`<path class="iso-tint" d="${pl.rect(a0, b0, a1, b1)}" style="opacity:${lit ? 1 : 0}"/>`];
    out.push(L(pl.rect(a0, b0, a1, b1), { tone: "lo" }));
    out.push(L(pl.path(hills), { tone }));
    if (sun) out.push(L(pl.circle(a0 + w * 0.76, y(0.8), Math.min(w, h) * 0.07, 16), { tone: lit ? "lit" : tone }));
    return out.join("");
  };

  return { P, at, S, L, D, depth, byDepth, halo, slab, cyl, prism, screws, feet, labelPlate, ruler, plane, top, faceX, faceY, photo };
}

/** Wrap a figure's body as the generated art: a <g> of kit markup. */
export const art = (parts) => (Array.isArray(parts) ? parts.join("") : parts);
