const slugify = (s) => String(s).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "")
  .replace(/&/g, " ").replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

import { HtmlBasePlugin } from "@11ty/eleventy";
export default function (eleventyConfig) {
  eleventyConfig.addPlugin(HtmlBasePlugin);
  eleventyConfig.addGlobalData("year", new Date().getFullYear());
  eleventyConfig.addPassthroughCopy({ "src/images": "images" });
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/static": "/" });

  const cats = JSON.parse(await_read("src/_data/catList.json"));
  const tags = JSON.parse(await_read("src/_data/tagList.json"));
  const authors = JSON.parse(await_read("src/_data/authorList.json"));
  const catSlug = Object.fromEntries(cats.map((c) => [c.name, c.slug]));
  const tagSlug = Object.fromEntries(tags.map((t) => [t.name, t.slug]));
  const authorSlug = Object.fromEntries(authors.map((a) => [a.name, a.slug]));

  eleventyConfig.addFilter("catUrl", (n) => `/category/${catSlug[n] || slugify(n)}/`);
  eleventyConfig.addFilter("tagUrl", (n) => `/tag/${tagSlug[n] || slugify(n)}/`);
  eleventyConfig.addFilter("authorUrl", (n) => `/author/${authorSlug[n] || slugify(n)}/`);
  eleventyConfig.addFilter("slug2", slugify);
  eleventyConfig.addFilter("date", (d, style) => {
    const dt = d instanceof Date ? d : new Date(d);
    if (style === "iso") return dt.toISOString();
    if (style === "rfc") return dt.toUTCString();
    if (style === "ymd") return dt.toISOString().slice(0, 10);
    return dt.toLocaleDateString("en-CA", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
  });
  eleventyConfig.addFilter("inCategory", (posts, names) => {
    const want = [].concat(names);
    return posts.filter((p) => (p.data.categories || []).some((c) => want.includes(c)));
  });
  eleventyConfig.addFilter("exclude", (posts, urls) => posts.filter((p) => !urls.includes(p.url)));
  eleventyConfig.addFilter("urls", (posts) => posts.map((p) => p.url));
  eleventyConfig.addFilter("head", (arr, n) => (n < 0 ? arr.slice(n) : arr.slice(0, n)));
  eleventyConfig.addFilter("related", (posts, url, cats) => {
    cats = cats || [];
    return posts.filter((p) => p.url !== url && (p.data.categories || []).some((c) => cats.includes(c))).slice(0, 3);
  });
  eleventyConfig.addFilter("absolute", (u, base) => (u && u.startsWith("/") ? base + u : u));
  eleventyConfig.addFilter("concat", (a, b) => [].concat(a || [], b || []));
  eleventyConfig.addFilter("json", (v) => JSON.stringify(v));
  eleventyConfig.addFilter("striptags", (s) => String(s || "").replace(/<[^>]+>/g, ""));

  eleventyConfig.addFilter("readMins", (p) => Math.max(2, Math.round(String(p.rawInput || "").split(/\s+/).length / 230)));
  // Homepage: pick stories for each block without repeating any story.
  eleventyConfig.addFilter("homePicks", (posts, topics) => {
    const used = new Set();
    const skip = ["IWD SPECIAL MESSAGES", "Special Messages"];
    const take = (n, cats) => {
      const out = [];
      for (const p of posts) {
        if (out.length === n) break;
        const c = p.data.categories || [];
        if (used.has(p.url) || !p.data.image) continue;
        if (cats && !c.some((x) => cats.includes(x))) continue;
        if (!cats && c.some((x) => skip.includes(x))) continue;
        used.add(p.url); out.push(p);
      }
      return out;
    };
    const count = (names) => posts.filter((p) => (p.data.categories || []).some((c) => names.includes(c))).length;
    return {
      hero: take(5), ticker: take(5), trending: take(4), latest: take(6),
      popular: take(5, ["Interviews", "Exclusive Interview"]),
      bwom: take(4, ["Business Woman Of The Month"]),
      colA: take(3, ["Indigenous Businesses", "Indigenous Entrepreneurs"]),
      colB: take(3, ["Technology", "Innovation", "Digital Transformation"]),
      colC: take(3, ["Small Business", "Finance for Small Businesses", "Marketing"]),
      interviews: take(4, ["Email Interview"]),
      women: take(4, ["Women Entrepreneurship", "Indigenous Women Entrepreneurs", "Women Entrepreneurs"]),
      culture: take(3, ["Arts & Culture", "Tourism", "cultural heritage and sustainability", "Community"]),
      editors: take(4, ["Leadership", "Economy", "Entrepreneurship", "Startup"]),
      more: take(4),
      topics: topics.map((t) => ({ name: t, count: count(t === "Interviews" ? ["Interviews", "Email Interview", "Exclusive Interview"] : [t]) })),
    };
  });
  eleventyConfig.addFilter("mainCat", (p) => {
    const c = (p.data.categories || []).filter((x) => x !== "Latest News" && x !== "Indigenous");
    return c[0] || (p.data.categories || [])[0] || "News";
  });

  eleventyConfig.addCollection("posts", (api) =>
    api.getFilteredByGlob("src/posts/*.md").filter((p) => !p.data.draft).sort((a, b) => b.date - a.date));

  const pageGroups = (api, key, slugOf, list) => {
    const posts = api.getFilteredByGlob("src/posts/*.md").filter((p) => !p.data.draft).sort((a, b) => b.date - a.date);
    const out = [];
    const known = new Set(list.map((i) => i.name));
    const extra = [];
    for (const p of posts) for (const n of [].concat(p.data[key] || [])) if (!known.has(n)) { known.add(n); extra.push({ name: n, slug: slugify(n) }); }
    for (const item of [...list, ...extra]) {
      const mine = posts.filter((p) => [].concat(p.data[key] || []).includes(item.name));
      if (!mine.length) continue;
      const size = 12, pages = Math.ceil(mine.length / size);
      for (let i = 0; i < pages; i++) {
        out.push({ name: item.name, slug: slugOf(item), description: item.description || "", posts: mine.slice(i * size, (i + 1) * size),
          pageNumber: i, pages, total: mine.length });
      }
    }
    return out;
  };
  eleventyConfig.addCollection("categoryPages", (api) => pageGroups(api, "categories", (c) => c.slug, cats));
  eleventyConfig.addCollection("tagPages", (api) => pageGroups(api, "tags", (t) => t.slug, tags));
  eleventyConfig.addCollection("authorPages", (api) => pageGroups(api, "author", (a) => a.slug, authors));

  return {
    pathPrefix: process.env.PATH_PREFIX || "/",
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    markdownTemplateEngine: false,
    htmlTemplateEngine: "njk",
  };
}
import { readFileSync } from "node:fs";
function await_read(p) { return readFileSync(p, "utf8"); }
