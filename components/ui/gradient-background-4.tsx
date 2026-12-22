// Local gradient for the introductory sky.
export function Component() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0"
      style={{background: [
        "radial-gradient(ellipse 70% 48% at 10% 57%, #77fff1, transparent 78%)",
        "radial-gradient(ellipse 55% 40% at 92% 50%, #ffbce5, transparent 83%)",
        "radial-gradient(ellipse 55% 65% at 53% 60%, #fafaff 8%, #d4ecff 48%, transparent 85%)",
        "linear-gradient(130deg, #6aafff, #c4b7ff 52%, #8273ed)"
      ].join(",")}}
    />
  )
}
