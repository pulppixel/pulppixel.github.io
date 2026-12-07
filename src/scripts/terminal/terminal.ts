// 터미널 포트폴리오 엔진 — claude.ai/design "Pulppixel LazyGit" (.dc.html) 의 바닐라 포팅.
// 원본은 support.js(React 런타임) 기반. 여기선 React 의존 제거 + innerHTML 렌더 + 이벤트 위임.
// 셸 입력은 키 입력마다 전체 리렌더하면 포커스가 날아가므로, 표시 span/입력 element 만 직접 갱신.

import { DATA, PROJECTS, JOBS, BOOT, C, CONTACTS, ORDER, itemKind, type Panel, type ProjectItem, type SkillItem, type ContactItem } from './data';

// 패널마다 처음 고른 줄: 묶음 제목은 건너뛰고 첫 항목.
const SELS0 = (): number[] => DATA.map((p) => Math.max(0, p.items.findIndex((it) => itemKind(it) !== 'header')));
import { renderMd, isSceneMd } from './markdown';
import { DETAIL_CSS, detailHero, detailCols, detailWide, detailNav, type Fact } from './detail';

// 프로젝트 상세 본문(.md) — 빌드 시 raw 문자열로 번들. astro 상세 페이지의 본문과 같은 소스.
const PROJECT_MD = import.meta.glob('../../content/projects/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const MD_BY_SLUG: Record<string, string> = {};
for (const k in PROJECT_MD) { const slug = (k.split('/').pop() || '').replace(/\.md$/, ''); MD_BY_SLUG[slug] = PROJECT_MD[k]; }

type Token = { t: string; c: string };
type Block =
  | { isNeofetch: true }
  | { isCmd: true; text: string; time?: string }
  | { isRows: true; rows: Token[][] };

interface Sys {
  os: string; host: string; kernel: string; uptime: string; packages: string; shell: string;
  res: string; wm: string; term: string; cpu: string; gpu: string; mem: string; locale: string; arch: string;
}
const SYS0: Sys = { os: 'Linux', host: 'host', kernel: '—', uptime: '—', packages: '—', shell: 'sh', res: '—', wm: 'Compositor', term: 'Browser', cpu: '—', gpu: '—', mem: '—', locale: '—', arch: '' };
interface State {
  phase: 'shell' | 'boot' | 'tui' | 'page';
  bootLines: { t: string; m: string; c: string }[];
  focus: number; sels: number[]; isMobile: boolean;
  input: string; blocks: Block[]; page: ProjectItem | null; sys: Sys;
}

// neofetch 의 Debian 로고 그대로. {w}..{/w} 구간은 실제 출력에서 흰색(c2)인 부분.
const NEOFETCH_ART = `       _,met$$$$$gg.
    ,g$$$$$$$$$$$$$$$P.
  ,g$$P"     """Y$$.".
 ,$$P'              \`$$$.
',$$P       ,ggs.     \`$$b:
\`d$$'     ,$P"'   {w}.{/w}    $$$
 $$P      d$'     {w},{/w}    $$P
 $$:      $$.   {w}-{/w}    ,d$$'
 $$;      Y$b._   _,d$P'
 Y$$.    {w}\`.{/w}\`"Y$$$$P"'
 \`$$b      {w}"-.__{/w}
  \`Y$$
   \`Y$$.
     \`$$b.
       \`Y$$b.
          \`"Y$b._
              \`"""`;

const esc = (s: unknown): string =>
  String(s ?? '').replace(/[&<>"']/g, (c) => (({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' } as Record<string, string>)[c]));

const tk = (t: string, c?: string): Token => ({ t, c: c || C.fg });
const rows = (r: Token[][]): Block => ({ isRows: true, rows: r });
const pad = (s: string, n: number) => (s + '                              ').slice(0, n);

export class Terminal {
  private root: HTMLElement;
  private state: State;
  private history: string[] = [];
  private histIdx = 0;
  private bootTimers: number[] = [];
  private demoTimers: number[] = [];
  private demoOn = false;
  private inputEl: HTMLInputElement | null = null;
  private dispEl: HTMLElement | null = null;
  private shellEl: HTMLElement | null = null;
  private lastPhase: State['phase'] | null = null;
  private scrollMem: Record<string, [number, number]> = {};
  private anim = false;
  private keyHandler!: (e: KeyboardEvent) => void;
  private resizeHandler!: () => void;

  constructor(root: HTMLElement) {
    this.root = root;
    this.state = {
      phase: 'shell', bootLines: [], focus: 0, sels: SELS0(),
      isMobile: typeof window !== 'undefined' && window.innerWidth < 760,
      input: '', blocks: [], page: null,
      sys: { ...SYS0 },
    };
  }

  // ---- lifecycle ----
  mount(): void {
    this.detectSys();
    this.resizeHandler = () => {
      const m = window.innerWidth < 760;
      if (m !== this.state.isMobile) { this.state.isMobile = m; if (this.state.phase === 'tui' || this.state.phase === 'page') this.render(); }
    };
    window.addEventListener('resize', this.resizeHandler);

    this.keyHandler = (e: KeyboardEvent) => {
      const ph = this.state.phase;
      if (ph === 'page') {
        if (e.key === 'Escape' || e.key === 'q') this.back();
        else if (e.key === 'h' || e.key === 'ArrowLeft') this.step(-1);
        else if (e.key === 'l' || e.key === 'ArrowRight') this.step(1);
        return;
      }
      if (ph !== 'tui') return;
      if (e.key === 'q' || e.key === 'Escape') { this.reset(); return; }
      if (e.key >= '1' && e.key <= String(DATA.length)) { this.focusPanel(+e.key - 1); return; }
      if (e.key === 'ArrowDown' || e.key === 'j') { e.preventDefault(); this.move(1); }
      else if (e.key === 'ArrowUp' || e.key === 'k') { e.preventDefault(); this.move(-1); }
      else if (e.key === 'Enter') { e.preventDefault(); this.openCurrent(); }
    };
    window.addEventListener('keydown', this.keyHandler);

    this.root.addEventListener('click', (e) => this.onDelegatedClick(e));
    window.addEventListener('popstate', () => { if (this.state.phase === 'page') this.closePage(); });
    this.render();
    setTimeout(() => this.focusInput(), 30);
    this.startDemo();
  }

  unmount(): void {
    window.removeEventListener('keydown', this.keyHandler);
    window.removeEventListener('resize', this.resizeHandler);
    this.bootTimers.forEach(clearTimeout); this.demoTimers.forEach(clearTimeout);
  }

  private setState(patch: Partial<State>, cb?: () => void): void {
    Object.assign(this.state, patch);
    this.render();
    cb && cb();
  }

  // ---- demo auto-type ----
  private startDemo(): void {
    this.demoOn = true; this.demoTimers = [];
    const txt = 'pulppixel'; let i = 0;
    const tick = () => {
      if (!this.demoOn) return;
      i++; this.state.input = txt.slice(0, i); this.syncInput();
      if (i < txt.length) this.demoTimers.push(window.setTimeout(tick, 90));
      // 다 입력되면 잠시 보여준 뒤 스스로 실행. Enter 를 몰라서 그냥 떠나는 방문자 방지.
      // 그 전에 키를 누르면 cancelDemo 로 멈추므로 셸을 직접 써 보는 사람은 방해하지 않는다.
      else this.demoTimers.push(window.setTimeout(() => { if (this.demoOn) this.exec(this.state.input); }, 1600));
    };
    this.demoTimers.push(window.setTimeout(tick, 950));
  }
  private cancelDemo(): void { if (this.demoOn) { this.demoOn = false; this.demoTimers.forEach(clearTimeout); } }

  // ---- system detection (neofetch) — 실제 방문자 정보 ----
  // 읽을 수 있는 건 진짜로: OS+버전 · GPU(WebGL) · 아키텍처 · 코어 · 해상도 · 로케일 · 브라우저.
  // 브라우저 샌드박스라 못 읽는 건(커널빌드·패키지수·업타임·RAM총량·셸) OS에 맞춘 flavor 로 채움.
  private cleanGpu(raw: string): string {
    if (!raw) return '';
    let s = raw.trim();
    const ang = s.match(/^ANGLE \((.+)\)$/);          // ANGLE (vendor, RENDERER, version)
    if (ang) { const parts = ang[1].split(','); s = (parts[1] || parts[0]).trim(); }
    s = s.replace(/^ANGLE\s+\w*\s*Renderer:\s*/i, ''); // "ANGLE Metal Renderer: X" → "X"
    s = s.replace(/\s+Direct3D\d+.*$/i, '').replace(/\s+vs_\d+_\d+.*$/i, '').replace(/\s+OpenGL.*$/i, '');
    s = s.replace(/\s*\((?:0x)?[0-9A-Fa-f]{3,}\)/g, '');
    return s.trim();
  }
  private osProfile(family: string, ver: string, model: string): Partial<Sys> {
    const v = ver ? ' ' + ver : '';
    switch (family) {
      case 'macOS': return { os: 'macOS' + v, kernel: 'Darwin (XNU)', packages: '147 (brew), 36 (cask)', shell: 'zsh 5.9', wm: 'Quartz Compositor', host: model || 'Mac' };
      case 'Windows': return { os: 'Windows ' + (ver || '11'), kernel: 'Windows NT 10.0', packages: '218 (winget)', shell: 'pwsh 7.4', wm: 'DWM', host: model || 'PC' };
      case 'iOS': return { os: 'iOS' + v, kernel: 'Darwin (XNU)', packages: 'n/a', shell: 'zsh', wm: 'SpringBoard', host: model || (/iPad/.test(navigator.userAgent) ? 'iPad' : 'iPhone') };
      case 'Android': return { os: 'Android' + v, kernel: 'Linux (Android)', packages: 'n/a', shell: 'mksh', wm: 'SurfaceFlinger', host: model || 'Android' };
      case 'Linux': return { os: 'Linux' + v, kernel: '6.1.0', packages: '1872 (dpkg)', shell: 'bash 5.2', wm: 'Wayland', host: model || 'linux' };
      default: return { os: (family || 'Unknown') + v, kernel: '—', packages: 'n/a', shell: 'sh', wm: 'Compositor', host: model || 'host' };
    }
  }
  private uaOS(ua: string): { family: string; ver: string } {
    let m: RegExpMatchArray | null;
    if (/iPhone|iPad|iPod/.test(ua)) { m = ua.match(/OS (\d+[_.]\d+)/); return { family: 'iOS', ver: m ? m[1].replace(/_/g, '.') : '' }; }
    if (/Android/.test(ua)) { m = ua.match(/Android (\d+(?:\.\d+)?)/); return { family: 'Android', ver: m ? m[1] : '' }; }
    if (/Mac OS X/.test(ua)) { m = ua.match(/Mac OS X (\d+[_.]\d+)/); return { family: 'macOS', ver: m ? m[1].replace(/_/g, '.') : '' }; }
    if (/Windows NT/.test(ua)) { m = ua.match(/Windows NT (\d+\.\d+)/); return { family: 'Windows', ver: m && m[1] === '10.0' ? '10/11' : (m ? m[1] : '') }; }
    if (/Linux|X11|CrOS/.test(ua)) return { family: 'Linux', ver: '' };
    return { family: 'Unknown', ver: '' };
  }
  private archLabel(a: string, bits: string): string {
    if (a === 'arm') return bits === '64' || !bits ? 'arm64' : 'arm';
    if (a === 'x86') return bits === '32' ? 'x86' : 'x86_64';
    return a || '';
  }

  private detectSys(): void {
    const sys: Sys = { ...SYS0 };
    try {
      const ua = navigator.userAgent || '';
      let term = 'Browser';
      if (/Firefox\//.test(ua)) term = 'Firefox'; else if (/Edg\//.test(ua)) term = 'Edge';
      else if (/OPR\//.test(ua)) term = 'Opera'; else if (/Chrome\/|CriOS\//.test(ua)) term = 'Chrome'; else if (/Safari\//.test(ua)) term = 'Safari';
      const cores = navigator.hardwareConcurrency || 8;
      const dm = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
      const total = dm ? dm * 1024 : 16384;
      const dpr = window.devicePixelRatio || 1;
      const mm = new Date().getHours() * 60 + new Date().getMinutes();

      // GPU (WebGL) — 실제 렌더러
      let gpu = '—';
      try {
        const cv = document.createElement('canvas');
        const gl = (cv.getContext('webgl') || cv.getContext('experimental-webgl')) as WebGLRenderingContext | null;
        if (gl) {
          const dbg = gl.getExtension('WEBGL_debug_renderer_info');
          gpu = this.cleanGpu(dbg ? String(gl.getParameter((dbg as WEBGL_debug_renderer_info).UNMASKED_RENDERER_WEBGL)) : String(gl.getParameter(gl.RENDERER))) || '—';
        }
      } catch { /* noop */ }

      const { family, ver } = this.uaOS(ua);
      Object.assign(sys, this.osProfile(family, ver, ''));
      sys.term = term;
      sys.gpu = gpu;
      sys.uptime = Math.floor(mm / 60) + ' hours, ' + (mm % 60) + ' mins';
      sys.res = Math.round(screen.width * dpr) + 'x' + Math.round(screen.height * dpr);
      sys.cpu = (sys.arch ? sys.arch + ', ' : '') + cores + ' threads';
      // 사용량은 브라우저가 알려주지 않으므로 전체 용량만. 그것도 못 읽으면 줄을 빼는 게 진짜 neofetch 동작.
      sys.mem = dm ? total + 'MiB' : '';
      sys.locale = (navigator.language || 'en-US') + ', ' + (Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC');
    } catch { /* noop */ }

    // 실제 login 형식: "Wed Dec  2 13:22:01" (날짜는 두 칸 폭, 한 자리면 앞에 공백)
    const d = new Date();
    const p = d.toDateString().split(' '); // [Wed, Dec, 02, 2026]
    const today = p[0] + ' ' + p[1] + ' ' + String(+p[2]).padStart(2, ' ') + ' ' + d.toTimeString().slice(0, 8);
    this.state.sys = sys;
    this.state.blocks = [rows([[tk('Last login: ' + today + ' on ttys006', C.dim)]]), { isNeofetch: true }];

    // 고정밀 정보(Chromium): 실제 OS 버전 · 기기 모델 · 아키텍처 — 비동기 보강
    const uad = (navigator as Navigator & { userAgentData?: { getHighEntropyValues?: (h: string[]) => Promise<Record<string, string>> } }).userAgentData;
    if (uad && uad.getHighEntropyValues) {
      uad.getHighEntropyValues(['platform', 'platformVersion', 'architecture', 'bitness', 'model']).then((hv) => {
        const plat = hv.platform || '';
        const family = plat === 'macOS' || plat === 'Windows' || plat === 'Android' || plat === 'Linux' ? plat : (plat === 'Chrome OS' ? 'Linux' : plat);
        let ver = hv.platformVersion || '';
        if (family === 'Windows') ver = parseInt(ver) >= 13 ? '11' : '10';
        else if (family === 'macOS') ver = ver.split('.').slice(0, 2).join('.');
        const arch = this.archLabel(hv.architecture || '', hv.bitness || '');
        const cores = navigator.hardwareConcurrency || 8;
        this.state.sys = { ...this.state.sys, ...this.osProfile(family, ver, hv.model || ''), arch, cpu: (arch ? arch + ', ' : '') + cores + ' threads' };
        if (this.state.phase === 'shell') this.render();
      }).catch(() => { /* noop */ });
    }
  }

  // ---- shell input ----
  private focusInput(): void { this.inputEl?.focus(); }
  private syncInput(): void {
    if (this.dispEl) this.dispEl.textContent = this.state.input;
    if (this.inputEl && this.inputEl.value !== this.state.input) this.inputEl.value = this.state.input;
  }
  private onInput = (e: Event): void => { this.cancelDemo(); this.state.input = (e.target as HTMLInputElement).value; if (this.dispEl) this.dispEl.textContent = this.state.input; };
  private onKey = (e: KeyboardEvent): void => {
    if (e.key === 'Enter') { this.cancelDemo(); e.preventDefault(); this.exec(this.state.input); }
    else if (e.key === 'ArrowUp') { this.cancelDemo(); e.preventDefault(); if (this.history.length) { this.histIdx = Math.max(0, this.histIdx - 1); this.state.input = this.history[this.histIdx] || ''; this.syncInput(); } }
    else if (e.key === 'ArrowDown') { this.cancelDemo(); e.preventDefault(); if (this.history.length) { this.histIdx = Math.min(this.history.length, this.histIdx + 1); this.state.input = this.history[this.histIdx] || ''; this.syncInput(); } }
    else if (e.key === 'Tab') { this.cancelDemo(); e.preventDefault(); this.complete(); }
    else if (e.ctrlKey && (e.key === 'l' || e.key === 'L')) { e.preventDefault(); this.setState({ blocks: [], input: '' }, () => this.focusInput()); }
    else if (e.ctrlKey && (e.key === 'c' || e.key === 'C')) { this.cancelDemo(); e.preventDefault(); this.setState({ blocks: this.state.blocks.concat([{ isCmd: true, text: this.state.input + '^C', time: this.nowTime() }]), input: '' }, () => this.focusInput()); }
    else { this.cancelDemo(); }
  };
  private complete(): void {
    const cmds = ['help', 'neofetch', 'ls', 'cat', 'open', 'projects', 'experience', 'skills', 'about', 'contact', 'clear', 'pulppixel', 'whoami', 'pwd', 'date', 'uname', 'git'];
    const cur = this.state.input.trim(); if (!cur || cur.indexOf(' ') >= 0) return;
    const m = cmds.filter((x) => x.indexOf(cur) === 0); if (m.length === 1) { this.state.input = m[0] + ' '; this.syncInput(); }
  }

  private exec(raw: string): void {
    this.cancelDemo();
    const text = (raw || '').trim();
    if (!text) { this.setState({ input: '' }, () => this.launch()); return; }
    const blocks = this.state.blocks.concat([{ isCmd: true, text: raw, time: this.nowTime() }]);
    this.history.push(text); this.histIdx = this.history.length;
    const parts = text.split(/\s+/); const c = parts[0].toLowerCase(); const arg = (parts[1] || '').toLowerCase();
    if (c === 'clear') { this.setState({ blocks: [], input: '' }, () => this.focusInput()); return; }
    const doLaunch = ['pulppixel', 'gui', 'start', 'run'].indexOf(c) >= 0;
    if (!doLaunch) { const out = this.command(c, arg, parts); if (out) blocks.push(out); }
    this.setState({ blocks, input: '' }, () => { if (doLaunch) this.launch(); else this.focusInput(); });
  }

  private command(c: string, arg: string, parts: string[]): Block | null {
    const P = PROJECTS, J = JOBS, K = CONTACTS;
    switch (c) {
      case 'help': return rows([
        [tk('Available commands', C.foam)], [tk(' ')],
        [tk('  help        ', C.iris), tk('show this help', C.dim)],
        [tk('  neofetch    ', C.iris), tk('print system information', C.dim)],
        [tk('  ls [dir]    ', C.iris), tk('list directory contents', C.dim)],
        [tk('  cat <proj>  ', C.iris), tk('show project details', C.dim)],
        [tk('  open <name> ', C.iris), tk('open a project page or link', C.dim)],
        [tk('  projects    ', C.iris), tk('list all projects', C.dim)],
        [tk('  experience  ', C.iris), tk('work history', C.dim)],
        [tk('  git log     ', C.iris), tk('career as a commit history', C.dim)],
        [tk('  about       ', C.iris), tk('about me', C.dim)],
        [tk('  contact     ', C.iris), tk('contact channels', C.dim)],
        [tk('  clear       ', C.iris), tk('clear the screen  (ctrl+l)', C.dim)],
        [tk(' ')],
        [tk('  pulppixel   ', C.foam), tk('open the portfolio  (or press Enter)', C.rose)],
      ]);
      case 'ls': {
        if (arg === 'projects' || arg === 'projects/') return this.cmdProjects();
        return rows([[tk('about.md  ', C.white), tk('resume.pdf  ', C.rose), tk('contact/  ', C.foam), tk('experience/  ', C.foam), tk('projects/', C.foam)]]);
      }
      case 'projects': case 'project': return this.cmdProjects();
      case 'cat': {
        if (!arg) return rows([[tk('usage: cat <project>   e.g. cat eterna', C.dim)]]);
        const p = P.filter((x) => x.label === arg || x.label.indexOf(arg) === 0)[0];
        if (!p) return rows([[tk('cat: ' + arg + ': No such file or directory', C.love)]]);
        return rows(([
          [tk(p.name, C.white), tk('   [' + p.badge + ']', p.badgeColor)],
          [tk(p.sub, C.iris)], [tk(p.period, C.dim)], [tk(' ')],
          [tk(p.desc, C.fg)], [tk(' ')],
        ] as Token[][]).concat(p.points.map((pt) => [tk('  + ', C.iris), tk(pt, C.fg)])).concat([
          [tk(' ')], [tk('open page:  ', C.dim), tk('open ' + p.label, C.foam)],
        ]));
      }
      case 'open': return this.cmdOpen(arg);
      case 'experience': case 'work': case 'exp': {
        const r: Token[][] = [[tk('experience/', C.foam)], [tk(' ')]];
        J.forEach((j) => { r.push([tk('  ' + pad(j.company, 18), C.white), tk(j.period + '  ', C.dim), tk(j.dur, C.faint)]); r.push([tk('   ' + j.role, C.iris)]); r.push([tk(' ')]); });
        return rows(r);
      }
      case 'git': {
        if (!arg || arg === 'log') return this.cmdGitLog();
        if (arg === 'status') return rows([[tk('On branch ', C.dim), tk('main', C.love)], [tk('nothing to commit, working tree clean', C.dim)]]);
        return rows([[tk("git: '" + arg + "' is not a git command. See ", C.love), tk("'git log'", C.foam), tk('.', C.love)]]);
      }
      case 'about': return rows([
        [tk('백환기 ', C.white), tk('Hwankee Baik', C.dim)],
        [tk('Game Client Engineer', C.iris)],
      ]);
      case 'whoami': return rows([[tk('hwankee', C.foam)]]);
      case 'contact': {
        const r: Token[][] = [[tk('contact/', C.foam)], [tk(' ')]];
        K.forEach((k) => r.push([tk('  ' + pad(k.label, 10), C.iris), tk(k.value, C.dim)]));
        return rows(r);
      }
      case 'neofetch': case 'fetch': return { isNeofetch: true };
      case 'vim': case 'vi': case 'nano': case 'emacs': {
        const f = arg || 'resume.pdf';
        return rows([
          [tk('"' + f + '" [readonly]', C.dim)],
          [tk('~', C.faint)], [tk('~', C.faint)],
          [tk('~     이력서는 PDF로 보내 드리겠습니다.', C.faint)],
          [tk('~     ' + c + '은 들어가기보다 나오기가 어렵습니다.', C.faint)],
          [tk('~', C.faint)], [tk('~', C.faint)],
          [tk("-- INSERT --   (':q'로는 나갈 수 없습니다)", C.gold)],
          [tk(' ')],
          [tk('무사히 나오셨습니다.', C.foam)],
        ]);
      }
      case ':q': case ':q!': case ':wq': case ':x': case ':qa': case ':qa!': return rows([[tk('이미 셸입니다.', C.gold)]]);
      case 'echo': return rows([[tk(parts.slice(1).join(' ') || ' ', C.fg)]]);
      case 'pwd': return rows([[tk('/home/hwankee/portfolio', C.fg)]]);
      case 'date': return rows([[tk(new Date().toString(), C.fg)]]);
      case 'uname': return rows([[tk('Linux pulppixel 6.1.0-18-amd64 #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux', C.fg)]]);
      case 'sudo': return rows([[tk('hwankee is not in the sudoers file. This incident will be reported.', C.love)]]);
      case 'rm': return rows([[tk("rm: cannot remove 'portfolio': Permission denied", C.love), tk('  (nice try)', C.gold)]]);
      case 'exit': case 'logout': return rows([[tk('There is no exit, only ', C.dim), tk('pulppixel', C.foam), tk('.', C.dim)]]);
      case 'man': return rows([[tk('What manual page do you want? Try ', C.dim), tk("'help'", C.foam), tk('.', C.dim)]]);
      default: return rows([[tk('zsh: command not found: ' + c, C.love)]]);
    }
  }

  private cmdProjects(): Block {
    const P = PROJECTS;
    const r: Token[][] = [[tk('projects/', C.foam)], [tk(' ')]];
    P.forEach((p) => r.push([tk('  ' + pad(p.label, 16), C.foam), tk(p.period, C.dim)]));
    return rows(r);
  }

  private cmdGitLog(): Block {
    const J = JOBS;
    const h = ['a3f91c2', '7d2e0bb', 'c14ff90', '19ab6de', 'f08c5a1'];
    const r: Token[][] = [];
    J.forEach((j, i) => {
      r.push([tk('commit ' + (h[i] || 'b2d4e6f') + (h[i] || 'b2d4e6f'), C.gold), tk(i === 0 ? '  (HEAD -> main, origin/main)' : '', C.foam)]);
      r.push([tk('Author: ', C.dim), tk('Hwankee Baik <devenvy100@gmail.com>', C.fg)]);
      r.push([tk('Date:   ', C.dim), tk(j.period, C.fg)]);
      r.push([tk(' ')]);
      r.push([tk('    ' + j.company + ': ' + j.role, C.white)]);
      r.push([tk('    ' + j.points.join(', '), C.dim)]);
      r.push([tk(' ')]);
    });
    return rows(r);
  }

  private cmdOpen(arg: string): Block | null {
    if (!arg) return rows([[tk('usage: open <name>   (eterna, github, email, linkedin)', C.dim)]]);
    const P = PROJECTS, K = CONTACTS;
    const proj = P.filter((x) => x.label === arg || x.label.indexOf(arg) === 0)[0];
    if (proj) { this.openPage(proj); return null; }
    const k = K.filter((x) => x.label === arg)[0];
    if (k && k.url) { window.open(k.url, '_blank', 'noopener'); return rows([[tk('opening ', C.dim), tk(arg, C.foam)]]); }
    return rows([[tk('open: ' + arg + ': not found', C.love)], [tk('try: ', C.dim), tk('eterna, ieum, peekar, github, linkedin, email', C.dim)]]);
  }

  // ---- navigation ----
  private pageFrom: State['phase'] = 'tui';
  // 상세는 history 에 한 칸 쌓는다: 휴대폰과 브라우저의 뒤로가기로도 닫히게.
  private openPage(p: ProjectItem): void {
    this.pageFrom = this.state.phase; this.setState({ phase: 'page', page: p, sels: this.selsFor(p) });
    history.pushState({ ppPage: true }, '');
  }
  // 상세를 닫으면 마지막에 본 프로젝트가 목록에서 골라져 있게.
  private selsFor(p: ProjectItem): number[] {
    const sels = this.state.sels.slice(); const ii = DATA[1].items.indexOf(p);
    if (ii >= 0) sels[1] = ii;
    return sels;
  }
  // 상세에서 이전, 다음 프로젝트로. 기록은 쌓지 않아 뒤로가기 한 번이면 목록이다.
  private step(d: number): void {
    const pg = this.state.page; if (!pg) return;
    const nx = ORDER[ORDER.indexOf(pg) + d]; if (!nx) return;
    this.setState({ page: nx, sels: this.selsFor(nx), focus: this.state.focus === 0 ? 1 : this.state.focus });
  }
  private closePage(): void { const from = this.pageFrom || 'tui'; this.setState({ phase: from }); if (from === 'shell') setTimeout(() => this.focusInput(), 30); }
  private back(): void { if (history.state && history.state.ppPage) history.back(); else this.closePage(); }
  // 창의 빨간 신호등: 실제 창 닫기처럼 지금 열린 것을 닫는다(상세는 목록으로, 목록은 셸로).
  private closeWindow(): void {
    const ph = this.state.phase;
    if (ph === 'page') this.back(); else if (ph === 'tui') this.reset();
  }
  private launch(): void {
    if (this.state.phase !== 'shell') return;
    this.setState({ phase: 'boot', bootLines: [] });
    this.bootTimers = [];
    BOOT.forEach((l, i) => this.bootTimers.push(window.setTimeout(() => { this.state.bootLines = [...this.state.bootLines, l]; this.render(); }, 120 + i * 180)));
    // 목록 화면은 Projects 패널 첫 항목에서 시작: 첫 화면이 영상이 되도록.
    this.bootTimers.push(window.setTimeout(() => this.setState({ phase: 'tui', focus: 1 }), 120 + BOOT.length * 180 + 350));
  }
  private reset(): void { this.bootTimers.forEach(clearTimeout); this.setState({ phase: 'shell', focus: 0, sels: SELS0() }); setTimeout(() => this.focusInput(), 30); }
  private focusPanel(pi: number): void { this.setState({ focus: pi }); }
  private move(d: number): void {
    // 묶음 제목 줄은 건너뛴다.
    const s = this.state; const items = DATA[s.focus].items; const sels = s.sels.slice();
    let i = sels[s.focus] + d;
    while (i >= 0 && i < items.length && itemKind(items[i]) === 'header') i += d;
    if (i < 0 || i >= items.length) return;
    sels[s.focus] = i; this.setState({ sels });
  }
  private select(pi: number, ii: number): void {
    if (itemKind(DATA[pi].items[ii]) === 'header') return;
    // 이미 고른 줄을 한 번 더 누르면 연다(더블클릭도 같은 결과).
    if (this.state.focus === pi && this.state.sels[pi] === ii) { this.openCurrent(); return; }
    const sels = this.state.sels.slice(); sels[pi] = ii; this.setState({ focus: pi, sels });
  }
  private openCurrent(): void {
    const it = DATA[this.state.focus].items[this.state.sels[this.state.focus]];
    if (!it) return;
    if (itemKind(it) === 'project') { this.openPage(it as ProjectItem); return; }
    const url = (it as ContactItem).url;
    if (url) window.open(url, '_blank', 'noopener');
  }

  // ---- click delegation ----
  private onDelegatedClick(e: MouseEvent): void {
    const el = (e.target as HTMLElement).closest('[data-act]') as HTMLElement | null;
    if (!el) { if (this.state.phase === 'shell') this.focusInput(); return; }
    const act = el.dataset.act!;
    const pi = el.dataset.pi ? +el.dataset.pi : 0;
    const ii = el.dataset.ii ? +el.dataset.ii : 0;
    if (act === 'launch') { this.cancelDemo(); this.exec(''); }
    else if (act === 'focus') this.focusPanel(pi);
    else if (act === 'select') this.select(pi, ii);
    else if (act === 'openMain') { const it = DATA[this.state.focus].items[this.state.sels[this.state.focus]]; if (itemKind(it) === 'project') this.openPage(it as ProjectItem); }
    else if (act === 'open') { const it = DATA[pi].items[ii]; if (itemKind(it) === 'project') this.openPage(it as ProjectItem); }
    else if (act === 'step') this.step(+(el.dataset.d || 0));
    else if (act === 'back') this.back();
    else if (act === 'close') this.closeWindow();
    else if (act === 'focusInput') this.focusInput();
  }

  // ================= VIEW =================
  private render(): void {
    const s = this.state;
    // 진입 애니메이션(pop)은 페이즈가 바뀔 때만. 같은 페이즈 내 탐색(j/k 등)에선 재생 X → 깜빡임 제거.
    this.anim = s.phase !== this.lastPhase;
    this.lastPhase = s.phase;

    let body = '';
    if (s.phase === 'shell') body = this.viewShell();
    else if (s.phase === 'boot') body = this.viewBoot();
    else if (s.phase === 'tui') body = this.viewTui();
    else if (s.phase === 'page') body = this.viewPage();

    // 창 컨테이너는 한 번만 만들고 내부만 교체 — 매 렌더 재생성 시 화면이 번쩍이던 문제 제거.
    // 재질은 ProjectLayout .frame 과 동일한 불투명 배경 (backdrop-filter 는 Chromium 페인트 버그로 미사용).
    if (!this.shellEl) {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'position:relative;width:min(1340px,100%);height:min(900px,100%);display:flex;flex-direction:column;background:#1a1826;border:1px solid #524f67;border-radius:12px;box-shadow:0 40px 120px -30px rgba(0,0,0,.85), 0 0 0 1px rgba(196,167,231,.06);overflow:hidden';
      this.root.appendChild(wrap);
      this.shellEl = wrap;
    }

    // innerHTML 통째 교체는 스크롤 컨테이너를 새로 만들어 scroll 위치가 초기화된다.
    // [data-keepscroll] 요소의 위치를 교체 전에 저장하고 교체 후 되돌린다.
    // 위치는 멤버에 기억해 두므로 상세를 열었다 닫아도 목록이 보던 곳으로 돌아온다.
    this.shellEl.querySelectorAll<HTMLElement>('[data-keepscroll]').forEach((el) => {
      if (el.id) this.scrollMem[el.id] = [el.scrollLeft, el.scrollTop];
    });

    this.shellEl.innerHTML = this.viewTitleBar() + body;

    for (const id in this.scrollMem) {
      const el = this.shellEl.querySelector<HTMLElement>('#' + id);
      if (el) { el.scrollLeft = this.scrollMem[id][0]; el.scrollTop = this.scrollMem[id][1]; }
    }

    // shell: 입력 element 직접 바인딩 + 포커스/스크롤
    this.inputEl = this.shellEl.querySelector('#t-input');
    this.dispEl = this.shellEl.querySelector('#t-input-disp');
    if (this.inputEl) {
      this.inputEl.addEventListener('input', this.onInput);
      this.inputEl.addEventListener('keydown', this.onKey);
      this.inputEl.value = s.input;
    }
    if (s.phase === 'shell') {
      const term = this.shellEl.querySelector('#t-term') as HTMLElement | null;
      if (term) term.scrollTop = term.scrollHeight;
    }
  }

  // 실제 터미널 창처럼 제목에는 지금 실행 중인 것만: zsh, 방문자가 실행한 pulppixel, 열어 둔 파일.
  // 빨간 신호등은 닫기(상세는 목록으로, 목록은 셸로). 셸에서는 닫을 것이 없어 장식.
  private viewTitleBar(): string {
    const s = this.state;
    const title = s.phase === 'shell' ? 'zsh' : s.phase === 'page' && s.page ? s.page.label + '.md' : 'pulppixel';
    const closable = s.phase === 'tui' || s.phase === 'page';
    const dot = (c: string) => `<span style="display:block;width:12px;height:12px;border-radius:50%;background:${c}"></span>`;
    const close = closable
      ? `<button data-act="close" aria-label="닫기" style="all:unset;cursor:pointer;display:grid;place-items:center;width:28px;height:28px;margin:-8px -8px -8px -8px">${dot('#eb6f92')}</button>`
      : dot('#eb6f92');
    return `<div style="flex:none;display:flex;align-items:center;gap:14px;padding:0 16px;height:40px;background:#1f1d2e;border-bottom:1px solid #16141f">
      <div style="display:flex;align-items:center;gap:8px;flex:none;width:52px">${close}${dot('#f6c177')}${dot('#9ccfd8')}</div>
      <div style="flex:1;min-width:0;text-align:center;font-size:12px;color:#908caa;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(title)}</div>
      <div aria-hidden="true" style="flex:none;width:52px"></div>
    </div>`;
  }

  private rowTokens(toks: Token[]): string {
    return toks.map((t) => `<span style="color:${t.c}">${esc(t.t)}</span>`).join('');
  }

  // 실제 neofetch(Debian, colors=distro) 규칙: 로고, 글자 모두 같은 글꼴과 크기.
  // 제목과 항목 이름은 c1(빨강) 굵게, '@' 와 구분선, 콜론, 값은 기본색. 구분선은 제목 길이만큼.
  // 색 블록은 3칸 폭 셀이 틈 없이 붙은 두 줄(0-7, 8-15).
  private viewNeofetch(): string {
    const sys = this.state.sys;
    const red = '#eb6f92', fg = '#e0def4';
    const art = esc(NEOFETCH_ART).replace(/\{w\}/g, `<span style="color:${fg}">`).replace(/\{\/w\}/g, '</span>');
    const user = 'hwankee', host = 'pulppixel';
    const line = (k: string, v: string) => `<div><span style="color:${red};font-weight:700">${k}</span>: ${esc(v)}</div>`;
    const cell = (hex: string) => `<span style="display:inline-block;width:3ch;height:1.7em;background:${hex}"></span>`;
    return `<div style="margin:6px 0 12px;display:flex;gap:3ch;flex-wrap:wrap;align-items:flex-start">
      <pre style="margin:0;white-space:pre;color:${red};font:inherit;line-height:inherit;flex:none">${art}</pre>
      <div style="min-width:0;color:${fg};white-space:nowrap">
        <div><span style="color:${red};font-weight:700">${user}</span>@<span style="color:${red};font-weight:700">${host}</span></div>
        <div>${'-'.repeat(user.length + 1 + host.length)}</div>
        ${line('OS', sys.os + (sys.arch ? ' ' + sys.arch : ''))}
        ${line('Host', sys.host)}
        ${line('Kernel', sys.kernel)}
        ${line('Uptime', sys.uptime)}
        ${line('Shell', sys.shell)}
        ${line('Resolution', sys.res)}
        ${line('WM', sys.wm)}
        ${line('Terminal', sys.term)}
        ${line('CPU', sys.cpu)}
        ${line('GPU', sys.gpu)}
        ${sys.mem ? line('Memory', sys.mem) : ''}
        <div style="height:1.7em"></div>
        <div style="display:flex">${['#26233a', '#eb6f92', '#9ccfd8', '#f6c177', '#c4a7e7', '#ebbcba', '#31748f', '#e0def4'].map(cell).join('')}</div>
        <div style="display:flex">${['#403d52', '#f2718f', '#a6d8e0', '#f8cd8a', '#cfb4ec', '#f0c8c6', '#3c87a3', '#ffffff'].map(cell).join('')}</div>
      </div>
    </div>`;
  }

  // Powerlevel10k lean 스타일 프롬프트 첫 줄: 경로(파랑, 마지막 마디 굵게) + 브랜치(초록), 오른쪽 끝에 시각.
  // 색은 neofetch 색 블록과 같은 팔레트 기준(파랑=iris, 초록=foam). 프롬프트 앞에는 빈 줄 하나.
  private promptLine(time: string): string {
    return `<div style="margin-top:1.7em;display:flex;justify-content:space-between;gap:2ch;white-space:pre"><span><span style="color:#c4a7e7">~/</span><span style="color:#c4a7e7;font-weight:700">portfolio</span> <span style="color:#9ccfd8">main</span></span><span style="color:#6e6a86">${esc(time)}</span></div>`;
  }
  private nowTime(): string { return new Date().toTimeString().slice(0, 8); }

  private viewShell(): string {
    const blocksHtml = this.state.blocks.map((b) => {
      if ('isNeofetch' in b) return this.viewNeofetch();
      if ('isCmd' in b) return `${this.promptLine(b.time || '')}<div style="white-space:pre-wrap;word-break:break-word"><span style="color:#9ccfd8">❯</span> <span style="color:#e0def4">${esc(b.text)}</span></div>`;
      return `<div>${b.rows.map((row) => `<div style="white-space:pre-wrap;word-break:break-word">${this.rowTokens(row)}</div>`).join('')}</div>`;
    }).join('');

    return `<div id="t-term" data-act="focusInput" style="flex:1;min-height:0;overflow-y:auto;padding:clamp(18px,4vw,40px) clamp(20px,5vw,60px);font-size:13px;line-height:1.7;cursor:text">
      ${blocksHtml}
      ${this.promptLine(this.nowTime())}
      <div style="display:flex;align-items:flex-start;position:relative;font-size:13px">
        <span style="color:#9ccfd8;flex:none">❯&nbsp;</span>
        <div style="flex:1;min-width:0;position:relative;word-break:break-all">
          <span id="t-input-disp" style="color:#e0def4;white-space:pre-wrap">${esc(this.state.input)}</span><span class="cur"></span>
          <input id="t-input" autocomplete="off" autocapitalize="off" spellcheck="false" style="position:absolute;top:0;left:0;width:100%;height:100%;background:transparent;border:none;outline:none;color:transparent;caret-color:transparent;font:inherit;padding:0;margin:0" />
        </div>
      </div>
    </div>`;
  }

  private viewBoot(): string {
    return `<div style="flex:1;min-height:0;padding:clamp(28px,7vw,90px);font-size:13px;line-height:2;color:#908caa">
      ${this.state.bootLines.map((l, i) => `<div style="display:flex;gap:12px;${i === this.state.bootLines.length - 1 ? 'animation:rise .16s ease both' : ''}"><span style="color:#524f67;flex:none">${esc(l.t)}</span><span style="color:${l.c}">${esc(l.m)}</span></div>`).join('')}
      <div class="cur" style="margin-top:2px"></div>
    </div>`;
  }

  private viewTui(): string {
    const s = this.state; const focus = s.focus; const sels = s.sels;
    if (s.isMobile) return this.viewMobile();
    const desktopPanels = DATA.map((p, pi) => {
      const focused = pi === focus;
      const titleColor = focused ? '#c4a7e7' : '#6e6a86', keyColor = focused ? '#c4a7e7' : '#524f67', border = focused ? '#c4a7e7' : '#403d52';
      const items = p.items.map((it, ii) => {
        const k = itemKind(it);
        // 회사와 Personal 은 고를 수 없는 묶음 제목(오른쪽에 기간), 프로젝트는 그 아래로 들여 쓴다.
        if (k === 'header') {
          const hm = (it as { meta?: string }).meta || '';
          return `<div style="display:flex;align-items:baseline;gap:8px;padding:12px 12px 4px 27px;font-size:12px"><span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#c4a7e7">${esc((it as { label: string }).label)}</span><span style="flex:none;font-size:11px;color:#524f67">${esc(hm)}</span></div>`;
        }
        const sel = sels[pi] === ii; const activeSel = focused && sel;
        const indent = p.kind === 'work' && k === 'project' && ii > 0 ? 'padding-left:14px;' : '';
        const bar = activeSel ? '▌' : ' ';
        // 고르지 않은 줄은 배경을 비워 둬야 :hover 배경이 보인다(index.astro 의 .t-row).
        const rowBg = activeSel ? 'background:rgba(156,207,216,.13);' : (sel ? 'background:rgba(110,106,134,.12);' : '');
        const fg = activeSel ? '#e0def4' : (sel ? '#cdc9de' : '#908caa');
        const metaColor = activeSel ? '#9ccfd8' : '#524f67';
        const icon = (it as { icon?: string }).icon || '';
        const meta = (it as { meta?: string }).meta || '';
        const label = (it as { label: string }).label;
        return `<button type="button" class="t-row" data-act="select" data-pi="${pi}" data-ii="${ii}" style="all:unset;box-sizing:border-box;width:100%;display:flex;align-items:center;gap:8px;padding:4px 12px;cursor:pointer;${rowBg}">
          <span style="flex:none;width:7px;color:#9ccfd8">${bar}</span>
          <span class="t-row-label" style="flex:1;min-width:0;${indent}white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:${fg};font-weight:${activeSel ? '700' : '400'};font-size:13px">${icon ? esc(icon) + ' ' : ''}${esc(label)}</span>
          <span style="flex:none;white-space:nowrap;font-size:11px;color:${metaColor}">${esc(meta)}</span>
        </button>`;
      }).join('');
      return `<div style="position:relative;flex:none;border:1px solid ${border};border-radius:8px;padding:16px 0 8px">
        <div style="position:absolute;top:-8px;left:12px;background:#191724;padding:0 8px;font-size:11px;letter-spacing:.02em;white-space:nowrap;color:${titleColor}"><span style="color:${keyColor}">[${p.key}]</span> ${esc(p.title)}</div>
        ${items}
      </div>`;
    }).join('');

    const leftDesktop = `<div id="t-left" data-keepscroll style="flex:1 1 270px;min-width:240px;max-width:340px;display:flex;flex-direction:column;gap:12px;overflow-y:auto;min-height:0;padding-top:12px">
      ${desktopPanels}
    </div>`;

    return `<div style="flex:1;min-height:0;display:flex;flex-direction:column;animation:${this.anim ? 'pop .32s ease both' : 'none'}">
      <div style="flex:1;min-height:0;display:flex;gap:12px;padding:12px">
        ${leftDesktop}
        <div style="flex:3 1 440px;min-width:0;position:relative;border:1px solid #524f67;border-radius:8px;display:flex;flex-direction:column;min-height:0">
          ${this.viewMain()}
        </div>
      </div>
      ${this.viewStatusBar([['jk', '이동'], ['enter', '열기'], ['q', '셸']])}
    </div>`;
  }

  // 휴대폰: 미리보기 화면 없이 프로필과 회사별 세로 목록. 줄을 누르면 바로 상세.
  // 줄마다 실제 화면을 줄인 그림(240px), 이름, 한 줄 설명. 시기는 묶음 제목에만 둬 이름이 잘리지 않게 한다.
  private viewMobile(): string {
    const rows = DATA[1].items.map((it, ii) => {
      if (itemKind(it) === 'header') {
        const h = it as { label: string; meta?: string };
        return `<div style="display:flex;align-items:baseline;gap:8px;padding:${ii ? 22 : 4}px 6px 8px;font-size:12px"><span style="flex:1;min-width:0;color:#c4a7e7">${esc(h.label)}</span><span style="flex:none;font-size:11px;color:#524f67">${esc(h.meta || '')}</span></div>`;
      }
      const p = it as ProjectItem;
      const pos = (p.media && p.media.pos) || '50% 50%';
      const th = p.thumb
        ? `<img src="${esc(p.thumb)}" alt="" loading="lazy" style="display:block;width:100%;height:100%;object-fit:cover;object-position:${esc(pos)}">`
        : `<span class="sans" aria-hidden="true" style="font-size:22px;font-weight:800;letter-spacing:-.04em;color:#403d52">${esc(p.name.slice(0, 1))}</span>`;
      return `<button type="button" class="t-mrow" data-act="open" data-pi="1" data-ii="${ii}" style="all:unset;box-sizing:border-box;width:100%;display:flex;align-items:center;gap:14px;padding:8px 6px;border-radius:8px;cursor:pointer;-webkit-tap-highlight-color:transparent">
        <span style="flex:none;width:88px;aspect-ratio:16/10;border-radius:6px;overflow:hidden;background:#0e0d14;box-shadow:inset 0 0 0 1px #26233a;display:grid;place-items:center">${th}</span>
        <span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:3px">
          <span class="sans" style="font-size:16px;font-weight:650;letter-spacing:-.01em;color:#e0def4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.name)}</span>
          <span class="sans" style="font-size:13px;line-height:1.45;color:#908caa;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(p.sub)}</span>
        </span>
      </button>`;
    }).join('');
    const links = CONTACTS.map((k) => `<a href="${esc(k.url)}"${/^https?:/.test(k.url) ? ' target="_blank" rel="noopener"' : ''} style="color:#9ccfd8;text-decoration:underline;text-underline-offset:3px;text-decoration-color:#403d52">${esc(k.label)}</a>`).join('');
    return `<div id="t-mlist" data-keepscroll style="flex:1;min-height:0;overflow-y:auto;padding:0 14px 32px;animation:${this.anim ? 'pop .32s ease both' : 'none'}">
      <div style="padding:28px 6px 0">
        <h1 class="sans" style="font-size:34px;font-weight:700;color:#e0def4;line-height:1.15;letter-spacing:-.03em">백환기 <span style="color:#6e6a86;font-weight:500;font-size:.5em;letter-spacing:-.01em">Hwankee Baik</span></h1>
        <div style="margin-top:6px;color:#c4a7e7;font-size:13px">Game Client Engineer</div>
        <div style="margin-top:16px;display:flex;flex-wrap:wrap;gap:8px 20px;font-size:12px">${links}</div>
      </div>
      <div style="position:relative;margin-top:32px;border:1px solid #403d52;border-radius:8px;padding:14px 8px 8px">
        <div style="position:absolute;top:-8px;left:12px;background:#1a1826;padding:0 8px;font-size:11px;letter-spacing:.02em;color:#c4a7e7">Work</div>
        ${rows}
      </div>
    </div>`;
  }

  private viewMain(): string {
    const s = this.state; const panel = DATA[s.focus]; const it = panel.items[s.sels[s.focus]]; const kind = panel.kind === 'profile' ? 'profile' : itemKind(it);
    const viewTitle = kind === 'project' ? (it as ProjectItem).label + '.md' : 'README';

    // 프로젝트는 패널 전체가 영상/이미지 화면(B2). 탭 제목만 테두리 위에 얹는다.
    if (kind === 'project') {
      return `<div style="position:absolute;top:-8px;left:12px;z-index:2;background:#191724;padding:0 8px;font-size:11px;color:#9ccfd8">${esc(viewTitle)}</div>
        <div style="flex:1;min-height:0;position:relative;overflow:hidden;border-radius:7px;background:#0e0d14">${this.viewStage(it as ProjectItem)}</div>`;
    }

    const inner = this.viewProfile();

    return `<div style="position:absolute;top:-8px;left:12px;background:#191724;padding:0 8px;font-size:11px;color:#9ccfd8">${esc(viewTitle)}</div>
      <div style="flex:1;min-height:0;overflow-y:auto;padding:clamp(28px,4vw,48px) clamp(20px,3.4vw,40px)">
        ${inner}
      </div>`;
  }

  private viewProfile(): string {
    return `<h1 class="sans" style="font-size:clamp(32px,4.4vw,48px);font-weight:700;color:#e0def4;line-height:1.15;letter-spacing:-.03em">백환기 <span style="color:#6e6a86;font-weight:500;font-size:.5em;letter-spacing:-.01em">Hwankee Baik</span></h1>
      <div style="margin-top:8px;color:#c4a7e7;font-size:13px">Game Client Engineer</div>
      <dl style="margin-top:40px;display:grid;grid-template-columns:auto 1fr;gap:10px 28px;font-size:13px;line-height:1.6">
        ${CONTACTS.map((k) => `<dt style="color:#6e6a86">${esc(k.label)}</dt><dd style="margin:0;min-width:0;word-break:break-all"><a href="${esc(k.url)}"${/^https?:/.test(k.url) ? ' target="_blank" rel="noopener"' : ''} style="color:#9ccfd8;text-decoration:underline;text-underline-offset:3px;text-decoration-color:#403d52">${esc(k.value)}</a></dd>`).join('')}
      </dl>`;
  }

  // 반복 클립은 모션 줄이기, 데이터 절약 설정이면 포스터만.
  private quietMedia(): boolean {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches || !!(conn && conn.saveData);
  }

  private viewStage(it: ProjectItem): string {
    const m = it.media;
    const fill = 'position:absolute;inset:0;width:100%;height:100%;object-fit:' + ((m && m.fit) || 'cover') + ';object-position:' + ((m && m.pos) || '50% 50%');
    const media = !m
      ? `<div class="sans" aria-hidden="true" style="position:absolute;inset:0;display:grid;place-items:center;padding:24px 24px 120px;text-align:center;font-weight:800;font-size:clamp(44px,8vw,112px);line-height:1;letter-spacing:-.04em;color:#26233a">${esc(it.name)}</div>`
      : m.clip && !this.quietMedia()
        ? `<video src="${esc(m.clip)}" poster="${esc(m.poster)}" autoplay muted loop playsinline preload="auto" style="${fill}"></video>`
        : `<img src="${esc(m.poster)}" alt="" style="${fill}">`;
    // 화면 전체가 상세로 가는 버튼. 따로 "상세 보기" 버튼을 두지 않는다.
    // 마우스를 올리면 화면이 살짝 밝아지고 커진다(index.astro 의 .t-stage).
    return `<button type="button" class="t-stage" data-act="openMain" aria-label="${esc(it.name)} 상세" style="all:unset;position:absolute;inset:0;cursor:pointer">${media}
      <div class="sans" style="position:absolute;left:0;right:0;bottom:0;padding:96px clamp(20px,3vw,32px) clamp(20px,3vw,28px);background:linear-gradient(rgba(14,13,20,0),rgba(14,13,20,.92))">
        <h1 style="font-size:clamp(28px,3.4vw,44px);font-weight:700;line-height:1.15;letter-spacing:-.03em;color:#e0def4">${esc(it.name)}</h1>
        <div style="margin-top:6px;font-size:15px;color:#cdc9de">${esc(it.sub)}</div>
      </div></button>`;
  }

  // 아래 줄의 키 안내. 사용법을 알려 주는 곳은 여기 하나뿐이다. 휴대폰에는 키보드가 없어 그리지 않는다.
  private viewStatusBar(keys: [string, string][]): string {
    if (this.state.isMobile) return '';
    const hints = keys.map(([k, v]) => `<span><span style="color:#908caa">${esc(k)}</span> ${esc(v)}</span>`).join('');
    return `<div style="flex:none;display:flex;align-items:center;gap:0;height:30px;background:#1f1d2e;border-top:1px solid #16141f;font-size:12px;overflow:hidden">
      <span style="flex:1"></span>
      <span style="color:#524f67;padding:0 12px;display:flex;align-items:center;gap:12px;white-space:nowrap">
        ${hints}
      </span>
    </div>`;
  }

  private viewPage(): string {
    const pg = this.state.page; if (!pg) return '';
    const slug = (pg.url || '').match(/\/projects\/([^/]+)\/?$/)?.[1] || '';
    const md = MD_BY_SLUG[slug] || '';
    const ext = pg.url && /^https?:/.test(pg.url) ? pg.url : '';
    const links = [
      ...(ext ? [{ label: ext.replace(/^https?:\/\//, '').replace(/\/$/, ''), url: ext }] : []),
      ...(pg.links || []),
      ...(pg.play ? [{ label: '미니게임', url: pg.play }] : []),
    ];
    // 정리 칸은 /projects/ 페이지(ProjectLayout)와 같은 순서.
    const facts: Fact[] = [
      { k: 'role', v: pg.role },
      { k: 'team', v: pg.team },
      { k: 'period', v: pg.period },
      ...(pg.extra || []),
      { k: 'links', links },
    ];
    // .md 가 있으면 그 본문, 없으면(이음, PEEKAR) 요약 한 문장과 핵심 목록.
    const body = renderMd(md || [pg.desc, '', ...pg.points.map((p) => '- ' + p)].join('\n'));
    // 맨 끝 이전, 다음은 홈 목록 순서 그대로.
    const idx = ORDER.indexOf(pg), prev = ORDER[idx - 1], next = ORDER[idx + 1];
    const nav = detailNav(prev ? { title: prev.name, d: -1 } : null, next ? { title: next.name, d: 1 } : null);

    return `<div style="flex:1;min-height:0;display:flex;flex-direction:column;animation:${this.anim ? 'pop .3s ease both' : 'none'}">
      <div style="flex:1;min-height:0;overflow-y:auto">
        ${DETAIL_CSS}
        ${detailHero(pg.name, pg.sub, pg.media, this.quietMedia())}
        ${isSceneMd(md) ? detailWide(facts, body, nav) : detailCols(facts, body, nav)}
      </div>
      ${this.viewStatusBar([['h', '이전'], ['l', '다음'], ['esc', '닫기']])}
    </div>`;
  }
}
