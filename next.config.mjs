import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL(".", import.meta.url));

/** @type {import('next').NextConfig} */
const config = {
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
