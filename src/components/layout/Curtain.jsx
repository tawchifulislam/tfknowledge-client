'use client';

// The opening. It is hidden by CSS unless the head script marks this visit with
// data-curtain="play" (home page, first time in this tab, and never for people
// who ask for reduced motion). Tapping skips it.
// To switch it off for good, remove <Curtain /> from app/layout.js.
export default function Curtain() {
  const skip = () => delete document.documentElement.dataset.curtain;

  return (
    <div className="intro" aria-hidden="true" data-no-translate onClick={skip}>
      <div className="intro-iris" />
      <div className="intro-content">
        <div className="intro-years">
          <span>1857</span>
          <span>1952</span>
          <span>1971</span>
        </div>
        <div className="intro-line" />
        <div className="intro-brand">
          <img src="/images/tfk-mark-dark.svg" alt="" width={88} height={88} />
          <span>Thirsty for Knowledge</span>
        </div>
      </div>
    </div>
  );
}
