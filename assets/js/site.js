/* =========================================================
   豆绿集 · Douluji — Shared site JS
   - Top nav injection & active state
   - SVG icon library (lucide-style, inline)
   - Mock data (artworks, comics, artists, community)
   - LocalStorage helpers (likes, bookmarks, history)
   - Toast helper
   ========================================================= */

(function (global) {
  'use strict';

  // ---------- SVG icon library (lucide subset) ----------
  const ICONS = {
    'bean': '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M12 3c-3 0-5 2-5 4.5 0 1.5.5 2.5 1 3.2-.5.3-1 .8-1 1.6 0 1 .5 1.7 1.2 2.1-.2.4-.3.8-.3 1.3 0 2 1.8 3.6 4.1 3.6s4.1-1.6 4.1-3.6c0-.5-.1-.9-.3-1.3.7-.4 1.2-1.1 1.2-2.1 0-.8-.5-1.3-1-1.6.5-.7 1-1.7 1-3.2C17 5 15 3 12 3z"/><circle cx="10" cy="8" r=".7" fill="#FBF7EC"/><circle cx="14" cy="8" r=".7" fill="#FBF7EC"/></svg>',
    'scroll': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M19 17V5a2 2 0 0 0-2-2H4"/><path d="M19 17a2 2 0 0 1-2 2H7"/><path d="M7 19a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2"/><path d="M3 5v14a2 2 0 0 0 2 2"/><path d="M11 8h5"/><path d="M11 12h5"/></svg>',
    'palette': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10a2.5 2.5 0 0 0 2.5-2.5c0-.7-.3-1.3-.7-1.7-.4-.4-.7-1-.7-1.7a2.5 2.5 0 0 1 2.5-2.5H17c2.8 0 5-2.2 5-5 0-4.4-4.5-8-10-8z"/></svg>',
    'book-open': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
    'image': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/></svg>',
    'heart': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.5-1.4 3-3.3 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.2 1.5 4.1 3 5.5l7 7Z"/></svg>',
    'bookmark': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>',
    'comment': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    'eye': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    'upload': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
    'shield': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
    'sparkles': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/></svg>',
    'flame': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2.5-1.3-4 .5 0 1.3 0 2.3.5 1.4.7 2 2 2 3.5 0 1.5-.5 2.5-1 3 1.5 0 3-1.5 3-4 0-3-3-5.5-3-8 0 0-2 3-4 5.5-1.6 2-2.5 3.5-2.5 5 0 1.5.5 2 1 2.5z"/></svg>',
    'trending': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>',
    'search': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    'arrow-right': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>',
    'chevron-left': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>',
    'chevron-right': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>',
    'menu': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg>',
    'check': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    'x': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    'alert': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    'info': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
    'crown': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zM5 21h14"/></svg>',
    'message-circle': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',
    'user': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    'clock': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    'layers': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    'tag': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41 13.41 20.59a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>',
    'wand': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4V2"/><path d="M15 16v-2"/><path d="M8 9h2"/><path d="M20 9h2"/><path d="M17.8 11.8 19 13"/><path d="M15 9h0"/><path d="M17.8 6.2 19 5"/><path d="m3 21 9-9"/><path d="M12.2 6.2 11 5"/></svg>',
    'compass': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
  };

  function icon(name, size) {
    const raw = ICONS[name] || '';
    if (!size) return raw;
    return raw.replace('<svg ', `<svg width="${size}" height="${size}" `);
  }

  // ---------- Top nav injection ----------
  const NAV_ITEMS = [
    { href: 'index.html',     label: '首页',   match: 'index' },
    { href: 'character.html', label: '鹿野',   match: 'character' },
    { href: 'gallery.html',   label: '同人画廊', match: 'gallery' },
    { href: 'comics.html',    label: '同人漫画', match: 'comics' },
    { href: 'community.html', label: '江湖茶馆', match: 'community' },
  ];

  function getPageKey() {
    const path = location.pathname.split('/').pop() || 'index.html';
    return path.replace('.html', '') || 'index';
  }

  function renderTopbar(activeKey) {
    const items = NAV_ITEMS.map(it => {
      const active = it.match === activeKey ? ' active' : '';
      return `<a href="${it.href}" class="${active.trim()}">${it.label}</a>`;
    }).join('');
    return `
      <header class="topbar">
        <div class="topbar-inner">
          <a class="brand" href="index.html">
            <span class="brand-mark" aria-hidden="true">${icon('bean')}</span>
            <span class="brand-name">
              <span>豆绿集</span>
              <small>DOULUJI · 鹿野迷的园子</small>
            </span>
          </a>
          <nav class="nav">${items}</nav>
          <div class="topbar-actions">
            <a class="btn btn-ghost" href="community.html">${icon('search')}<span class="hide-sm">搜索</span></a>
            <a class="btn btn-primary" href="create.html">${icon('upload')}<span>投个稿</span></a>
          </div>
        </div>
      </header>
    `;
  }

  function renderFooter() {
    return `
      <footer class="footer">
        <div class="container">
          <div class="footer-grid">
            <div>
              <div class="brand" style="color:var(--paper-100);margin-bottom:14px;">
                <span class="brand-mark">${icon('bean')}</span>
                <span class="brand-name"><span>豆绿集</span><small>DOULUJI</small></span>
              </div>
              <p style="font-size:13px;line-height:1.7;color:var(--ink-300);max-width:38ch;">
                面向《罗小黑战记》鹿野粉丝的同人创作园地。投稿、连载、收藏、AI 辅助审核，
                把每一次心动都收进豆绿的集子里。
              </p>
            </div>
            <div>
              <h5>逛园子</h5>
              <a href="character.html">认识鹿野</a>
              <a href="gallery.html">同人画廊</a>
              <a href="comics.html">同人漫画</a>
              <a href="community.html">江湖茶馆</a>
            </div>
            <div>
              <h5>动手做</h5>
              <a href="create.html">投稿作品</a>
              <a href="create.html#comic">发布漫画</a>
              <a href="community.html#events">线上活动</a>
              <a href="community.html#guideline">社区公约</a>
            </div>
            <div>
              <h5>关于</h5>
              <a href="#">关于豆绿集</a>
              <a href="#">编辑团队</a>
              <a href="#">商务合作</a>
              <a href="#">联系站长</a>
            </div>
          </div>
          <div class="footer-bottom">
            <div>
              <span>© 2026 豆绿集 · Douluji</span>
              <span style="margin:0 12px;color:var(--ink-600)">·</span>
              <span>本站为粉丝自发组织，与原作者及官方无隶属关系</span>
            </div>
            <p class="disclaimer">
              本站所有作品版权归原作者所有。罗小黑战记及其角色版权归原作者 MTJJ 与寒木春华所有。
              同人作品遵循原作方相关版权规定。
            </p>
          </div>
        </div>
      </footer>
    `;
  }

  function mountChrome() {
    const key = getPageKey();
    const bar = document.getElementById('topbar');
    if (bar) bar.outerHTML = renderTopbar(key);
    const foot = document.getElementById('footer');
    if (foot) foot.outerHTML = renderFooter();
  }

  // ---------- Mock data ----------
  const MOCK_ARTISTS = [
    { id: 'a1', name: '鹿鸣野',   handle: '@lumingye',   bio: '卷轴上的宁静主义者，擅古风。' },
    { id: 'a2', name: '豆绿小匠', handle: '@douluart',   bio: '一勺豆绿，半卷禅意。' },
    { id: 'a3', name: '砖瓦生',   handle: '@zhuanwasheng', bio: '专攻背景与场景。' },
    { id: 'a4', name: '罗府客',   handle: '@luofuke',    bio: '为鹿野写十万字。' },
    { id: 'a5', name: '青鸾',     handle: '@qingluan',   bio: '人物动态，灵气研究。' },
    { id: 'a6', name: '朱砂笔',   handle: '@zhushabi',   bio: '上色控，色调高级。' },
    { id: 'a7', name: '一杯茶',   handle: '@yibeicha',   bio: 'Q 版小剧场。' },
    { id: 'a8', name: '南山客',   handle: '@nanshanke',  bio: '仿水墨，研究中。' },
  ];

  // 主题色（用于占位画的"鹿野"氛围色）
  const PALETTES = [
    { bg: '#E8DCC4', ink: '#3A332B', accent: '#7A8D55', spirit: '#8FA876' },
    { bg: '#D4DCC8', ink: '#2F3A22', accent: '#5E6F40', spirit: '#ADBC85' },
    { bg: '#C7C2B5', ink: '#1F1A14', accent: '#465430', spirit: '#94A56C' },
    { bg: '#F5EFE0', ink: '#5A4F40', accent: '#C8553D', spirit: '#8FA876' },
    { bg: '#B8AC93', ink: '#1F1A14', accent: '#7A8D55', spirit: '#E2E8D2' },
    { bg: '#DDD0B0', ink: '#2A2520', accent: '#A8432F', spirit: '#C9D3A6' },
  ];

  // 16 件同人画作（使用真实 AI 合成图）
  // image 字段指向 assets/artworks/optimized/luye_XX.jpg
  // aspect 用于 masonry 瀑布流的高度
  const MOCK_ARTWORKS = [
    { id: 'w1',  title: '卷中鹿野',         artist: 'a1', image: 'luye_01.jpg', aspect: 'tall',  tags: ['古风', '卷轴', '静物', '豆绿灵气'], likes: 1248, bookmarks: 364, comments: 52, prompt: '一卷半摊的古书，鹿野侧坐翻阅，豆绿小灵停于纸端' },
    { id: 'w2',  title: '雪窗侧影',         artist: 'a2', image: 'luye_02.jpg', aspect: 'tall',  tags: ['雪', '古风', '治愈', '夜景'],         likes: 2156, bookmarks: 612, comments: 88, prompt: '窗边看雪的侧影，豆绿灵在窗棂打盹' },
    { id: 'w3',  title: '寺中静读',         artist: 'a3', image: 'luye_03.jpg', aspect: 'wide',  tags: ['古风', '建筑', '氛围'],                likes: 892,  bookmarks: 245, comments: 31, prompt: '寺庙庭院中的静读时光' },
    { id: 'w4',  title: '山行图',           artist: 'a4', image: 'luye_04.jpg', aspect: 'wide',  tags: ['古风', '山水', '治愈'],                likes: 1580, bookmarks: 410, comments: 67, prompt: '老村山行图，卷轴山水长卷' },
    { id: 'w5',  title: '肩上小灵',         artist: 'a5', image: 'luye_05.jpg', aspect: 'sq',    tags: ['肖像', '古风'],                       likes: 1024, bookmarks: 502, comments: 89, prompt: '肩上蹲着一只豆绿灵的肖像' },
    { id: 'w6',  title: '井边卷读',         artist: 'a6', image: 'luye_06.jpg', aspect: 'tall',  tags: ['古风', '夜景', '建筑'],                likes: 754,  bookmarks: 198, comments: 28, prompt: '古井边的卷读时光，黄昏' },
    { id: 'w7',  title: '廊下与猫',         artist: 'a7', image: 'luye_07.jpg', aspect: 'wide',  tags: ['治愈', '夜景', '猫'],                   likes: 1342, bookmarks: 367, comments: 78, prompt: '廊下与黑猫看星，豆绿灵满天飞' },
    { id: 'w8',  title: '书屋微光',         artist: 'a8', image: 'luye_08.jpg', aspect: 'wide',  tags: ['古风', '建筑', '氛围'],                likes: 612,  bookmarks: 156, comments: 22, prompt: '书屋尽头的一点光' },
    { id: 'w9',  title: '雨桥行',           artist: 'a1', image: 'luye_09.jpg', aspect: 'tall',  tags: ['古风', '雨', '治愈'],                  likes: 1456, bookmarks: 421, comments: 56, prompt: '雨中石桥撑伞而行，豆绿灵藏伞下' },
    { id: 'w10', title: '一盏茶',           artist: 'a2', image: 'luye_10.jpg', aspect: 'sq',    tags: ['静物', '治愈'],                       likes: 432,  bookmarks: 89,  comments: 12, prompt: '一盏茶，半卷书，一只小灵' },
    { id: 'w11', title: '树下翻书',         artist: 'a5', image: 'luye_11.jpg', aspect: 'wide',  tags: ['古风', '树木', '治愈'],                likes: 1876, bookmarks: 845, comments: 102, prompt: '老树下翻书，小灵环绕' },
    { id: 'w12', title: '望山',             artist: 'a6', image: 'luye_12.jpg', aspect: 'wide',  tags: ['古风', '山水', '治愈'],                likes: 968,  bookmarks: 245, comments: 41, prompt: '窗前望山，云海翻涌' },
    { id: 'w13', title: '案头一刻',         artist: 'a3', image: 'luye_13.jpg', aspect: 'tall',  tags: ['古风', '静物', '治愈'],                likes: 1245, bookmarks: 367, comments: 64, prompt: '案头书与烛，小灵持笔' },
    { id: 'w14', title: '雪夜同坐',         artist: 'a4', image: 'luye_14.jpg', aspect: 'wide',  tags: ['雪', '古风', 'CP', '治愈'],           likes: 2104, bookmarks: 612, comments: 134, prompt: '雪夜同坐，黑猫与灯笼' },
    { id: 'w15', title: '池边喂灵',         artist: 'a7', image: 'luye_15.jpg', aspect: 'sq',    tags: ['治愈', '日常'],                       likes: 524,  bookmarks: 134, comments: 18, prompt: '池边喂豆绿灵吃月饼' },
    { id: 'w16', title: '古卷灵涌',         artist: 'a8', image: 'luye_16.jpg', aspect: 'tall',  tags: ['古风', '夜景', '氛围'],                likes: 1680, bookmarks: 720, comments: 95, prompt: '古卷展开，灵气涌现' },
  ];

  // 6 部同人漫画（占位）
  const MOCK_COMICS = [
    { id: 'c1', title: '《鹿野·卷一》',         artist: 'a1', cover: 'luye_01.jpg', pages: 24, likes: 4582, bookmarks: 1820, comments: 312, tags: ['长篇', '古风', '治愈', '连载中'], summary: '一个冬日，鹿野在破庙里捡到一只走失的豆绿灵。' },
    { id: 'c2', title: '《砖墙夜话》',         artist: 'a4', cover: 'luye_06.jpg', pages: 12, likes: 2154, bookmarks: 745,  comments: 168, tags: ['短篇', '氛围', '考据'],         summary: '雨夜鹿野与无限夜谈古灵往事。' },
    { id: 'c3', title: '《猫与豆绿》',         artist: 'a7', cover: 'luye_07.jpg', pages: 8,  likes: 1456, bookmarks: 502,  comments: 89,  tags: ['Q版', '日常', '完结'],         summary: '罗小黑的吐槽日记，鹿野出没。' },
    { id: 'c4', title: '《灵气测绘》',         artist: 'a6', cover: 'luye_11.jpg', pages: 18, likes: 982,  bookmarks: 612,  comments: 124, tags: ['研究', '设定', '图鉴'],         summary: '关于豆绿灵气的可视化研究笔记。' },
    { id: 'c5', title: '《鹿野小传》',         artist: 'a8', cover: 'luye_14.jpg', pages: 32, likes: 3120, bookmarks: 1245, comments: 245, tags: ['长篇', '人物向', '连载中'],     summary: '从少年时起的鹿野，第一次睁开眼看见世界。' },
    { id: 'c6', title: '《茶与卷》',           artist: 'a2', cover: 'luye_10.jpg', pages: 6,  likes: 712,  bookmarks: 234,  comments: 42,  tags: ['短篇', '治愈', '完结'],         summary: '一个关于茶与卷轴的下午。' },
  ];

  // 社区动态
  const MOCK_FEED = [
    { kind: 'art',  who: 'a1', what: '投递了新作品', target: 'w1',  time: '12 分钟前' },
    { kind: 'comic',who: 'a4', what: '更新了连载', target: 'c1',  time: '1 小时前', meta: '第 25 话 · 卷中拾忆' },
    { kind: 'art',  who: 'a6', what: '投递了图鉴', target: 'w12', time: '3 小时前' },
    { kind: 'col',  who: 'a2', what: '创建了收藏夹', target: '鹿野的茶', time: '5 小时前', meta: '12 件作品' },
    { kind: 'comment', who: 'a8', what: '评论了', target: 'w4', time: '今天 09:24', meta: '"雨后砖墙的氛围拿捏得真准..."' },
    { kind: 'art',  who: 'a5', what: '投递了新作品', target: 'w11', time: '昨天 21:08' },
    { kind: 'comic',who: 'a8', what: '更新了连载', target: 'c5',  time: '昨天 18:30', meta: '第 9 话 · 第一次远行' },
  ];

  // 排行榜
  const MOCK_RANK = {
    daily:   ['w8', 'w12', 'w4', 'w14', 'w11', 'w1', 'w2', 'w10'],
    weekly:  ['w1', 'w8', 'w12', 'w4', 'w14', 'w6', 'w11', 'w7'],
    monthly: ['w8', 'w12', 'w4', 'w14', 'w6', 'w1', 'w11', 'w5'],
  };

  // 角色信息（鹿野） — 依据《罗小黑战记2》（MTJJ / 寒木春华 2025-07-18）
  const MOCK_CHARACTER = {
    name: '鹿野',
    en: 'Luye',
    series: '罗小黑战记',
    debut: '《罗小黑战记2》剧场版（2025） / TV 动画',
    role: '妖灵会馆 · 精英执行者 / 师姐',
    species: '妖精（人形）',
    companions: ['无限（师父）', '罗小黑（师弟）'],
    residence: '妖灵会馆 · 任务中 / 流动江湖',
    palette: {
      primary:   '#7A8D55',
      accent:    '#5E6F40',
      paper:     '#F5EFE0',
      spirit:    '#ADBC85',
      cinnabar:  '#C8553D',
    },
    tags: ['银发', '冰蓝眼', '冷峻', '中式短打', '执行者', '师姐'],
    shortBio: '银发冰蓝眼的冷面执行者——无限的首徒，小黑的师姐。从幸存者成长为守护和平的尖兵。',
    lore: [
      { title: '少年时',     body: '她原本与小伙伴生活在和平的村落，一场战争夺走朋友与师父，只剩她一人。' },
      { title: '被无限救下', body: '无限在战后废墟中将她救出，带回和平地。她起初抗拒一切、与人冲突不断。' },
      { title: '拜师无限',   body: '她主动收拾小包袱找上无限，以严酷的修炼和格斗把 PTSD 熬过去。' },
      { title: '出师之后',   body: '加入妖灵会馆成为精英执行者，寡言冷峻，看似铁面，背后藏着对师父的别扭与柔软。' },
    ],
    powers: [
      { name: '执行者素质',   desc: '妖灵会馆最高级别的执行者，身手与判断力顶尖。', tier: 5 },
      { name: '灵质格斗',     desc: '传统功夫底子融合灵气运用，冷静时几乎无破绽。', tier: 5 },
      { name: '洞察力',       desc: '对情绪与意图极度敏感，常以"冷"化解他人的冲动。', tier: 4 },
      { name: '临场决断',     desc: '为引出幕后黑手敢于把自己当棋子，有极强的大局观。', tier: 5 },
    ],
    fanSettings: [
      { title: '师徒别扭线', body: '出师后她很少主动找无限，两人之间是不说出口的在意。' },
      { title: '护弟狂魔',   body: '嘴上嫌小黑麻烦，行动上比谁都先护他。' },
      { title: '和平守护者', body: '她活下来不只是为了自己，是为了让"战争不再发生"。' },
    ],
  };

  // ---------- LocalStorage ----------
  const LS_KEY = 'douluji:user:v1';
  function readLS() {
    try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}'); }
    catch (e) { return {}; }
  }
  function writeLS(data) {
    try { localStorage.setItem(LS_KEY, JSON.stringify({ ...readLS(), ...data })); }
    catch (e) { /* ignore */ }
  }
  const user = {
    isLiked:    (id) => !!(readLS().likes || {})[id],
    isBookmarked:(id) => !!(readLS().bookmarks || {})[id],
    toggleLike: function (id) {
      const data = readLS();
      const likes = { ...(data.likes || {}) };
      likes[id] = !likes[id];
      writeLS({ likes });
      return likes[id];
    },
    toggleBookmark: function (id) {
      const data = readLS();
      const bk = { ...(data.bookmarks || {}) };
      bk[id] = !bk[id];
      writeLS({ bookmarks: bk });
      return bk[id];
    },
    uploadHistory: () => readLS().uploads || [],
    addUpload: function (item) {
      const data = readLS();
      const uploads = [item, ...(data.uploads || [])].slice(0, 20);
      writeLS({ uploads });
      return uploads;
    },
  };

  // ---------- Toast ----------
  function ensureToastHost() {
    let host = document.querySelector('.toast-host');
    if (!host) {
      host = document.createElement('div');
      host.className = 'toast-host';
      document.body.appendChild(host);
    }
    return host;
  }
  function toast(message, type) {
    const host = ensureToastHost();
    const el = document.createElement('div');
    el.className = 'toast' + (type ? ' ' + type : '');
    el.innerHTML = (type === 'pass' ? icon('check') : type === 'warn' ? icon('alert') : type === 'deny' ? icon('x') : icon('info')) + `<span>${message}</span>`;
    host.appendChild(el);
    setTimeout(() => {
      el.style.transition = 'opacity .25s, transform .25s';
      el.style.opacity = '0';
      el.style.transform = 'translateY(20px)';
      setTimeout(() => el.remove(), 260);
    }, 3000);
  }

  // ---------- Artwork renderer (real image with SVG fallback) ----------
  // 如果 art 有 image 字段，返回 <img>；否则回退到 SVG 占位
  const IMG_BASE = 'assets/artworks/';
  function mockArtworkSVG(art, palette) {
    // 真实图片优先
    if (art && art.image) {
      return `<img src="${IMG_BASE}${art.image}" alt="${art.title || ''}" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block;" />`;
    }
    // 兼容：把 URL 形态的 art 也认作图片
    if (art && art.url) {
      return `<img src="${art.url}" alt="${art.title || ''}" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block;" />`;
    }
    // 没有 image 字段 → SVG 占位
    return mockArtworkSVGOnly(art, palette);
  }
  // 纯 SVG 占位（旧版本，作为后备）
  function mockArtworkSVGOnly(art, palette) {
    const p = palette || PALETTES[Math.abs(hash(art.id)) % PALETTES.length];
    const seed = hash(art.id);
    // 一些随机化的视觉元素
    const w = 100, h = 100;
    const spiritX = 20 + (seed % 30);
    const spiritY = 25 + ((seed >> 3) % 30);
    const hasScroll = (seed & 1) === 1;
    const hasCinnabar = (seed & 2) === 2;
    return `
      <svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;display:block;background:${p.bg}">
        <defs>
          <pattern id="brick-${art.id}" x="0" y="0" width="20" height="10" patternUnits="userSpaceOnUse">
            <path d="M0 10 L20 10 M10 0 L10 10 M0 5 L10 5 M20 5 L10 5" fill="none" stroke="${p.ink}" stroke-width="0.18" opacity="0.25"/>
          </pattern>
          <linearGradient id="sky-${art.id}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="${p.bg}"/>
            <stop offset="1" stop-color="${shadeColor(p.bg, -8)}"/>
          </linearGradient>
          <radialGradient id="aura-${art.id}" cx="50%" cy="50%" r="50%">
            <stop offset="0" stop-color="${p.spirit}" stop-opacity="0.45"/>
            <stop offset="1" stop-color="${p.spirit}" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="${w}" height="${h}" fill="url(#sky-${art.id})"/>
        <rect width="${w}" height="${h}" fill="url(#brick-${art.id})"/>

        <!-- 卷轴 -->
        ${hasScroll ? `
        <g transform="translate(${w*0.5 - 18}, ${h*0.45}) rotate(-3)">
          <rect x="0" y="0" width="36" height="22" fill="${shadeColor(p.paper || '#F5EFE0', -2)}" stroke="${p.ink}" stroke-width="0.4" rx="1"/>
          <line x1="4" y1="5" x2="32" y2="5" stroke="${p.ink}" stroke-width="0.3" opacity="0.5"/>
          <line x1="4" y1="9" x2="28" y2="9" stroke="${p.ink}" stroke-width="0.3" opacity="0.5"/>
          <line x1="4" y1="13" x2="30" y2="13" stroke="${p.ink}" stroke-width="0.3" opacity="0.5"/>
          <line x1="4" y1="17" x2="22" y2="17" stroke="${p.ink}" stroke-width="0.3" opacity="0.5"/>
        </g>` : ''}

        <!-- 鹿野剪影 (极简) -->
        <g transform="translate(${w*0.36}, ${h*0.42})">
          <!-- 头 -->
          <ellipse cx="6" cy="0" rx="5" ry="6" fill="${p.ink}"/>
          <!-- 辫子 -->
          <path d="M 3 4 Q 0 10 -2 18" stroke="${p.ink}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
          <!-- 身 -->
          <path d="M 0 6 Q -4 16 -2 28 L 14 28 Q 16 16 12 6 Z" fill="${p.ink}"/>
          <!-- 袖子 -->
          <path d="M 0 10 Q -8 18 -10 30" stroke="${p.ink}" stroke-width="6" fill="none" stroke-linecap="round"/>
          <!-- 衣带 -->
          <line x1="-2" y1="14" x2="14" y2="14" stroke="${shadeColor(p.ink, 20)}" stroke-width="0.8"/>
          <line x1="-1" y1="18" x2="13" y2="18" stroke="${shadeColor(p.ink, 20)}" stroke-width="0.6"/>
        </g>

        <!-- 豆绿灵气 -->
        <g transform="translate(${spiritX}, ${spiritY})">
          <circle cx="0" cy="0" r="8" fill="url(#aura-${art.id})"/>
          <ellipse cx="0" cy="0" rx="3.5" ry="3" fill="${p.spirit}"/>
          <ellipse cx="-1" cy="-1" rx="0.7" ry="0.5" fill="${shadeColor(p.spirit, 30)}"/>
          <ellipse cx="1" cy="-0.5" rx="0.5" ry="0.4" fill="${shadeColor(p.spirit, 30)}"/>
        </g>

        <!-- 朱砂印章 -->
        ${hasCinnabar ? `
        <g transform="translate(${w-12}, ${h-12}) rotate(-4)">
          <rect x="0" y="0" width="6" height="6" fill="${p.cinnabar || '#C8553D'}" rx="0.5"/>
        </g>` : ''}

        <!-- 标题印章角落 -->
        <g transform="translate(4, 4)" opacity="0.6">
          <text x="0" y="8" font-family="serif" font-size="3" fill="${p.ink}">豆绿集</text>
        </g>
      </svg>
    `;
  }

  // 漫画页：返回真实封面图（用作单页"分镜"）
  function mockComicPanelSVG(art, panelIdx, totalPanels, palette) {
    // 优先用 comic 的 cover
    if (art && art.cover) {
      return `<img src="${IMG_BASE}${art.cover}" alt="${art.title || ''}" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block;" />`;
    }
    const p = palette || PALETTES[Math.abs(hash(art.id + panelIdx)) % PALETTES.length];
    const w = 80, h = 200;  // 条漫竖向
    return `
      <svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" style="width:100%;display:block;background:${p.bg}">
        <defs>
          <pattern id="cbrick-${art.id}-${panelIdx}" x="0" y="0" width="20" height="10" patternUnits="userSpaceOnUse">
            <path d="M0 10 L20 10 M10 0 L10 10" fill="none" stroke="${p.ink}" stroke-width="0.18" opacity="0.25"/>
          </pattern>
        </defs>
        <rect width="${w}" height="${h}" fill="${p.bg}"/>
        <rect width="${w}" height="${h}" fill="url(#cbrick-${art.id}-${panelIdx})"/>
        <g transform="translate(${w*0.35}, ${h*0.45})">
          <ellipse cx="0" cy="0" rx="5" ry="6" fill="${p.ink}"/>
          <path d="M -2 4 Q -5 14 -8 30" stroke="${p.ink}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
          <path d="M -4 6 Q -10 24 -10 50 L 12 50 Q 14 24 8 6 Z" fill="${p.ink}"/>
        </g>
        <g transform="translate(${w*0.7}, ${h*0.4})">
          <ellipse cx="0" cy="0" rx="3" ry="2.5" fill="${p.spirit}"/>
        </g>
        <text x="${w/2}" y="${h - 6}" font-family="serif" font-size="3.5" fill="${p.ink}" text-anchor="middle" opacity="0.6">${panelIdx + 1} / ${totalPanels}</text>
      </svg>
    `;
  }

  function hash(s) {
    let h = 0; for (let i = 0; i < s.length; i++) { h = (h << 5) - h + s.charCodeAt(i); h |= 0; }
    return h;
  }
  function shadeColor(hex, percent) {
    const c = hex.replace('#', '');
    const num = parseInt(c.length === 3 ? c.split('').map(x => x + x).join('') : c, 16);
    let r = (num >> 16) + Math.round(255 * (percent / 100));
    let g = ((num >> 8) & 0x00FF) + Math.round(255 * (percent / 100));
    let b = (num & 0x0000FF) + Math.round(255 * (percent / 100));
    r = Math.max(0, Math.min(255, r));
    g = Math.max(0, Math.min(255, g));
    b = Math.max(0, Math.min(255, b));
    return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
  }

  function getArtist(id) { return MOCK_ARTISTS.find(a => a.id === id); }
  function getArtwork(id) { return MOCK_ARTWORKS.find(a => a.id === id); }
  function getComic(id)  { return MOCK_COMICS.find(a => a.id === id); }
  function getPalette(id) {
    const seed = hash(id || 'x');
    return PALETTES[Math.abs(seed) % PALETTES.length];
  }

  // Expose
  global.DL = {
    ICONS, icon,
    MOCK_ARTISTS, MOCK_ARTWORKS, MOCK_COMICS, MOCK_FEED, MOCK_RANK, MOCK_CHARACTER, PALETTES,
    user, toast,
    mockArtworkSVG, mockComicPanelSVG,
    getArtist, getArtwork, getComic, getPalette,
    mountChrome,
  };
})(window);
