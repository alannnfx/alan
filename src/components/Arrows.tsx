/** Previous / next buttons for the card rails. */
export default function Arrows({ what, onStep, start = false, end = false }: { what: string; onStep: (d: 1 | -1) => void; start?: boolean; end?: boolean }) {
  return (
    <div className="arrows">
      <button type="button" aria-label={`previous ${what}`} disabled={start} onClick={() => onStep(-1)}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3.5 5.5 8l4.5 4.5" /></svg></button>
      <button type="button" aria-label={`next ${what}`} disabled={end} onClick={() => onStep(1)}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3.5 4.5 4.5L6 12.5" /></svg></button>
    </div>
  );
}
