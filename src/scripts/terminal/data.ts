// 터미널 포트폴리오 콘텐츠. claude.ai/design "Pulppixel LazyGit" 안을 바닐라로 옮긴 것.
// 색상은 Rose Pine 팔레트. 원본 .dc.html 의 DATA 구조를 그대로 유지해 terminal.ts 가 소비한다.
// 문구는 짧게: desc 한 문장, points 3줄 이하. 키보드로 치기 힘든 특수문자 금지.

export const C = {
  fg: '#cdc9de', dim: '#6e6a86', faint: '#524f67',
  foam: '#9ccfd8', iris: '#c4a7e7', gold: '#f6c177',
  love: '#eb6f92', rose: '#ebbcba', white: '#e0def4',
} as const;

export interface ProjectLong {
  role: string;
  play?: string;
  image?: string;
  stack: string[];
  overview: string;
  sections: { title: string; items: string[] }[];
  progress: { t: string; done: boolean }[];
}
export interface ProjectItem {
  icon?: string; label: string; meta: string;
  name: string; sub: string; period: string;
  badge: string; badgeColor: string;
  desc: string; stack: string[]; points: string[];
  url?: string; play?: string; long?: ProjectLong;
  // 홈 오른쪽 화면. poster 는 1280px JPEG, clip 은 6~10초 소리 없는 반복 영상(1~2MB). 없으면 이름만 크게.
  media?: { poster: string; clip?: string; pos?: string };
  // 상세 맨 끝 정리 칸에 더할 실측 사실(다운로드 수 등). /projects/ 페이지의 extra 와 같은 값.
  extra?: { k: string; v: string }[];
  links?: { label: string; url: string }[];
}
export interface JobItem {
  icon?: string; label: string; meta: string;
  company: string; role: string; period: string; dur: string;
  desc: string; points: string[];
}
export interface SkillItem {
  icon?: string; label: string; meta?: string;
  title: string; sub: string; rows: { k: string; v: string }[];
}
export interface ContactItem {
  icon?: string; label: string; meta?: string;
  value: string; cta: string; note: string; url: string;
}
export interface ProfileItem { icon?: string; label: string; meta?: string; }
// 목록 안의 묶음 제목. 고를 수 없는 줄.
export interface HeaderItem { label: string; meta?: string; header: true }

export type PanelKind = 'profile' | 'work';
export type ListItem = ProfileItem | ProjectItem | JobItem | HeaderItem;
export interface Panel { key: string; title: string; kind: PanelKind; items: ListItem[] }

// 줄 하나가 무엇인지: 회사(job), 프로젝트(project), 묶음 제목(header), 그 밖(profile).
export function itemKind(it: ListItem | undefined): 'job' | 'project' | 'header' | 'profile' {
  if (!it) return 'profile';
  if ((it as HeaderItem).header) return 'header';
  if ((it as JobItem).company !== undefined) return 'job';
  if ((it as ProjectItem).name !== undefined) return 'project';
  return 'profile';
}

const I = C.iris, G = C.gold, F = C.foam, L = C.love, R = C.rose;

// 프로젝트 원본. 순서는 셸의 projects 명령에 쓰인다. 홈 목록 순서는 아래 WORK 가 정한다.
export const PROJECTS: ProjectItem[] = [
    { label: 'bone-cloth', meta: '26.10', name: 'Bone Cloth', sub: 'Godot 4 천 시뮬레이션 애드온', period: '2026.10 - 현재', badge: 'OSS', badgeColor: F,
      desc: 'Godot 4용 천 시뮬레이션 애드온을 C++로 만들어 공개했고 Godot Asset Store에서 445번 다운로드됐습니다.',
      stack: ['Godot 4', 'C++', 'GDExtension'],
      points: ['머리카락, 치마, 꼬리, 망토 시뮬레이션', 'KawaiiPhysics 솔버 이식, Godot 쪽 설계는 새로', 'Asset Store 다운로드 445회'],
      url: '/projects/bone-cloth/',
      media: { poster: '/media/bone-cloth-hero.jpg', clip: '/media/bone-cloth-hero.mp4' },
      extra: [{ k: 'downloads', v: 'Asset Store 445' }, { k: 'github', v: '별 61개' }],
      links: [{ label: 'GitHub', url: 'https://github.com/pulppixel/godot-bone-cloth' }, { label: 'Godot Asset Store', url: 'https://store.godotengine.org/asset/pulppixel/bone-cloth/' }] },

    { label: 'digital-twin', meta: '26.08', name: 'Factory Digital Twin', sub: '언리얼 공장 디지털 트윈', period: '2026.08 - 2026.12', badge: 'UE5', badgeColor: R,
      desc: '상장 철강사 제품창고의 디지털 트윈에서, 가상의 하루를 만들어 CCTV와 LiDAR 배치를 시험하는 파이프라인을 Unreal Engine 소스 빌드, C++ 모듈, Python으로 만들었습니다.',
      stack: ['Unreal Engine 5', 'C++', 'Python', 'MQTT'],
      points: ['시나리오 블록으로 창고 세 동의 가상 하루 생성', '엔진 소스 패치, 엔진 없이 뜨는 에디터 배포', 'CCTV 촬영 8.3초에서 2.4초'],
      url: '/projects/digital-twin/',
      media: { poster: '/media/digital-twin.jpg', clip: '/media/digital-twin.mp4', pos: '100% 50%' } },

    { label: 'eterna', meta: '25.11', name: 'ETERNA', sub: '디스코드형 실시간 커뮤니티', period: '2025.11 - 2026.04', badge: 'ARCHITECT', badgeColor: I,
      desc: '디스코드형 커뮤니티의 소셜 기능 전체를 6개월간 혼자 맡아, 소프트런칭 일정 안에 출시했습니다.',
      stack: ['Unity', 'C#', 'R3', 'UniTask', 'Tencent IM', 'FlatBuffers'],
      points: ['Service / Repository / State 3계층 아키텍처', '아고라 생성, 알림, 검색, 권한', '크로스플랫폼 STT, 한글 조합 InputField'],
      url: '/projects/eterna/' },

    { label: 'reiw', meta: '25.06', name: 'REIW', sub: '3D 메타버스', period: '2025.06 - 2025.11', badge: 'SUB-LEAD', badgeColor: F,
      desc: '약 40명이 만드는 메타버스에서 채팅을 처음부터 다시 설계하고 하우징과 팀이 함께 쓰는 데이터 도구를 만들었습니다.',
      stack: ['Unity', 'C#', 'R3', 'UniTask', 'DOTween'],
      points: ['채널 여섯 종류, 음성 메시지 채팅 재설계', '6면 스냅 하우징 (Undo/Redo)', 'NPC 퀘스트, DataTable 에디터 툴'],
      url: '/projects/reiw/' },

    { label: 'iw-zombie', meta: '25.02', name: 'IW Zombie', sub: '팀 서바이벌', period: '2025.02 - 2025.06', badge: 'TEAM', badgeColor: F,
      desc: '일본 출시를 목표로 한 팀 서바이벌 게임에서 서버 기반 게임 루프와 팀 첫 실시간 채팅을 맡아, 목표대로 일본에 출시했습니다.',
      stack: ['Unity', 'C#', 'Netcode', 'Tencent IM', 'DOTween'],
      points: ['서버 FSM 기반 게임 루프', 'Tencent IM 채팅 도입', '3D 사운드 풀링, 디버그 치트'],
      url: '/projects/iw-zombie/' },

    { label: 'frenzy-circle', meta: '24.06', name: 'Frenzy Circle', sub: '텔레그램 미니게임', period: '2024.06 - 2024.10', badge: 'WEBGL', badgeColor: F,
      desc: '텔레그램 안에서 바로 실행되는 WebGL 미니게임을 기획부터 맡아, 3인 팀으로 출시했습니다.',
      stack: ['Unity', 'C#', 'WebGL'],
      points: ['텔레그램 계정 로그인 (.jslib)', '일간, 주간, 월간 랭킹', 'WebGL 빌드 최적화'],
      url: '/projects/frenzy-circle/', play: '/play/frenzy-circle/' },

    { label: 'stelsi', meta: '23.08', name: 'STELSI', sub: 'UE5 메타버스', period: '2023.08 - 2024.12', badge: 'UE5', badgeColor: R,
      desc: '외주로 진행되던 UE5 메타버스에 중간 합류해, 건축사들의 모델링을 플레이할 수 있는 공간으로 옮기고 콘텐츠 제작 도구를 만들었습니다.',
      stack: ['Unreal Engine 5', 'C++', 'Bink2'],
      points: ['건축 모델링을 플레이할 수 있는 공간으로', '큐브맵 6면을 360 파노라마로 바꾸는 촬영 툴', 'Bink2 인게임 영상 재생'],
      url: '/projects/stelsi/' },

    { label: 'nomads', meta: '23.06', name: 'Nomads Planet', sub: '멀티플레이어 메타버스 (개인 프로젝트)', period: '2023.06 - 2023.09', badge: 'AWARD', badgeColor: L,
      desc: '매치메이킹부터 Linux Dedicated Server까지 멀티플레이 인프라를 혼자 3개월에 구축해 2023 K-메타버스 경진대회 장려상을 받았습니다.',
      stack: ['Unity', 'C#', 'Netcode', 'Vivox'],
      points: ['K-메타버스 경진대회 장려상', 'Matchmaker, Backfill 직접 구현', 'NPC 교통 FSM, 실시간 리더보드'],
      url: '/projects/nomads-planet/', play: '/play/nomads/' },

    { label: 'stelsi-wallet', meta: '23.02', name: 'STELSI Wallet', sub: '이더리움 HD 지갑', period: '2023.02 - 2023.08', badge: 'SOLO', badgeColor: I,
      desc: 'Unity로 시작할 프로젝트를 Flutter로 바꾸자고 검증으로 설득하고 이더리움 지갑을 혼자 만들어 양대 스토어에 출시했습니다.',
      stack: ['Flutter', 'Dart', 'Riverpod', 'web3dart', 'BIP39/44'],
      points: ['MVP 비교로 Flutter 전환 결정', 'BIP39/44 HD 지갑, ERC-20, NFT', 'SecureStorage 암호화'],
      url: '/projects/stelsi-wallet/' },

    { label: 'math-master', meta: '21.06', name: '일프로연산', sub: '초등 수학 라이브 서비스', period: '2021.06 - 2022.06', badge: 'LIVE', badgeColor: F,
      desc: 'SKT ZEM 기본앱에 선정된 초등 수학 앱에서 문제 자동 생성과 연산 스테이지를 맡았고 제 스테이지가 사내 우수 스테이지로 뽑혔습니다.',
      stack: ['Unity', 'C#', 'UGUI', 'UniRx'],
      points: ['분수 도메인 타입 (연산, 약분, 채점)', '미로 생성과 A* 탐색', '자체 Tween 라이브러리'],
      url: '/projects/math-master/', play: '/play/maze/' },

    { label: 'spody', meta: '20.01', name: 'SPODY', sub: 'XR 유아 교육', period: '2020.01 - 2021.06', badge: 'SOLO', badgeColor: I,
      desc: '회사의 유일한 개발자로 시작한 XR 유아 교육 시스템에서 교육 모듈 25개 이상을 만들어 유치원, 공공기관, 인도네시아에 공급했습니다.',
      stack: ['Unity', 'C#', 'OpenCV', 'Kinect', 'ASTRA'],
      points: ['OpenCV 자동 캘리브레이션', '25개 이상 모듈 양산', '공공기관 납품, 인도네시아 수출'],
      url: '/projects/spody/', play: '/play/spody/' },

    { label: 'ruby', meta: '19.09', name: '루비의 모험', sub: '3D 액션 RPG', period: '2019.09 - 2019.11', badge: 'AWARD', badgeColor: L,
      desc: '기획부터 레벨 디자인까지 혼자 3개월에 끝까지 완성한 3D 액션 RPG로, 졸업작품전시 우수상을 받고 졸업생 대표 4인으로 발표했습니다.',
      stack: ['Unity', 'C#', 'NavMesh', 'Timeline'],
      points: ['5-state FSM 플레이어 컨트롤러', '콤보 전투와 스킬 3종', 'NavMesh AI, ScriptableObject 인벤토리'],
      url: '/projects/ruby-adventure/', play: '/play/ruby/' },

    { label: 'ieum', meta: '26.03', name: '이음작명소', sub: '신생아 작명 웹서비스', period: '2026.03 - 현재', badge: 'LIVE', badgeColor: F,
      desc: '훈민정음 해례본의 원리로 이름을 짓고 그 근거를 보여주는 작명 서비스입니다.',
      stack: ['Next.js', 'React', '.NET', 'TypeScript', 'PostgreSQL'],
      points: ['같은 정보에는 언제나 같은 결과', '결제, 온보딩, 운영'],
      url: 'https://ieum-name.kr' },

    { label: 'peekar', meta: '26.04', name: 'PEEKAR', sub: 'WebAR 갤러리 플랫폼', period: '2026.04 - 현재', badge: 'B2B', badgeColor: L,
      desc: '작품을 카메라로 비추면 등록된 영상이 겹쳐 재생되는 앱 설치 없는 WebAR 갤러리입니다.',
      stack: ['Next.js', 'Supabase', 'MindAR.js', 'WebAR', 'TypeScript'],
      points: ['MindAR 이미지 트래킹', '작품과 영상을 등록하는 CMS', 'QR로 바로 여는 모바일 AR 뷰어'],
      url: 'https://peekar.kr' },
];

// 경력. 홈 목록에서는 회사 줄이 되고 그 아래에 프로젝트가 들어간다.
export const JOBS: JobItem[] = [
    { label: 'Culturelit', meta: '26', company: 'Culturelit (컬처릿)', role: 'Unreal Engine Developer (선임)', period: '2026.08 - 2026.12', dur: '5M',
      desc: 'Unreal Engine을 커스터마이징해 공장 디지털 트윈을 만들었습니다. 개발 전반에 AI 코딩 도구를 썼습니다.',
      points: ['Factory Digital Twin'] },
    { label: 'VOYAGER', meta: '25-26', company: 'VOYAGER', role: 'Unity Client Engineer (서브 리드)', period: '2025.02 - 2026.04', dur: '1Y 3M',
      desc: '서브 리드로 실시간 소셜과 메타버스의 클라이언트 아키텍처를 설계했습니다.',
      points: ['ETERNA', 'REIW', 'IW Zombie'] },
    { label: 'VERS.', meta: '22-24', company: 'VERS.', role: 'Unity / Flutter / UE5 Client Developer', period: '2022.06 - 2024.12', dur: '2Y 7M',
      desc: 'Unity, Flutter, UE5로 지갑과 메타버스, 텔레그램 게임을 출시했습니다.',
      points: ['STELSI Wallet', 'STELSI', 'Frenzy Circle'] },
    { label: 'Math Master', meta: '21-22', company: 'Math Master', role: 'Unity Client Developer', period: '2021.06 - 2022.06', dur: '1Y 1M',
      desc: '초등 수학 게임을 개발해 SKT ZEM에 납품했습니다.',
      points: ['일프로연산'] },
    { label: 'VVR', meta: '20-21', company: 'VVR', role: 'Unity XR Developer (초기 1인)', period: '2020.01 - 2021.06', dur: '1Y 6M',
      desc: '초기 1인 개발자로 XR 유아 교육 콘텐츠를 제품으로 만들었습니다.',
      points: ['SPODY'] },
];

// 연락처. 목록 패널이 아니라 프로필 화면과 셸의 contact, open 명령이 쓴다.
export const CONTACTS: ContactItem[] = [
  { label: 'email', value: 'devenvy100@gmail.com', cta: '', note: '', url: 'mailto:devenvy100@gmail.com' },
  { label: 'github', value: 'github.com/pulppixel', cta: '', note: '', url: 'https://github.com/pulppixel' },
  { label: 'linkedin', value: 'in/hwankee-baik', cta: '', note: '', url: 'https://www.linkedin.com/in/hwankee-baik-272948266/' },
];

// 기존 스크린샷을 줄인 포스터. public/media/<label>.jpg
const POSTER = ['eterna', 'reiw', 'iw-zombie', 'frenzy-circle', 'stelsi-wallet', 'stelsi', 'nomads', 'math-master', 'spody', 'ruby'];
for (const it of PROJECTS) {
  if (!it.media && POSTER.indexOf(it.label) >= 0) it.media = { poster: '/media/' + it.label + '.jpg' };
}

export const PROJECT_COUNT = PROJECTS.length;
export const COMPANY_COUNT = JOBS.length;

// 홈 왼쪽 목록: 회사별로 묶는다. Bone Cloth 는 맨 위, 회사 밖 작업은 맨 아래 Personal 묶음.
const P = (l: string): ProjectItem => PROJECTS.filter((p) => p.label === l)[0];
const J = (l: string): JobItem => JOBS.filter((j) => j.label === l)[0];
const WORK: ListItem[] = [
  P('bone-cloth'),
  J('Culturelit'), P('digital-twin'),
  J('VOYAGER'), P('eterna'), P('reiw'), P('iw-zombie'),
  J('VERS.'), P('frenzy-circle'), P('stelsi'), P('stelsi-wallet'),
  J('Math Master'), P('math-master'),
  J('VVR'), P('spody'),
  { label: 'Personal', header: true }, P('nomads'), P('ruby'), P('ieum'), P('peekar'),
];

export const DATA: Panel[] = [
  { key: '1', title: 'Profile', kind: 'profile', items: [{ label: 'whoami' }] },
  { key: '2', title: 'Work', kind: 'work', items: WORK },
];

export const BOOT = [
  { t: '❯', m: 'pulppixel', c: C.white },
  { t: '·', m: 'opening repository ~/portfolio', c: '#908caa' },
  { t: '·', m: `loading refs: ${PROJECT_COUNT} projects, ${COMPANY_COUNT} companies`, c: '#908caa' },
  { t: 'ok', m: 'ready', c: C.foam },
];
