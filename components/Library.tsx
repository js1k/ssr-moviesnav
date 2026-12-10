"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { Icon } from "./Icon";

type Library = { ids: string[]; ready: boolean; toggle: (id: string) => void };
const Context = createContext<Library>({ ids: [], ready: false, toggle: () => {} });
const key = "frameatlas.saved.v1";
function decode(value: string | null) {
  try {
    const ids: unknown = JSON.parse(value || "[]");
    return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string") : [];
  } catch { return []; }
}
export function LibraryProvider({ children }: { children: React.ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try { setIds(decode(localStorage.getItem(key))); } catch { /* Storage may be unavailable. */ }
    setReady(true);
    const sync = (e: StorageEvent) => {
      if (e.key === key || e.key === null) setIds(decode(e.newValue));
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  function toggle(id: string) {
    let current = ids;
    try { current = decode(localStorage.getItem(key)); } catch { /* Use this tab's list. */ }
    const next = current.includes(id) ? current.filter((i) => i !== id) : [...current, id];
    setIds(next);
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* Keep this tab's changes. */ }
  }
  return <Context.Provider value={{ ids, ready, toggle }}>{children}</Context.Provider>;
}
export const useLibrary = () => useContext(Context);
export function SaveButton({ id, name, label = false }: { id: string; name: string; label?: boolean }) {
  const { ids, toggle, ready } = useLibrary();
  const saved = ids.includes(id);
  const text = saved ? "取消收藏" : "收藏站点";
  return <button type="button" disabled={!ready} className={`save ${saved ? "is-saved" : ""} ${label ? "save-labeled" : ""}`} aria-label={text + " " + name} title={text} aria-pressed={saved} onClick={() => toggle(id)}>
    <Icon name="bookmark" size={17}/>{label && (saved ? "已收藏" : "收藏站点")}
  </button>;
}
