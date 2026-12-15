import assert from "node:assert/strict";
import test from "node:test";
import { parseHomepage, sameSite } from "./metadata.mjs";

const read = (html) => parseHomepage(Buffer.from(html), "text/html", "https://cinema.example/watch/");
test("only the source page’s named description supplies the listing copy", () => {
  assert.equal(read('<meta property="description" content="wrong"><meta property="og:description" content="social"><p>body</p>').description, "");
  assert.equal(read('<meta name="twitter:description" content="social"><meta name="Description" content=" Films &amp;  TV ">').description, " Films &  TV ");
  assert.equal(read('<template><meta name="description" content="placeholder"></template>').description, "");
});
test("unrelated redirects cannot supply a site's metadata", () => {
  assert.equal(sameSite("https://www.example.com", "https://watch.example.com/"), true);
  assert.equal(sameSite("https://example.com", "https://example.com.other.org/"), false);
});
test("source images respect the document base, precedence and URL schemes", () => {
  const { images } = read('<base href="/covers/"><meta name="twitter:image" content="b.jpg"><meta property="og:image" content="a.jpg"><meta property="og:image" content="javascript:alert(1)">');
  assert.deepEqual(images.map(i => i.url), ["https://cinema.example/covers/a.jpg", "https://cinema.example/covers/b.jpg"]);
  assert.throws(() => read("<title>Just a moment...</title>"));
});
