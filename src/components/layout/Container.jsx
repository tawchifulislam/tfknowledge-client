export default function Container({ children, className = '' }) {
  // a page that asks for its own width must not also get the default one
  const width = /(^|\s)max-w-/.test(className) ? '' : 'max-w-6xl';
  return (
    <div className={`mx-auto w-full ${width} px-4 sm:px-6 lg:px-8 ${className}`}>
      {children}
    </div>
  );
}
