// The site's own mark, used as the "avatar" of articles by the editor.
export default function EditorMark({ size = 20 }) {
  return (
    <>
      <img
        src="/images/tfk-mark-light.svg"
        alt=""
        width={size}
        height={size}
        style={{ width: size, height: size }}
        className="mark-light shrink-0"
      />
      <img
        src="/images/tfk-mark-dark.svg"
        alt=""
        width={size}
        height={size}
        style={{ width: size, height: size }}
        className="mark-dark shrink-0"
      />
    </>
  );
}
