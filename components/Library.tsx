"use client";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Icon } from "./Icon";
import { useLanguage } from "./Language";

type Library = { ids: string[]; ready: boolean; toggle: (id: string) => void };
const Context = createContext<Library>({ ids: [], ready: false, toggle: () => {} });
const key = "frameatlas.saved.v1";
function decode(value: string | null, valid: Set<string>) {
  try {
    const ids: unknown = JSON.parse(value || "[]");
    return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string" && valid.has(id)) : [];
  } catch { return []; }
}
export function LibraryProvider({ children, validIds }: { children: React.ReactNode; validIds: string[] }) {
  const valid = useMemo(() => new Set(validIds), [validIds]);
  const [ids, setIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try { setIds(decode(localStorage.getItem(key), valid)); } catch { /* Storage may be unavailable. */ }
    setReady(true);
    const sync = (e: StorageEvent) => {
      if (e.key === key || e.key === null) setIds(decode(e.newValue, valid));
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [valid]);
  function toggle(id: string) {
    let current = ids;
    try { current = decode(localStorage.getItem(key), valid); } catch { /* Use this tab's list. */ }
    const next = current.includes(id) ? current.filter((i) => i !== id) : [...current, id];
    setIds(next);
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* Keep this tab's changes. */ }
  }
  return <Context.Provider value={{ ids, ready, toggle }}>{children}</Context.Provider>;
}
export const useLibrary = () => useContext(Context);
export function SaveButton({ id, name, label = false }: { id: string; name: string; label?: boolean }) {
  const { t } = useLanguage();
  const { ids, toggle, ready } = useLibrary();
  const saved = ids.includes(id);
  const text = saved ? t.unsave : t.save;
  return <button type="button" disabled={!ready} className={`save ${saved ? "is-saved" : ""} ${label ? "save-labeled" : ""}`} aria-label={text + " " + name} title={text} aria-pressed={saved} onClick={() => toggle(id)}>
    <Icon name="bookmark" size={17}/>{label && (saved ? t.isSaved : t.save)}
  </button>;
}
