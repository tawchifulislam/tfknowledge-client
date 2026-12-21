export default function Avatar({ name, image, size = 36 }) {
  const style = { width: size, height: size };

  if (image) {
    return (
      <img
        src={image}
        alt=""
        referrerPolicy="no-referrer"
        loading="lazy"
        style={style}
        className="shrink-0 rounded-full object-cover ring-1 ring-border"
      />
    );
  }

  return (
    <span
      style={{ ...style, fontSize: Math.max(10, Math.round(size * 0.42)) }}
      className="flex shrink-0 items-center justify-center rounded-full bg-accent-soft font-medium text-accent"
    >
      {(name || '?').trim().charAt(0).toUpperCase()}
    </span>
  );
}
