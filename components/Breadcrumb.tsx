import Link from "next/link";
import { Icon } from "./Icon";
export function Breadcrumb({ here, parent }: { here: string; parent?: { name: string; href: string } }) {
  return <nav aria-label="面包屑" className="crumb"><Link href="/">发现</Link><Icon name="right" size={12}/>{parent && <><Link href={parent.href}>{parent.name}</Link><Icon name="right" size={12}/></>}<span aria-current="page">{here}</span></nav>;
}
