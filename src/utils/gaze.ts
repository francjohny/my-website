type Listener = () => void;

// The last point on screen worth looking at: the pointer, or the caret while someone types.
export const gaze = { x: 0, y: 0, at: 0 };

const listeners = new Set<Listener>();

function lookAt(x: number, y: number) {
  gaze.x = x;
  gaze.y = y;
  gaze.at = performance.now();
  listeners.forEach((listener) => listener());
}

const onPointer = (event: PointerEvent) => lookAt(event.clientX, event.clientY);

export function subscribeGaze(listener: Listener) {
  if (listeners.size === 0) {
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
    }
  };
}

let measure: CanvasRenderingContext2D | null = null;

export function lookAtCaret(input: HTMLInputElement) {
  measure ??= document.createElement("canvas").getContext("2d");
  if (!measure) return;
  const style = getComputedStyle(input);
  measure.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const typed = input.value.slice(0, input.selectionStart ?? input.value.length);
  const rect = input.getBoundingClientRect();
  const x = rect.left + parseFloat(style.paddingLeft) + measure.measureText(typed).width - input.scrollLeft;
  lookAt(Math.min(x, rect.right), rect.top + rect.height / 2);
}
