import { useEffect, useRef } from 'react';

const openPopups: object[] = [];

/** Closes a popup with the Esc key. When popups are stacked, only the one on top closes. */
export function useEscapeKey(open: boolean, onClose: () => void) {
  const latestClose = useRef(onClose);
  latestClose.current = onClose;

  useEffect(() => {
    if (!open) return;
    const popup = {};
    openPopups.push(popup);
    const onKeyDown = (event: KeyboardEvent) => {
      // A menu or dialog that already used this key press marks it as handled.
      if (event.key !== 'Escape' || event.defaultPrevented || openPopups[openPopups.length - 1] !== popup) return;
      event.preventDefault();
      latestClose.current();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      openPopups.splice(openPopups.indexOf(popup), 1);
    };
  }, [open]);
}
