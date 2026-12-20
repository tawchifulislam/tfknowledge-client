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
      style={style}
      className="flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent/25 to-accent/10 text-sm font-medium text-text ring-1 ring-border"
    >
      {(name || '?').trim().charAt(0).toUpperCase()}
    </span>
  );
}
