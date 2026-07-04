import { useEffect } from "react";

interface Options {
  key: string;
  metaOrCtrl?: boolean;
  onTrigger: () => void;
}

/** Registers a global keyboard shortcut, e.g. Ctrl/Cmd+K to open search. */
export function useKeyboardShortcut({ key, metaOrCtrl = false, onTrigger }: Options) {
  useEffect(() => {
    function handler(e: KeyboardEvent) {
      const matchesKey = e.key.toLowerCase() === key.toLowerCase();
      const matchesModifier = metaOrCtrl ? e.metaKey || e.ctrlKey : true;
      if (matchesKey && matchesModifier) {
        e.preventDefault();
        onTrigger();
      }
    }
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [key, metaOrCtrl, onTrigger]);
}
