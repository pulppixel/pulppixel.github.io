// 아주 작은 마크다운 → HTML 렌더러. 터미널 인앱 상세(viewPage)와 (원하면) astro 상세 페이지가
// 같은 .md 한 소스를 렌더하도록 의도. 출력은 전부 인라인 스타일이라 외부 CSS 없이도 동일하게 보임.
//
// 지원 문법 (프로젝트 .md 가 쓰는 것만):
//   ## 제목 / ### 소제목        섹션 헤딩 (# 프리픽스)
//   본문 단락                    빈 줄로 구분, **굵게** `코드` [링크](url) 인라인
//   - 항목 / * 항목              › 불릿 리스트
//   ![alt](/images/x.jpg)       이미지
//   ::youtube VIDEOID 제목...     유튜브 임베드(iframe)
//   > 인용                       blockquote

const escHtml = (s: string): string =>
  s.replace(/[&<>"]/g, (c) => (({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' } as Record<string, string>)[c]));

// 인라인: **bold** · `code` · [text](url)  (escape 후 토큰 치환)
const inline = (s: string): string =>
  escHtml(s)
    .replace(/\*\*([^*]+)\*\*/g, '<strong style="color:#e0def4;font-weight:700">$1</strong>')
    .replace(/`([^`]+)`/g, '<code style="font-family:\'JetBrains Mono\',\'D2Coding\',monospace;font-size:.84em;background:#26233a;color:#ebbcba;padding:.12em .4em;border-radius:4px;word-break:break-all">$1</code>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, t, u) => `<a href="${u}" target="_blank" rel="noopener" style="color:#9ccfd8;text-decoration:underline;text-underline-offset:3px;text-decoration-color:#403d52">${t}</a>`);

// 유튜브는 썸네일만 먼저 보여주고, 누르면 그 자리에서 iframe 으로 바꿔 재생(시안 B2).
// 페이지를 열 때 플레이어 여러 개를 한꺼번에 불러오지 않는다.
// innerHTML 로 넣는 인앱 상세에서도 동작하도록 <script> 대신 onclick 속성을 쓴다.
// maxresdefault 가 없는 영상은 120px 회색 그림이 오므로 폭을 보고 hqdefault 로 바꾼다.
const YT_PLAY = "var f=document.createElement('iframe');" +
  "f.src='https://www.youtube-nocookie.com/embed/'+this.dataset.yt+'?autoplay=1';" +
  "f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;" +
  "f.title=this.getAttribute('aria-label');f.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:0';" +
  'this.replaceWith(f)';
const ytEmbed = (id: string, title: string): string => {
  const v = escHtml(id);
  return `<div style="position:relative;aspect-ratio:16/9;margin:32px 0;border-radius:6px;overflow:hidden;background:#0e0d14">` +
    `<button type="button" data-yt="${v}" aria-label="${escHtml(title || '영상')}" onclick="${YT_PLAY}" style="all:unset;position:absolute;inset:0;cursor:pointer;display:grid;place-items:center">` +
    `<img src="https://i.ytimg.com/vi/${v}/maxresdefault.jpg" alt="" loading="lazy" onload="if(this.naturalWidth<200)this.src='https://i.ytimg.com/vi/${v}/hqdefault.jpg'" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">` +
    `<span style="position:relative;display:grid;place-items:center;width:68px;height:48px;border-radius:12px;background:rgba(14,13,20,.72)">` +
    `<svg width="18" height="20" viewBox="0 0 18 20" aria-hidden="true"><path d="M0 0L18 10L0 20Z" fill="#e0def4"/></svg></span>` +
    `</button></div>`;
};

// 본문은 Pretendard 17px, keep-all (시안 B2). 고정폭은 인라인 코드에만.
const SANS = "font-family:'Pretendard Variable',Pretendard,-apple-system,sans-serif;word-break:keep-all";
const HEAD2 = `${SANS};font-size:24px;color:#e0def4;letter-spacing:-.02em;font-weight:700;margin:56px 0 16px;line-height:1.35`;
const HEAD3 = `${SANS};font-size:19px;color:#e0def4;letter-spacing:-.01em;font-weight:650;margin:36px 0 12px;line-height:1.45`;
const PARA = `${SANS};font-size:17px;color:#cdc9de;line-height:1.8;margin:0 0 20px`;
const LI = `${SANS};font-size:16px;color:#cdc9de;line-height:1.75;padding-left:1.2em;position:relative;margin-bottom:10px`;
// 세로로 긴 모바일 캡처가 화면을 통째로 덮지 않도록 높이 상한.
const IMG = 'display:block;max-width:100%;max-height:min(78vh,720px);width:auto;height:auto;border-radius:6px;margin:32px 0';

// 장면(scene) 구성: 첫 줄이 `::lead 요약` 인 글. 발표자료처럼 장면마다
// 판단 한 문장 제목, 화면 하나(폭 가득), 설명 두세 줄. 장면 사이 여백을 크게 둔다.
const LEAD = `${SANS};font-size:clamp(22px,2.6vw,28px);font-weight:600;line-height:1.5;letter-spacing:-.02em;color:#e0def4;margin:0;max-width:30em`;
const SCENE_H = `${SANS};font-size:clamp(24px,2.8vw,32px);font-weight:700;line-height:1.35;letter-spacing:-.03em;color:#e0def4;margin:0 0 28px;max-width:22em`;
const SCENE_P = `${SANS};font-size:17px;color:#cdc9de;line-height:1.8;margin:0 0 16px;max-width:40em`;
const SCENE_IMG = 'display:block;width:100%;max-height:min(80vh,760px);object-fit:contain;background:#0e0d14;border-radius:8px;margin:0 0 28px';
const SCENE_GAP = 'margin-top:clamp(96px,14vh,160px)';

export const isSceneMd = (src: string): boolean => /^::lead\s/m.test(src || '');

export function renderMd(src: string): string {
  const lines = (src || '').replace(/\r/g, '').split('\n');
  const out: string[] = [];
  let para: string[] = [];
  const scene = isSceneMd(src);
  let open = false;
  const P = scene ? SCENE_P : PARA;
  const flush = (): void => { if (para.length) { out.push(`<p style="${P}">${inline(para.join(' '))}</p>`); para = []; } };

  let i = 0;
  while (i < lines.length) {
    const raw = lines[i];
    const t = raw.trim();
    if (!t) { flush(); i++; continue; }

    let m: RegExpMatchArray | null;
    if ((m = t.match(/^::lead\s+(.*)$/))) {
      flush();
      out.push(`<p style="${LEAD}">${inline(m[1])}</p>`);
      i++; continue;
    }
    if (scene && (m = t.match(/^##\s+(.*)$/))) {
      flush();
      if (open) out.push('</section>');
      out.push(`<section style="${SCENE_GAP}"><h2 style="${SCENE_H}">${inline(m[1])}</h2>`);
      open = true;
      i++; continue;
    }
    if ((m = t.match(/^(#{2,3})\s+(.*)$/))) {
      flush();
      // 첫 헤딩은 위 여백 없이 본문 시작에 맞춘다.
      const first = out.length === 0 ? ';margin-top:0' : '';
      out.push(`<h${m[1].length} style="${m[1].length === 2 ? HEAD2 : HEAD3}${first}">${inline(m[2])}</h${m[1].length}>`);
      i++; continue;
    }
    if ((m = t.match(/^!\[([^\]]*)\]\(([^)]+)\)\s*$/))) {
      flush();
      out.push(`<img src="${escHtml(m[2])}" alt="${escHtml(m[1])}" loading="lazy" onerror="this.style.display='none'" style="${scene ? SCENE_IMG : IMG}" />`);
      i++; continue;
    }
    // ::loop /media/a.mp4 [/media/b.mp4 ...]  소리 없는 반복 영상. 여러 개면 한 줄에 나란히.
    // 포스터는 같은 이름의 .jpg. 영상은 화면에 들어올 때만 받도록 preload="none" + autoplay.
    if ((m = t.match(/^::loop\s+(.+)$/))) {
      flush();
      const srcs = m[1].trim().split(/\s+/);
      const cell = (s: string) => `<video src="${escHtml(s)}" poster="${escHtml(s.replace(/\.mp4$/, '.jpg'))}" autoplay muted loop playsinline preload="none" style="display:block;width:100%;height:100%;object-fit:${srcs.length > 1 ? 'cover' : 'contain'};background:#0e0d14"></video>`;
      out.push(srcs.length > 1
        ? `<div style="display:grid;grid-template-columns:repeat(${srcs.length},1fr);gap:8px;margin:0 0 28px">${srcs.map((s) => `<div style="aspect-ratio:1;border-radius:8px;overflow:hidden">${cell(s)}</div>`).join('')}</div>`
        : `<div style="aspect-ratio:16/9;border-radius:8px;overflow:hidden;margin:0 0 28px">${cell(srcs[0])}</div>`);
      i++; continue;
    }
    if ((m = t.match(/^::youtube\s+(\S+)\s*(.*)$/))) {
      flush();
      out.push(scene ? ytEmbed(m[1], m[2]).replace('margin:32px 0;border-radius:6px', 'margin:0 0 28px;border-radius:8px') : ytEmbed(m[1], m[2]));
      i++; continue;
    }
    if (/^[-*]\s+/.test(t)) {
      flush();
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) { items.push(lines[i].trim().replace(/^[-*]\s+/, '')); i++; }
      out.push(`<ul style="list-style:none;padding:0;margin:0 0 24px">${items.map((it) => `<li style="${LI}"><span style="position:absolute;left:.2rem;color:#c4a7e7">-</span>${inline(it)}</li>`).join('')}</ul>`);
      continue;
    }
    if (/^>\s+/.test(t)) {
      flush();
      out.push(`<blockquote style="${SANS};margin:0 0 20px;color:#908caa;font-size:16px;line-height:1.75">${inline(t.replace(/^>\s+/, ''))}</blockquote>`);
      i++; continue;
    }
    para.push(t); i++;
  }
  flush();
  if (open) out.push('</section>');
  return out.join('\n');
}
