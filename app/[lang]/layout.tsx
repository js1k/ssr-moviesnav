import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Header, Brand } from "@/components/Shell";
import { Icon } from "@/components/Icon";
import { LibraryProvider } from "@/components/Library";
import { LanguageProvider } from "@/components/Language";
import entries from "@/data/sites.json";
import { assetUrl } from "@/lib/assets";
import { getLanguage } from "@/lib/dictionaries";
import { languages, localPath } from "@/lib/i18n";
import { origin, siteName } from "@/lib/seo";
import "../globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(origin), applicationName: siteName, title: siteName,
  icons: { icon: { url: assetUrl("/icon.svg"), type: "image/svg+xml", sizes: "any" } },
};
export const viewport: Viewport = { themeColor: "#0e1011", colorScheme: "dark" };
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const language = await getLanguage(true);
  const { locale, t } = language;
  return <html lang={languages[locale].tag} dir={locale === "ar" ? "rtl" : "ltr"}><body>
    <a href="#main" className="skip">{t.skip}</a>
    <LanguageProvider value={language}>
      <LibraryProvider validIds={entries.map((site) => site.slug)}>
        <Header/><main id="main" className="wrap main">{children}</main>
      </LibraryProvider>
      <footer className="footer"><div className="wrap footer-row"><Brand/><span>{t.tagline}</span>
        <nav aria-label={t.footerNav}><Link href={localPath(locale, "/#directory")}>{t.all}</Link>
          <Link href={localPath(locale, "/saved")}>{t.saved}</Link><a href="/sitemap.xml">{t.sitemap}</a>
          <a href="https://t.me/+DdNXdaaLzW84MDA1" target="_blank" rel="noopener noreferrer">{t.telegramContact} <Icon name="external" size={12}/></a>
        </nav>
      </div></footer>
    </LanguageProvider>
  </body></html>;
}
