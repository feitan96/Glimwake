/** Lets the page receive Esc in fullscreen. Only Chromium browsers have it. */
interface KeyboardLock {
  lock?: (keys: string[]) => Promise<void>;
}

export const canFullscreen = (): boolean => document.fullscreenEnabled;
export const isFullscreen = (): boolean => !!document.fullscreenElement;

/** Enters or leaves fullscreen. Resolves false if the browser refuses. */
export async function toggleFullscreen(): Promise<boolean> {
  try {
    if (isFullscreen()) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
  } catch {
    return false;
  }
  // Esc opens and closes menus, so a tap must not leave fullscreen. Holding it still does.
  if (isFullscreen()) await (navigator as Navigator & { keyboard?: KeyboardLock }).keyboard?.lock?.(['Escape']).catch(() => {});
  return true;
}
