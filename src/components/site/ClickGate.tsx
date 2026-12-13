import { useEffect, useState } from "react";
export function ClickGate() {
  const [open, setOpen] = useState(true);
  useEffect(() => {
    if (
      location.hash ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setOpen(false);
      return;
    }
    const close = () => setOpen(false);
    const timer = setTimeout(close, 1550);
    window.addEventListener("keydown", close);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", close);
    };
  }, []);
  return open ? (
    <button
      onClick={() => setOpen(false)}
      className="boot fixed inset-0 z-50 grid w-full place-content-center bg-background text-left text-xs text-accent"
    >
      <span className="mb-4 text-xl text-foreground">kiparis.fun / boot</span>
      <span>[ OK ] init shell</span>
      <span>[ OK ] mount portfolio</span>
      <span className="meter my-5 h-1 w-64 bg-accent" />
      <span className="text-muted-foreground">skip ↵ / пропустить</span>
    </button>
  ) : null;
}
