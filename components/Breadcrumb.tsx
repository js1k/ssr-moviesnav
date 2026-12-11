import Link from "next/link";
import { Fragment } from "react";
import { getLanguage } from "@/lib/dictionaries";
import { localPath } from "@/lib/i18n";
import { absolute, JsonLd } from "@/lib/seo";
import { Icon } from "./Icon";

type Crumb = { name: string; href: string; title: string };
export async function Breadcrumb({ here, parent, path }: { here: string; parent?: Crumb; path?: string }) {
  const { locale, t } = await getLanguage();
  const ancestors: Crumb[] = [{ name: t.discover, href: "/", title: t.homeTitle }];
  if (parent) ancestors.push(parent);
  return <>
    <nav aria-label={t.breadcrumb} className="crumb">
      {ancestors.map(({ name, href, title }) => <Fragment key={href}>
        <Link href={localPath(locale, href)} title={title}>{name}</Link><Icon name="right" size={12}/>
      </Fragment>)}
      <bdi aria-current="page">{here}</bdi>
    </nav>
    {path && <JsonLd data={{
      "@context": "https://schema.org", "@type": "BreadcrumbList", "@id": absolute(localPath(locale, path)) + "#breadcrumb",
      itemListElement: [...ancestors, { name: here, href: path }].map(({ name, href }, index) => ({
        "@type": "ListItem", position: index + 1, name, item: absolute(localPath(locale, href)),
      })),
    }}/>}
  </>;
}
