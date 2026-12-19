// A template is created fresh on every page change, so the page fades in.
export default function Template({ children }) {
  return <div className="page-enter">{children}</div>;
}
