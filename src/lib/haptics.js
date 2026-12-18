// A very short buzz on Android when something is toggled. iOS ignores it.
export const tap = (ms = 8) => {
  try {
    if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(ms);
  } catch {
    // not supported: nothing to do
  }
};
