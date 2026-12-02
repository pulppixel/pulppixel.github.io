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

export type PanelKind = 'profile' | 'project' | 'job' | 'skill' | 'contact';
export interface Panel {
  key: string; title: string; kind: PanelKind;
  items: (ProfileItem | ProjectItem | JobItem | SkillItem | ContactItem)[];
}

const I = C.iris, G = C.gold, F = C.foam, L = C.love, R = C.rose;

export const DATA: Panel[] = [
  { key: '1', title: 'Profile', kind: 'profile', items: [{ label: 'whoami' }] },

  { key: '2', title: 'Projects', kind: 'project', items: [
    { label: 'digital-twin', meta: '26.08', name: 'Factory Digital Twin', sub: '언리얼 공장 디지털 트윈', period: '2026.08 - 2026.12', badge: 'UE5', badgeColor: R,
      desc: 'Unreal Engine을 커스터마이징해 공장의 CCTV, LiDAR, 작업 흐름을 시뮬레이션했습니다.',
      stack: ['Unreal Engine 5', 'MQTT'],
      points: ['CCTV, LiDAR 센서 시뮬레이션', '시나리오 블록으로 작업 흐름 구성', 'AI 학습용 합성 데이터 생성'],
      media: { poster: '/media/digital-twin.jpg', clip: '/media/digital-twin.mp4', pos: '100% 50%' } },

    { label: 'eterna', meta: '25.11', name: 'ETERNA', sub: '디스코드형 실시간 커뮤니티', period: '2025.11 - 2026.04', badge: 'ARCHITECT', badgeColor: I,
      desc: '커뮤니티 "아고라"의 소셜 기능 전체를 아키텍처 설계부터 단독으로 맡았습니다.',
      stack: ['Unity', 'C#', 'R3', 'UniTask', 'Tencent IM', 'FlatBuffers'],
      points: ['Service / Repository / State 3계층 아키텍처', '아고라 생성, 알림, 검색, 권한', '크로스플랫폼 STT, 한글 조합 InputField'],
      url: '/projects/eterna/' },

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

    { label: 'reiw', meta: '25.06', name: 'REIW', sub: '3D 메타버스', period: '2025.06 - 2025.11', badge: 'SUB-LEAD', badgeColor: F,
      desc: '메타버스 규모에 맞춰 채팅과 친구 시스템을 다시 설계했습니다.',
      stack: ['Unity', 'C#', 'R3', 'UniTask', 'DOTween'],
      points: ['채팅, 친구 시스템 재설계', '6면 스냅 하우징 (Undo/Redo)', 'NPC 퀘스트, DataTable 에디터 툴'],
      url: '/projects/reiw/' },

    { label: 'iw-zombie', meta: '25.02', name: 'IW Zombie', sub: '팀 서바이벌', period: '2025.02 - 2025.06', badge: 'TEAM', badgeColor: F,
      desc: '일본 출시를 목표로 한 팀 서바이벌 게임의 5단계 게임 루프를 구현했습니다.',
      stack: ['Unity', 'C#', 'Tencent IM', 'DOTween'],
      points: ['서버 FSM 기반 게임 루프', 'Tencent IM 채팅 도입', '3D 사운드 풀링, 디버그 치트'],
      url: '/projects/iw-zombie/' },

    { label: 'nine-to-six', meta: '24.06', name: 'Nine to Six', sub: '텔레그램 미니게임 (Frenzy Circle)', period: '2024.06 - 2024.10', badge: 'WEBGL', badgeColor: F,
      desc: 'TON 생태계를 겨냥한 텔레그램 WebGL 미니게임을 처음부터 설계했습니다.',
      stack: ['Unity', 'C#', 'WebGL'],
      points: ['텔레그램 계정 로그인 (.jslib)', '일간, 주간, 월간 랭킹', 'WebGL 빌드 최적화'],
      url: '/projects/frenzy-circle/', play: '/play/ninetosix/' },

    { label: 'stelsi-wallet', meta: '23.02', name: 'STELSI Wallet', sub: '이더리움 HD 지갑', period: '2023.02 - 2023.08', badge: 'SOLO', badgeColor: I,
      desc: 'Flutter 전환을 제안해 채택시키고 이더리움 지갑을 혼자 개발해 양대 스토어에 출시했습니다.',
      stack: ['Flutter', 'Dart', 'Riverpod', 'web3dart', 'BIP39/44'],
      points: ['MVP 비교로 Flutter 전환 결정', 'BIP39/44 HD 지갑, ERC-20, NFT', 'SecureStorage 암호화'],
      url: '/projects/stelsi-wallet/' },

    { label: 'stelsi', meta: '23.08', name: 'STELSI', sub: 'UE5 메타버스', period: '2023.08 - 2024.12', badge: 'UE5', badgeColor: R,
      desc: 'UE5 메타버스의 인게임 영상 재생과 360 파노라마 촬영 툴을 만들었습니다.',
      stack: ['Unreal Engine 5', 'C++', 'Bink2'],
      points: ['Bink2 인게임 영상 재생', '큐브맵 6면을 360 파노라마로 바꾸는 촬영 툴', '외주 개발사 일정, 품질 관리'],
      url: '/projects/stelsi/' },

    { label: 'nomads', meta: '23.06', name: 'Nomads Planet', sub: '멀티플레이어 메타버스', period: '2023.06 - 2023.09', badge: 'AWARD', badgeColor: L,
      desc: '매치메이킹부터 Dedicated Server까지 혼자 구축한 멀티플레이어 차량 메타버스입니다.',
      stack: ['Unity', 'C#', 'Netcode', 'Vivox'],
      points: ['K-메타버스 경진대회 장려상', 'Matchmaker, Backfill 직접 구현', 'NPC 교통 FSM, 실시간 리더보드'],
      url: '/projects/nomads-planet/', play: '/play/nomads/' },

    { label: 'math-master', meta: '21.06', name: 'Math Master', sub: '초등 수학 라이브 서비스', period: '2021.06 - 2022.06', badge: 'LIVE', badgeColor: F,
      desc: 'SKT ZEM 기본앱에 선정된 초등 수학 서비스입니다.',
      stack: ['Unity', 'C#', 'UGUI', 'UniRx'],
      points: ['분수 도메인 타입 (연산, 약분, 채점)', '미로 생성과 A* 탐색', '자체 Tween 라이브러리'],
      url: '/projects/math-master/', play: '/play/maze/' },

    { label: 'spody', meta: '20.01', name: 'SPODY', sub: 'XR 유아 교육', period: '2020.01 - 2021.06', badge: 'SOLO', badgeColor: I,
      desc: '깊이 센서로 바닥 투사면의 터치를 인식하는 XR 유아 교육 콘텐츠입니다.',
      stack: ['Unity', 'C#', 'OpenCV', 'Kinect', 'ASTRA'],
      points: ['OpenCV 자동 캘리브레이션', '25개 이상 모듈 양산', '공공기관 납품, 인도네시아 수출'],
      url: '/projects/spody/', play: '/play/spody/' },

    { label: 'ruby', meta: '19.09', name: '루비의 모험', sub: '3D 액션 RPG', period: '2019.09 - 2019.11', badge: 'AWARD', badgeColor: L,
      desc: '혼자 만든 졸업작품으로 졸업전시 우수상을 받았습니다.',
      stack: ['Unity', 'C#', 'NavMesh', 'Timeline'],
      points: ['5-state FSM 플레이어 컨트롤러', '콤보 전투와 스킬 3종', 'NavMesh AI, ScriptableObject 인벤토리'],
      url: '/projects/ruby-adventure/', play: '/play/ruby/' },
  ] },

  { key: '3', title: 'Experience', kind: 'job', items: [
    { label: 'Culturelit', meta: '26', company: 'Culturelit (컬처릿)', role: 'Unreal Engine Developer (선임)', period: '2026.08 - 2026.12', dur: '5M',
      desc: 'Unreal Engine을 커스터마이징해 공장 디지털 트윈을 만들었습니다. 개발 전반에 AI 코딩 도구를 썼습니다.',
      points: ['Factory Digital Twin'] },
    { label: 'VOYAGER', meta: '25-26', company: 'VOYAGER', role: 'Unity Client Engineer (서브 리드)', period: '2025.02 - 2026.04', dur: '1Y 3M',
      desc: '서브 리드로 실시간 소셜과 메타버스의 클라이언트 아키텍처를 설계했습니다.',
      points: ['ETERNA', 'REIW', 'IW Zombie'] },
    { label: 'VERS.', meta: '22-24', company: 'VERS.', role: 'Unity / Flutter / UE5 Client Developer', period: '2022.06 - 2024.12', dur: '2Y 7M',
      desc: 'Unity, Flutter, UE5로 지갑과 메타버스, 텔레그램 게임을 출시했습니다.',
      points: ['STELSI Wallet', 'STELSI', 'Nine to Six'] },
    { label: 'Math Master', meta: '21-22', company: 'Math Master', role: 'Unity Client Developer', period: '2021.06 - 2022.06', dur: '1Y 1M',
      desc: '초등 수학 게임을 개발해 SKT ZEM에 납품했습니다.',
      points: ['일프로연산'] },
    { label: 'VVR', meta: '20-21', company: 'VVR', role: 'Unity XR Developer (초기 1인)', period: '2020.01 - 2021.06', dur: '1Y 6M',
      desc: '초기 1인 개발자로 XR 유아 교육 콘텐츠를 제품으로 만들었습니다.',
      points: ['SPODY'] },
  ] },

  { key: '4', title: 'Skills', kind: 'skill', items: [
    { label: 'engine', title: 'Engine & Language', sub: '주력 엔진과 언어',
      rows: [{ k: 'Unity (C#)', v: '6Y, main' }, { k: 'Unreal Engine 5 (C++)', v: 'shipped' }, { k: 'Godot 4 (.NET/GDScript)', v: 'current' }, { k: 'Flutter (Dart)', v: 'shipped' }] },
    { label: 'architecture', title: 'Architecture & Network', sub: '클라이언트 설계와 실시간 네트워크',
      rows: [{ k: 'Service / Repository / State', v: 'pattern' }, { k: 'VContainer, R3, UniTask', v: 'DI / Rx' }, { k: 'Netcode (NGO), Tencent IM', v: 'realtime' }, { k: 'FlatBuffers, gRPC, LiteNetLib', v: 'transport' }] },
    { label: 'web-tools', title: 'Web & Workflow', sub: '웹 스택과 개발 워크플로',
      rows: [{ k: 'Next.js, React, TypeScript', v: 'web' }, { k: 'Supabase, ASP.NET, PostgreSQL', v: 'backend' }, { k: 'Git (Flow, Submodule)', v: 'vcs' }, { k: 'Claude Code', v: 'ai' }, { k: 'WebGL, UaaL, Native Bridge', v: 'embed' }] },
  ] },

  { key: '5', title: 'Contact', kind: 'contact', items: [
    { label: 'email', value: 'devenvy100@gmail.com', cta: '메일 보내기', note: '가장 빠르게 답하는 채널입니다.', url: 'mailto:devenvy100@gmail.com' },
    { label: 'github', value: 'github.com/pulppixel', cta: 'GitHub 열기', note: '작업물을 공개해 두었습니다.', url: 'https://github.com/pulppixel' },
    { label: 'linkedin', value: 'in/hwankee-baik', cta: 'LinkedIn 열기', note: '경력을 시간순으로 정리해 두었습니다.', url: 'https://www.linkedin.com/in/hwankee-baik-272948266/' },
  ] },
];

// 기존 스크린샷을 줄인 포스터. public/media/<label>.jpg
const POSTER = ['eterna', 'reiw', 'iw-zombie', 'nine-to-six', 'stelsi-wallet', 'stelsi', 'nomads', 'math-master', 'spody', 'ruby'];
for (const it of DATA[1].items as ProjectItem[]) {
  if (!it.media && POSTER.indexOf(it.label) >= 0) it.media = { poster: '/media/' + it.label + '.jpg' };
}

export const PROJECT_COUNT = DATA[1].items.length;
export const COMPANY_COUNT = DATA[2].items.length;

export const BOOT = [
  { t: '❯', m: 'pulppixel', c: C.white },
  { t: '·', m: 'opening repository ~/portfolio', c: '#908caa' },
  { t: '·', m: `loading refs: ${PROJECT_COUNT} projects, ${COMPANY_COUNT} companies`, c: '#908caa' },
  { t: 'ok', m: 'ready', c: C.foam },
];
