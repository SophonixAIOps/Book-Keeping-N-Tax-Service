/** Fixed atmospheric wash behind the whole marketing site.
 *
 *  Two slow-drifting radial fields and a paper-grain layer. Everything is
 *  `pointer-events: none`, `aria-hidden`, and painted once — no scroll
 *  listeners, no canvas, no per-frame work. Reduced-motion readers get the
 *  same colour with the drift switched off in `globals.css`. */
export function Ambient() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <div className="ambient-field ambient-field--sage" />
      <div className="ambient-field ambient-field--sand" />
      <div className="ambient-field ambient-field--mist" />
      <div className="grain-layer" />
    </div>
  );
}
