// Presses inside the toast stack must not dismiss a modal: cancel Base UI's outside-press close for them.
export function isToastPress(d: { reason: string; event: Event; cancel: () => void }) {
  if (d.reason === "outside-press" && d.event.target instanceof Element && d.event.target.closest(".rax-toast-stack")) { d.cancel(); return true; }
  return false;
}
