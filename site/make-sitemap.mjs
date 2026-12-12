// 사이트의 sitemap.xml과 robots.txt를 만든다. 쓰는 법: node site/make-sitemap.mjs <_site 폴더>
//
// - 모든 것을 _site/에 모은 뒤(pages.yml의 "웹 앱, 사용법, 갤러리 넣기" 다음, build.sh도 같은 자리)에 돈다.
// - Quartz가 쓴 sitemap.xml(설계 문서 쪽)을 읽어 다시 쓴다: 앱의 첫 화면과 겹치는 항목은 빼고,
//   앱(/ · /de/ · /ko/), 사용법, 개인정보 처리방침, 갤러리 목록, 튜토리얼, Structorizer 대안 페이지(en · de뿐),
//   알고리즘별 갤러리 페이지를 더한다.
//   더한 묶음은 그 언어들(대개 en · ko · de)과 x-default(영어 주소)의 <xhtml:link rel="alternate" hreflang>을 단다.
// - 주소는 그대로 https://ariadnensd.com/sitemap.xml (Search Console에 올라 있음).
// - 알고리즘별 페이지는 _site/gallery/<id>/index.html과 gallery/ko/<id> · gallery/de/<id>가 모두 있을 때만 넣는다.
//   없으면 목록만 들어간다.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const site = "https://ariadnensd.com";
const languages = ["en", "ko", "de"];
const folderOf = { en: "", ko: "ko/", de: "de/" };

const escapeXml = (text) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
const unescapeXml = (text) =>
  text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&");

/** The groups to add: one page in every language. `address(language)` is its path on the site. */
function groups(siteDir) {
  const group = (address, inLanguages = languages) =>
    inLanguages.map((language) => ({ language, path: address(language) }));
  const added = [
    // The app: English at /, the others at /de/ and /ko/ (06-web 5.4)
    group((language) => (language === "en" ? "/" : `/${language}/`)),
    group((language) => `/manual/${folderOf[language]}`),
    group((language) => `/privacy/${folderOf[language]}`),
    group((language) => `/gallery/${folderOf[language]}`),
    group((language) => `/tutorial/${folderOf[language]}`),
    // English and German only (UX SR3)
    group(
      (language) => `/structorizer-alternative/${folderOf[language]}`,
      ["en", "de"],
    ),
  ];
  const gallery = join(siteDir, "gallery");
  if (existsSync(gallery)) {
    const ids = readdirSync(gallery, { withFileTypes: true })
      .filter(
        (entry) => entry.isDirectory() && !["ko", "de"].includes(entry.name),
      )
      .map((entry) => entry.name)
      .sort();
    for (const id of ids) {
      const found = group((language) => `/gallery/${folderOf[language]}${id}/`);
      const isWhole = found.every((page) =>
        existsSync(join(siteDir, page.path.slice(1), "index.html")),
      );
      if (isWhole) {
        added.push(found);
      }
    }
  }
  return added;
}

const entryOf = (page, alternates) =>
  [
    "  <url>",
    `    <loc>${escapeXml(site + page.path)}</loc>`,
    ...alternates.map(
      (other) =>
        `    <xhtml:link rel="alternate" hreflang="${other.language}" href="${escapeXml(site + other.path)}"/>`,
    ),
    ...(alternates.length === 0
      ? []
      : [
          `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(site + alternates[0].path)}"/>`,
        ]),
    "  </url>",
  ].join("\n");

/** The entries of Quartz's sitemap: its address and date, cleaned (Quartz can leave a stray "undefined"). */
function quartzEntries(xml) {
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((match) => ({
    loc: unescapeXml(/<loc>\s*([^<]*?)\s*<\/loc>/.exec(match[1])?.[1] ?? ""),
    lastmod: /<lastmod>\s*([^<]*?)\s*<\/lastmod>/.exec(match[1])?.[1],
  }));
}

/** The text of sitemap.xml: Quartz's entries (minus the ones the added pages cover), then the added ones. */
export function buildSitemap(quartzXml, added) {
  const covered = new Set(added.flat().map((page) => site + page.path));
  const normal = (address) => (address.endsWith("/") ? address : `${address}/`);
  const kept = quartzEntries(quartzXml).filter(
    (entry) => entry.loc !== "" && !covered.has(normal(entry.loc)),
  );
  const own = kept.map((entry) =>
    [
      "  <url>",
      `    <loc>${escapeXml(entry.loc)}</loc>`,
      ...(entry.lastmod === undefined
        ? []
        : [`    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`]),
      "  </url>",
    ].join("\n"),
  );
  const extra = added.flatMap((pages) =>
    pages.map((page) => entryOf(page, pages)),
  );
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...extra,
    ...own,
    "</urlset>",
    "",
  ].join("\n");
}

export const robotsTxt = `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`;

export function makeSitemap(siteDir) {
  const file = join(siteDir, "sitemap.xml");
  const quartz = existsSync(file) ? readFileSync(file, "utf8") : "";
  const added = groups(siteDir);
  writeFileSync(file, buildSitemap(quartz, added));
  writeFileSync(join(siteDir, "robots.txt"), robotsTxt);
  return added.flat().length;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const siteDir = process.argv[2];
  if (siteDir === undefined) {
    console.error("Usage: node site/make-sitemap.mjs <_site folder>");
    process.exit(2);
  }
  const count = makeSitemap(siteDir);
  console.log(
    `sitemap.xml: ${count} pages added, robots.txt written in ${siteDir}`,
  );
}
