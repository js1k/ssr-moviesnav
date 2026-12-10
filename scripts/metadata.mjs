import { loadBuffer } from "cheerio";

const normalize = (value) => value?.replace(/\s+/g, " ").trim() || "";

export function parseHomepage(bytes, contentType = "") {
  const charset = contentType.match(/charset\s*=\s*["']?([^;\s"']+)/i)?.[1];
  const $ = loadBuffer(Buffer.from(bytes), { encoding: { transportLayerEncodingLabel: charset } });
  // Some SSR sites stream page metadata after the head. Ignore SVG image titles.
  const title = normalize($("head title").first().text() || $("title").filter((_, el) => !$(el).parents("svg").length).first().text());
  let description = "";
  let descriptionSource = "";
  for (const key of ["description", "og:description", "twitter:description"]) {
    const element = $("meta").toArray().find(({ attribs }) =>
      [attribs.name, attribs.property].some((name) => name?.toLowerCase() === key)
      && normalize(attribs.content)
    );
    if (element) {
      description = normalize(element.attribs.content);
      descriptionSource = key;
      break;
    }
  }
  if (!title || !description) throw new Error("首页缺少标题或描述");
  if (/just a moment|verifying your browser|^access denied|^attention required|checking your browser|^403 forbidden/i.test(title)) {
    throw new Error("返回了访问验证页面");
  }
  return { title, description, descriptionSource };
}
