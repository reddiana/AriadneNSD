// Closing a popup by a press outside it (10-screen-layout O1). In Obsidian a tab can stand in a
// window of its own, while the code still runs in the first window: the global `document` is then
// another window's and hears nothing of the popup's. So a popup asks its own element.

import type { RefObject } from 'react';
import { useEffect, useRef } from 'react';

/** Calls `onPress` when the pointer goes down outside `root`, in the window `root` is in. */
export function usePressOutside(
  root: RefObject<HTMLElement | null>,
  isOpen: boolean,
  onPress: () => void,
): void {
  const onPressRef = useRef(onPress);
  onPressRef.current = onPress;
  useEffect(() => {
    const doc = root.current?.ownerDocument;
    if (!isOpen || !doc) return;
    function onPointerDown(event: PointerEvent): void {
      if (root.current?.contains(event.target as Node | null) === false) onPressRef.current();
    }
    doc.addEventListener('pointerdown', onPointerDown);
    return () => {
      doc.removeEventListener('pointerdown', onPointerDown);
    };
  }, [root, isOpen]);
}
