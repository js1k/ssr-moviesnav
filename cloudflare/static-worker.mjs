const publicPath = "/selffree/ssr-moviesnav/";
const cors = { "Access-Control-Allow-Origin": "*" };

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.hostname !== "r2static.cc" || !url.pathname.startsWith(publicPath)) {
      return new Response(null, { status: 404 });
    }
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204, headers: { ...cors, "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS" },
      });
    }
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response(null, { status: 405, headers: { ...cors, Allow: "GET, HEAD, OPTIONS" } });
    }

    let path;
    try {
      path = decodeURIComponent(url.pathname.slice(publicPath.length));
    } catch {
      return new Response(null, { status: 400, headers: cors });
    }
    if (path.split("/").some(part => !part || part === "." || part === "..")) {
      return new Response(null, { status: 404, headers: cors });
    }
    // Each deployment has its own immutable object keys. Next also appends ?dpl= to some URLs.
    url.search = "";
    const cacheKey = new Request(url, { headers: request.headers });
    const cached = await caches.default.match(cacheKey);
    if (cached) return request.method === "HEAD" ? new Response(null, cached) : cached;

    const key = "ssr-moviesnav/" + path;
    const object = request.method === "HEAD" ? await env.ASSETS.head(key) : await env.ASSETS.get(key);
    if (!object) return new Response(null, { status: 404, headers: cors });
    const headers = new Headers(cors);
    object.writeHttpMetadata(headers);
    headers.set("ETag", object.httpEtag);
    if (request.headers.get("If-None-Match") === object.httpEtag) {
      return new Response(null, { status: 304, headers });
    }
    headers.set("Content-Length", String(object.size));
    const response = new Response(object.body ?? null, { headers });
    if (request.method === "GET") ctx.waitUntil(caches.default.put(new Request(url), response.clone()));
    return response;
  },
};
