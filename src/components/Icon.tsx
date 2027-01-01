/** Thin line icons (24 grid, 1.5 stroke) for the cover grid and the checklist. Drawn for this site. */
import type { ReactElement } from "react";
const P: Record<string, ReactElement> = {
  models: <><path d="M12 2.8 20 7.4v9.2L12 21.2 4 16.6V7.4Z" /><path d="M4 7.4 12 12l8-4.6M12 12v9.2" /></>,
  inference: <><rect x="6" y="6" width="12" height="12" rx="2" /><rect x="9.5" y="9.5" width="5" height="5" rx="1" /><path d="M9 2.5V6M15 2.5V6M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5" /></>,
  robotics: <><rect x="4.5" y="8" width="15" height="11" rx="3" /><path d="M12 8V5" /><circle cx="12" cy="3.7" r="1.2" /><circle cx="9.3" cy="13.3" r="1.1" /><circle cx="14.7" cy="13.3" r="1.1" /><path d="M2.5 12.5v3M21.5 12.5v3" /></>,
  design: <><path d="M12 20.5 5.5 13.5 8.5 5h7l3 8.5Z" /><path d="M12 20.5V12.4" /><circle cx="12" cy="10.6" r="1.6" /></>,
  voice: <path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 10.5v3" />,
  video: <><rect x="3" y="6" width="13" height="12" rx="2.5" /><path d="m16 10.5 5-3v9l-5-3" /></>,
  creative: <><rect x="3.5" y="4.5" width="17" height="15" rx="2.5" /><circle cx="9" cy="10" r="1.7" /><path d="m4 17.5 5-4.5 4 3.5 3-2.5 4.5 3.5" /></>,
  identity: <><path d="M12 3 19.5 6v5.5c0 4.6-3.2 8-7.5 9.5-4.3-1.5-7.5-4.9-7.5-9.5V6Z" /><path d="m9 12 2.2 2.2L15.5 10" /></>,
  game: <><rect x="2.5" y="7" width="19" height="11" rx="5.5" /><path d="M8 10.5v4M6 12.5h4M15.2 11.3h.01M17.8 13.7h.01" /></>,
  hands: <><path d="M9.5 3.5h5M10.5 3.5v5.2L5 18.3a1.5 1.5 0 0 0 1.3 2.2h11.4a1.5 1.5 0 0 0 1.3-2.2L13.5 8.7V3.5" /><path d="M7.5 14h9" /></>,
  plain: <path d="M5 6.5h14M5 11.5h14M5 16.5h9" />,
  posted: <path d="M20.5 3.5 10 14M20.5 3.5 14 20.5l-4-6.5-6.5-4Z" />,
  reply: <path d="M20 11.5a7.5 7.5 0 0 1-10.9 6.7L4 19.5l1.3-4.6A7.5 7.5 0 1 1 20 11.5Z" />,
};
export default function Icon({ name }: { name: string }) {
  return <svg className="ico" viewBox="0 0 24 24" aria-hidden="true">{P[name]}</svg>;
}
export const Chevron = () => (
  <svg className="chev" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 3.5 4.5 4.5L6 12.5" /></svg>
);
