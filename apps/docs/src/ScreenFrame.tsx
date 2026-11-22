import { IconButton } from "@a31labs/rax/icon-button";
import { Maximize2, Minimize2 } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";

/**
 * A bordered frame around a demo screen, with a bar above it that shows the screen full screen.
 * The whole page goes full screen and the frame covers it, so popovers and dialogs (portaled to body) stay visible.
 * Where the browser refuses full screen, the frame still covers the window.
 */
export function ScreenFrame({ bar, children }: { bar?: ReactNode; children: ReactNode }) {
  const [full, setFull] = useState(false);
  useEffect(() => {
    const on = () => { if (!document.fullscreenElement) setFull(false); }; // Escape or the browser's own exit
    document.addEventListener("fullscreenchange", on);
    return () => document.removeEventListener("fullscreenchange", on);
  }, []);
  const toggle = () => {
    if (full) {
      setFull(false);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    } else {
      setFull(true);
      document.documentElement.requestFullscreen?.().catch(() => {});
    }
  };
  const button = (
    <IconButton variant="ghost" label={full ? "Exit full screen" : "Show full screen"} className="docs-frame-bar__full"
      icon={full ? <Minimize2 aria-hidden /> : <Maximize2 aria-hidden />} onClick={toggle} />
  );
  return (
    <>
      <div className="docs-frame-bar">{bar}{!full && button}</div>
      <div className="docs-frame" data-full={full || undefined}>
        {full && <div className="docs-frame__exit">{button}</div>}
        {children}
      </div>
    </>
  );
}
