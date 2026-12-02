// 프로젝트 상세의 공통 틀(시안 B2). 터미널 인앱 상세와 /projects/ 페이지가 같은 마크업을 쓴다.
// 위: 풀폭 히어로(영상 또는 포스터) 위에 이름과 한 줄 설명.
// 아래: 왼쪽 좁은 칸에 역할, 기간, 스택, 링크를 정리하고 오른쪽에 본문.
// innerHTML 과 set:html 양쪽에서 쓰므로 스타일은 이 파일이 내보내는 <style> 한 덩어리에 둔다.

export interface Fact { k: string; v?: string; href?: string; links?: { label: string; url: string }[] }
export interface HeroMedia { poster: string; clip?: string; pos?: string }

const esc = (s: unknown): string =>
  String(s ?? '').replace(/[&<>"']/g, (c) => (({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' } as Record<string, string>)[c]));

export const DETAIL_CSS = `<style>
.pd-hero{position:relative;aspect-ratio:21/9;max-height:62vh;width:100%;overflow:hidden;background:#0e0d14}
.pd-hero>img,.pd-hero>video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.pd-cap{position:absolute;left:0;right:0;bottom:0;padding:120px clamp(20px,5vw,56px) clamp(20px,3vw,32px);background:linear-gradient(rgba(14,13,20,0),rgba(14,13,20,.9))}
.pd-plain{padding:clamp(40px,7vw,88px) clamp(20px,5vw,56px) 8px}
.pd-name{font-family:'Pretendard Variable',Pretendard,sans-serif;font-size:clamp(32px,4.6vw,56px);font-weight:700;line-height:1.1;letter-spacing:-.035em;color:#e0def4;word-break:keep-all}
.pd-sub{margin-top:10px;font-family:'Pretendard Variable',Pretendard,sans-serif;font-size:17px;line-height:1.5;color:#cdc9de;word-break:keep-all}
.pd-cols{display:grid;grid-template-columns:200px minmax(0,1fr);gap:clamp(28px,5vw,64px);padding:clamp(32px,5vw,56px) clamp(20px,5vw,56px) 80px}
.pd-facts{margin:0;display:grid;gap:18px;align-content:start;align-self:start;position:sticky;top:var(--pd-sticky,24px)}
.pd-facts dt{font-size:11px;letter-spacing:.06em;color:#6e6a86}
.pd-facts dd{margin:4px 0 0;font-family:'Pretendard Variable',Pretendard,sans-serif;font-size:14px;line-height:1.6;color:#cdc9de;word-break:keep-all}
.pd-facts a{color:#9ccfd8;text-decoration:underline;text-underline-offset:3px;text-decoration-color:#403d52}
.pd-facts a:hover{text-decoration-color:#9ccfd8}
.pd-body{min-width:0;max-width:680px}
@media (max-width:760px){
  .pd-hero{aspect-ratio:4/3;max-height:none}
  .pd-cols{grid-template-columns:1fr;gap:32px}
  .pd-facts{position:static;grid-template-columns:1fr 1fr;gap:16px 20px}
}
</style>`;

export function detailHero(name: string, sub: string, media?: HeroMedia, quiet = false): string {
  const cap = `<h1 class="pd-name">${esc(name)}</h1><p class="pd-sub">${esc(sub)}</p>`;
  if (!media) return `<header class="pd-plain">${cap}</header>`;
  const pos = media.pos ? ` style="object-position:${esc(media.pos)}"` : '';
  const m = media.clip && !quiet
    ? `<video src="${esc(media.clip)}" poster="${esc(media.poster)}" autoplay muted loop playsinline preload="auto"${pos}></video>`
    : `<img src="${esc(media.poster)}" alt=""${pos}>`;
  return `<header class="pd-hero">${m}<div class="pd-cap">${cap}</div></header>`;
}

export function detailCols(facts: Fact[], bodyHtml: string): string {
  const a = (label: string, url: string) => `<a href="${esc(url)}"${/^https?:/.test(url) ? ' target="_blank" rel="noopener"' : ''}>${esc(label)}</a>`;
  const dl = facts.filter((f) => f.v || (f.links && f.links.length)).map((f) => {
    const dd = f.links ? f.links.map((l) => a(l.label, l.url)).join('<br>') : f.href ? a(f.v || '', f.href) : esc(f.v);
    return `<div><dt>${esc(f.k)}</dt><dd>${dd}</dd></div>`;
  }).join('');
  return `<div class="pd-cols"><dl class="pd-facts">${dl}</dl><div class="pd-body">${bodyHtml}</div></div>`;
}
