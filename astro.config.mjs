import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://pulppixel.github.io',
  integrations: [sitemap()],
  output: 'static',
  // 3D 월드는 archive/3d-world 브랜치로 보존. 외부에 퍼진 옛 링크는 홈으로 보낸다.
  redirects: {
    '/explore': '/',
    '/play/ninetosix': '/play/frenzy-circle/',
  },
});
