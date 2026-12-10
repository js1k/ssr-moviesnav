import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL(".", import.meta.url));
const cdn = process.env.R2_PUBLIC_BASE_URL?.replace(/\/+$/, "");
const deployment = process.env.VERCEL_URL;
const assetPrefix = cdn && deployment ? `${cdn}/ssr-moviesnav/${deployment}` : "";

/** @type {import('next').NextConfig} */
const config = {
  assetPrefix,
  env: { NEXT_PUBLIC_ASSET_PREFIX: assetPrefix },
  crossOrigin: assetPrefix ? "anonymous" : undefined,
  turbopack: { root: projectRoot },
  outputFileTracingRoot: projectRoot,
  poweredByHeader: false,
  devIndicators: false,
  async redirects() {
    return [
      { source: "/zh", destination: "/", permanent: true },
      { source: "/zh/:path+", destination: "/:path+", permanent: true },
    ];
  },
  async rewrites() {
    return ["/", "/search", "/saved", "/category/:slug", "/site/:slug", "/collection/fmhy"].map((source) => ({
      source, destination: source === "/" ? "/zh" : "/zh" + source,
    }));
  },
  // Deliver page-specific metadata in the head for every crawler.
  htmlLimitedBots: /.*/,
};
export default config;
