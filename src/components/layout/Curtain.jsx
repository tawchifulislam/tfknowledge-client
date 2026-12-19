// The opening curtain. It is hidden by CSS unless the head script marks this
// visit with data-curtain="play" (home page, first time in this browser tab,
// and never for people who ask for reduced motion).
// To switch it off for good, remove <Curtain /> from app/layout.js.
export default function Curtain() {
  return (
    <div className="curtain" aria-hidden="true">
      <div className="curtain-panel curtain-left" />
      <div className="curtain-panel curtain-right" />
      <div className="curtain-brand">
        <img src="/images/tfk-mark-dark.svg" alt="" width={88} height={88} />
        <span>Thirsty for Knowledge</span>
      </div>
    </div>
  );
}
