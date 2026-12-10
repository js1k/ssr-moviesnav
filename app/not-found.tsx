import Link from "next/link";
export default function NotFound() {
  return <div className="empty error-page"><span className="domain">404</span><h1>未找到这个页面</h1><p>可以回到导航目录，继续浏览已收录的站点。</p><Link className="primary" href="/#directory">返回站点导航</Link></div>;
}
