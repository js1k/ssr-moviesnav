"use client";
import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import { useLibrary } from "./Library";
import { assetUrl } from "@/lib/assets";
import { interpolate, isLocale, languages, locales, localPath } from "@/lib/i18n";
import { useLanguage } from "./Language";
import { categories, categoryTitle } from "@/lib/categories";

export function Brand() {
  const { locale, t } = useLanguage();
  const home = t.brand + " · " + t.home;
  return (
    <Link href={localPath(locale)} className="brand" dir="ltr" aria-label={home} title={home}>
      <img className="brand-mark" src={assetUrl("/icon.svg")} alt={interpolate(t.logoAlt, { name: t.brand })} title={home} aria-hidden="true" width={32} height={32}/>
      <span>Flick<span className="brand-atlas">Atlas</span></span>
    </Link>
  );
}
export function Header({ telegramGroupUrl }: { telegramGroupUrl: string }) {
  const segment = useSelectedLayoutSegment();
  const { locale, t } = useLanguage();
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
    <nav className="nav" aria-label={t.mainNav}>
      <Link href={localPath(locale)} title={t.homeTitle} className={segment === null ? "nav-item current" : "nav-item"} aria-current={segment === null ? "page" : undefined}><Icon name="compass" size={17}/><span className="nav-label">{t.discover}</span></Link>
      <div ref={panel} className="nav-menu" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
        <button className={"nav-item " + (segment === "category" || segment === "collection" ? "current" : "")} ref={trigger} onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="category-menu">{t.categoriesLabel}<Icon name="down" size={13}/></button>
        {open && <div id="category-menu" className="drop-panel">{categories.map((c) => <Link key={c.slug} onClick={() => setOpen(false)} href={localPath(locale, "/category/" + c.slug)} title={categoryTitle(t, c.slug)}><Icon name={c.icon} size={16}/>{t.names[c.slug]}</Link>)}</div>}
      </div>
      <Link href={localPath(locale, "/saved")} title={t.savedTitle} className={"nav-item " + (segment === "saved" ? "current" : "")} aria-current={segment === "saved" ? "page" : undefined}><Icon name="bookmark" size={16}/><span className="nav-label">{t.saved}</span>{ids.length > 0 && <span className="nav-count">{ids.length.toLocaleString(locale)}</span>}</Link>
      <a className="nav-telegram" href={telegramGroupUrl} target="_blank" rel="noopener noreferrer" aria-label={t.telegramGroup} title={t.telegramGroup}>
        <Icon name="telegram" size={22}/>
      </a>
    </nav>
    <form className={"header-search " + (mobileSearch ? "search-open" : "")} role="search" action={localPath(locale, "/search")} onSubmit={() => setMobileSearch(false)}>
      <button aria-label={t.search} className="submit-search"><Icon name="search" size={16}/></button>
      <input aria-label={t.searchTitle} ref={search} name="q" type="search" placeholder={t.searchHint} autoComplete="off" maxLength={120}/>
      <kbd className="search-key">/</kbd>
      <button type="button" className="close-search" aria-label={t.closeSearch} onClick={() => setMobileSearch(false)}><Icon name="close" size={16}/></button>
    </form>
    <button className="mobile-search" type="button" aria-label={t.searchTitle} onClick={() => { setMobileSearch(true); requestAnimationFrame(() => search.current?.focus()); }}><Icon name="search"/></button>
    <label className="language-picker" title={t.language}>
      <Icon name="globe" size={17}/><span className="language-name">{languages[locale].label}</span>
      <span className="language-code">{locale.toUpperCase()}</span><Icon name="down" size={12}/>
      <select value={locale} aria-label={t.language} onChange={(e) => {
        const next = e.target.value;
        if (!isLocale(next)) return;
        const url = new URL(window.location.href);
        const prefix = localPath(locale);
        const path = prefix === "/" ? url.pathname : url.pathname.slice(prefix.length) || "/";
        url.pathname = localPath(next, path);
        window.location.assign(url.href);
      }}>{locales.map((l) => <option key={l} value={l} lang={languages[l].tag} dir="auto">{languages[l].label}</option>)}</select>
    </label>
  </div></header>;
}
