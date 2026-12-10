import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL(".", import.meta.url));

/** @type {import('next').NextConfig} */
const config = {
  turbopack: { root: projectRoot },
  outputFileTracingRoot: projectRoot,
  poweredByHeader: false,
  devIndicators: false,
  // Deliver page-specific metadata in the head for every crawler.
  htmlLimitedBots: /.*/,
};
export default config;
