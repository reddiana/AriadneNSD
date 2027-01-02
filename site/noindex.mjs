// 검색 색인에서 뺄 곳: 작업 기록. 사이트에서는 그대로 읽히고 링크도 그대로다(→ til/search-console-and-canonical.md).
// patch-quartz.mjs(Quartz의 Head에 robots 메타)와 make-sitemap.mjs(sitemap에서 빼기, 빌드 결과 검사)가
// 이 목록 하나를 본다. robots.txt로는 막지 않는다: 크롤링을 막으면 Google이 noindex를 읽지 못한다.
export const NOINDEX_SECTIONS = ["atelier", "bureau", "chronicles", "tags"];

/** Whether the page at this Quartz slug or site path stays out of search: its first folder is listed. */
export function isNoindex(path) {
  return NOINDEX_SECTIONS.includes(path.replace(/^\//, "").split("/")[0]);
}
