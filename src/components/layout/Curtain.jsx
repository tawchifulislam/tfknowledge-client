'use client';

// The opening. CSS hides it unless the head script marks this visit with
// data-curtain="play" (home page, first time in this tab, never with reduced
// motion). Tapping skips it. To remove it, delete <Curtain /> in app/layout.js.
export default function Curtain() {
  const skip = () => delete document.documentElement.dataset.curtain;

  return (
    <div className="intro" aria-hidden="true" data-no-translate onClick={skip}>
      <div className="intro-brand">
        <img src="/images/tfk-mark-dark.svg" alt="" width={104} height={104} />
        <span>Thirsty for Knowledge</span>
        <div className="intro-line" />
      </div>
    </div>
  );
}
