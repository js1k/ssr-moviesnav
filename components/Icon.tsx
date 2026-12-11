import type { ReactNode } from "react";

const paths: Record<string, ReactNode> = {
  grid: <><rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/></>,
  compass: <><circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5Z"/></>,
  bookmark: <path d="M6 5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16l-6-4-6 4Z"/>,
  search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
  external: <><path d="M7 17 18 6M7 6h11v11"/></>,
  telegram: <g stroke="none"><circle cx="12" cy="12" r="12" fill="currentColor"/><path fill="#fff" d="M5.5 11.6 17.7 6.9c.6-.2 1.1.2.9.9l-2 9.6c-.1.7-.6.9-1.2.5l-3.7-2.8c-.4-.3-.4-.5 0-.9l4.1-3.9c.2-.2.1-.4-.2-.2l-5.4 3.4c-.4.3-.8.3-1.2.2l-3.5-1.1c-.7-.2-.7-.7 0-1Z"/></g>,
  right: <path d="m9 5 7 7-7 7"/>, left: <path d="m15 5-7 7 7 7"/>,
  down: <path d="m6 9 6 6 6-6"/>, arrow: <><path d="M4 12h15m-6-6 6 6-6 6"/></>,
  film: <><rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 10h18M7 5l-2 5m8-5-3 5m9-5-3 5"/></>,
  tv: <><rect x="2.7" y="6" width="18.6" height="14" rx="2.7"/><path d="m8 2 4 4 4-4"/></>,
  spark: <><path d="m12 3 1.9 5.7L19 11l-5.1 2.3L12 19l-2-5.7L5 11l5-2.3Z"/><path d="m19 16 .7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7Z"/></>,
  ball: <><circle cx="12" cy="12" r="9"/><path d="m12 8 3.7 2.7-1.4 4.3H9.7l-1.4-4.3ZM12 8V3m3.7 7.7L20 9m-5.7 6 2.7 4.5M9.7 15 7 19.5m1.3-8.8L4 9"/></>,
  camera: <><rect x="2.5" y="6" width="13.5" height="13" rx="2.5"/><path d="m16 10 5.5-3v11L16 15Z"/></>,
  layers: <><path d="m12 3 9 5-9 5-9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/></>,
  sort: <><path d="M3 6h16M3 12h11M3 18h6"/></>,
  frame: <><rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M6.5 5v14m11-14v14M3 10h3m-3 4h3m12-4h3m-3 4h3"/></>,
  check: <path d="m4 12 5 5L20 6"/>, close: <path d="m6 6 12 12M18 6 6 18"/>,
  star: <path d="m12 2 2.35 7.65L22 12l-7.65 2.35L12 22l-2.35-7.65L2 12l7.65-2.35Z"/>,
  link: <><path d="m10 13 4-4m-5-1 3-3a4.2 4.2 0 0 1 6 6l-3 3m0 2-3 3a4.2 4.2 0 1 1-6-6l3-3"/></>,
  globe: <><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></>,
};
export function Icon({ name, size = 18, className = "" }: { name: string; size?: number; className?: string }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={["right", "left", "arrow"].includes(name) ? "directional " + className : className}>{paths[name]}</svg>;
}
