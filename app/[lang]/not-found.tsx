import Link from "next/link";
import { getLanguage } from "@/lib/dictionaries";
import { localPath } from "@/lib/i18n";
import { siteName } from "@/lib/seo";

export async function generateMetadata() {
  const { t } = await getLanguage(true);
  return { title: t.notFound + " | " + siteName };
}
export default async function NotFound() {
  const { locale, t } = await getLanguage(true);
  return <div className="empty error-page"><span className="domain">404</span><h1>{t.notFound}</h1>
    <Link className="primary" href={localPath(locale, "/#directory")} title={t.browseAll}>{t.browseAll}</Link></div>;
}
