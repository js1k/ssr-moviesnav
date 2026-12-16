"use client";
import Link from "next/link";
import { useState } from "react";
import type { Site } from "@/lib/catalog";
import { domain } from "@/lib/categories";
import { interpolate, localPath } from "@/lib/i18n";
import { useLanguage } from "./Language";
import { Icon } from "./Icon";

export function Spotlight({ items }: { items: Site[] }) {
  const { locale, t } = useLanguage();
  const [index, setIndex] = useState(0);
  const site = items[index];
  if (!site) return null;
  const go = (step: number) => setIndex((current) => (current + step + items.length) % items.length);
  const href = localPath(locale, "/site/" + site.slug);
  const details = t.details + " · " + site.name;
  const visit = interpolate(t.newWindow, { name: site.name });
  const siteDomain = domain(site.url);
  return <section className="rank-spot" aria-label={t.rank} aria-roledescription={t.carousel}>
    <div className="rank-copy" aria-live="polite">
      <div className="rank-caption"><Icon name="film" size={15}/>{t.rank}
        <span dir="ltr">#{site.rank?.toLocaleString(locale, { minimumIntegerDigits: 2 })}</span></div>
      <h2><img src={site.logo} width={38} height={38} alt={interpolate(t.logoAlt, { name: site.name })} title={siteDomain} aria-hidden="true"/><bdi>{site.name}</bdi></h2>
      {site.description && <p lang={site.untranslated ? "" : undefined} dir={site.untranslated ? "auto" : undefined}>{site.description}</p>}
      <div className="rank-actions"><a className="primary" href={site.url} target="_blank" rel="noopener noreferrer" title={visit}>{t.visit}<Icon name="external" size={15}/></a>
        <Link className="more" href={href} title={details}>{t.details}<Icon name="right" size={13}/></Link></div>
    </div>
    <div className="rank-preview">
      <Link href={href} className="rank-screen" aria-label={details} title={details}>
        <img src={site.preview} alt={t.preview + " · " + site.name} title={details} width={600} height={500} fetchPriority={index === 0 ? "high" : "auto"}/>
      </Link>
      <div className="rank-captionbar"><span dir="ltr">{siteDomain}</span><div className="slide-nav">
        <button onClick={() => go(-1)} aria-label={t.previous}><Icon name="left" size={14}/></button>
        <button onClick={() => go(1)} aria-label={t.next}><Icon name="right" size={14}/></button>
      </div></div>
    </div>
  </section>;
}
