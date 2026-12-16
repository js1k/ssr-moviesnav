import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Header, Brand } from "@/components/Shell";
import { Icon } from "@/components/Icon";
import { LibraryProvider } from "@/components/Library";
import { LanguageProvider } from "@/components/Language";
import entries from "@/data/sites.json";
import { assetUrl } from "@/lib/assets";
import { getLanguage } from "@/lib/dictionaries";
import { interpolate, languages, localPath } from "@/lib/i18n";
import { origin, siteName } from "@/lib/seo";
import "../globals.css";

const telegramGroupUrl = "https://t.me/+DdNXdaaLzW84MDA1";

export const metadata: Metadata = {
  metadataBase: new URL(origin), applicationName: siteName, title: siteName,
  icons: { icon: { url: assetUrl("/icon.svg"), type: "image/svg+xml", sizes: "any" } },
};
export const viewport: Viewport = { themeColor: "#0e1011", colorScheme: "dark" };
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const language = await getLanguage(true);
  const { locale, t } = language;
  return <html lang={languages[locale].tag} dir={locale === "ar" ? "rtl" : "ltr"}><body>
    <a href="#main" className="skip" title={t.skip}>{t.skip}</a>
    <LanguageProvider value={language}>
      <LibraryProvider validIds={entries.map((site) => site.slug)}>
        <Header telegramGroupUrl={telegramGroupUrl}/><main id="main" className="wrap main">{children}</main>
      </LibraryProvider>
      <footer className="footer"><div className="wrap footer-row"><Brand/><span>{t.tagline}</span>
        <nav aria-label={t.footerNav}><Link href={localPath(locale, "/#directory")} title={t.browseAll}>{t.all}</Link>
          <Link href={localPath(locale, "/saved")} title={t.savedTitle}>{t.saved}</Link>
          <a href="/sitemap.xml" title={t.sitemap + " (XML)"}>{t.sitemap}</a>
          <a href={telegramGroupUrl} target="_blank" rel="noopener noreferrer" title={interpolate(t.newWindow, { name: "Telegram" })}>{t.telegramContact} <Icon name="external" size={12}/></a>
        </nav>
      </div></footer>
      <a className="telegram-float" href={telegramGroupUrl} target="_blank" rel="noopener noreferrer" aria-label={t.telegramGroup} title={t.telegramGroup}>
        <Icon name="telegram" size={48}/>
      </a>
    </LanguageProvider>
  </body></html>;
}
