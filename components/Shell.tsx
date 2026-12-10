"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BrandMark, Icon } from "./Icon";
import { useLibrary } from "./Library";
import { categories } from "@/lib/catalog";

export function Brand() {
  return <Link href="/" className="brand" aria-label="FrameAtlas 幕集首页"><BrandMark/><span>Frame<span className="brand-atlas">Atlas</span></span></Link>;
}
export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [mobileSearch, setMobileSearch] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const { ids } = useLibrary();
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const isTyping = target?.closest("input, textarea, [contenteditable=true]");
      const shortcut = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k";
      if (shortcut || (e.key === "/" && !isTyping && !e.altKey && !e.metaKey && !e.ctrlKey)) {
        e.preventDefault();
        setMobileSearch(true);
        requestAnimationFrame(() => search.current?.focus());
      }
      if (e.key === "Escape") {
        if (panel.current?.contains(document.activeElement)) trigger.current?.focus();
        setOpen(false); setMobileSearch(false); search.current?.blur();
      }
    }
    function outside(e: PointerEvent) { if (!panel.current?.contains(e.target as Node)) setOpen(false); }
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", outside);
    return () => { window.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", outside); };
  }, []);
  return <header className="topbar"><div className="wrap header-row">
    <Brand/>
    <nav className="nav" aria-label="主导航">
      <Link href="/" className={path === "/" ? "nav-item current" : "nav-item"} aria-current={path === "/" ? "page" : undefined}><Icon name="compass" size={17}/>发现</Link>
      <div ref={panel} className="nav-menu" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
        <button className={"nav-item " + (path.startsWith("/category") ? "current" : "")} ref={trigger} onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="category-menu">分类<Icon name="down" size={13}/></button>
        {open && <div id="category-menu" className="drop-panel">{categories.map((c) => <Link key={c.slug} onClick={() => setOpen(false)} href={"/category/" + c.slug}><Icon name={c.icon} size={16}/>{c.name}</Link>)}</div>}
      </div>
      <Link href="/saved" className={"nav-item " + (path === "/saved" ? "current" : "")} aria-current={path === "/saved" ? "page" : undefined}><Icon name="bookmark" size={16}/>收藏夹{ids.length > 0 && <span className="nav-count">{ids.length}</span>}</Link>
    </nav>
    <form className={"header-search " + (mobileSearch ? "search-open" : "")} role="search" action="/search" onSubmit={() => setMobileSearch(false)}>
      <button aria-label="提交搜索" className="submit-search"><Icon name="search" size={16}/></button>
      <input aria-label="搜索站点" ref={search} name="q" type="search" placeholder="搜索站点、分类…" autoComplete="off" maxLength={120}/>
      <kbd className="search-key">/</kbd>
      <button type="button" className="close-search" aria-label="关闭搜索框" onClick={() => setMobileSearch(false)}><Icon name="close" size={16}/></button>
    </form>
    <button className="mobile-search" type="button" aria-label="打开搜索" onClick={() => { setMobileSearch(true); requestAnimationFrame(() => search.current?.focus()); }}><Icon name="search"/></button>
  </div></header>;
}
