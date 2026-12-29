'use client';

// The opening. CSS hides it unless the head script marks this visit with
// data-curtain="play" (home page, first time in this tab, never with reduced
// motion). Tapping skips it. To remove it, delete <Curtain /> in app/layout.js.
export default function Curtain() {
  const skip = () => delete document.documentElement.dataset.curtain;

  return (
    <div className="intro" aria-hidden="true" data-no-translate onClick={skip}>
      <div className="intro-iris" />
      <div className="intro-stage">
        <div className="intro-drop" />
        <div className="intro-ripple" />
        <div className="intro-ripple" />
        <div className="intro-ripple" />
        <div className="intro-brand">
          <img src="/images/tfk-mark-dark.svg" alt="" width={128} height={128} />
          <span>Thirsty for Knowledge</span>
        </div>
        <span className="intro-skip">Tap to skip</span>
      </div>
    </div>
  );
}
