/* Nimbus — front-end controller */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const ICONS = {
  grid: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',
  'arrow-down': '<path d="M12 4v12m0 0l-5-5m5 5l5-5M5 20h14"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  check: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 12.2l2.4 2.4 4.6-4.8"/>',
  alert: '<path d="M12 4.8l8 13.7H4z"/><path d="M12 10v4m0 2.6v.4"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 00.34 1.87l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.7 1.7 0 00-1.87-.34 1.7 1.7 0 00-1.03 1.56V21a2 2 0 11-4 0v-.1A1.7 1.7 0 008.4 19.3a1.7 1.7 0 00-1.87.34l-.06.06a2 2 0 11-2.83-2.83l.06-.06A1.7 1.7 0 004 15a1.7 1.7 0 00-1.56-1H2a2 2 0 110-4h.1A1.7 1.7 0 004 8.4a1.7 1.7 0 00-.34-1.87l-.06-.06a2 2 0 112.83-2.83l.06.06A1.7 1.7 0 008.4 4a1.7 1.7 0 001-1.56V2a2 2 0 114 0v.1a1.7 1.7 0 001 1.56 1.7 1.7 0 001.87-.34l.06-.06a2 2 0 112.83 2.83l-.06.06A1.7 1.7 0 0020 8.4a1.7 1.7 0 001.56 1H22a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1.6z"/>',
  moon: '<path d="M20 14.5A8 8 0 019.5 4a8.2 8.2 0 1010.5 10.5z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/>',
  link: '<path d="M10 13a4.6 4.6 0 006.5 0l2.6-2.6a4.6 4.6 0 10-6.5-6.5L11.3 5"/><path d="M14 11a4.6 4.6 0 00-6.5 0l-2.6 2.6a4.6 4.6 0 106.5 6.5l1.3-1.3"/>',
  'file-plus': '<path d="M13 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V9z"/><path d="M13 3v6h6M12 12v6m-3-3h6"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  pause: '<path d="M9 5v14M15 5v14"/>',
  play: '<path d="M7 4.8l11 7.2-11 7.2z"/>',
  trash: '<path d="M4 7h16M9 7V5.2A1.2 1.2 0 0110.2 4h3.6A1.2 1.2 0 0115 5.2V7m-8 0l.7 12a1.4 1.4 0 001.4 1.3h5.8A1.4 1.4 0 0016.3 19L17 7"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5m0-8.4V8"/>',
  folder: '<path d="M3.5 7.2A1.7 1.7 0 015.2 5.5h3.4l1.6 2h7.6a1.7 1.7 0 011.7 1.7v8.1a1.7 1.7 0 01-1.7 1.7H5.2a1.7 1.7 0 01-1.7-1.7z"/>',
  refresh: '<path d="M20 12a8 8 0 10-2.6 5.9M20 5v5h-5"/>',
  chevron: '<path d="M9 5l7 7-7 7"/>',
  video: '<rect x="3.5" y="5.5" width="17" height="13" rx="3"/><path d="M10.4 9.5l4.2 2.5-4.2 2.5z"/>',
  audio: '<path d="M9 18V6.5l9-1.6V16"/><circle cx="6.6" cy="18.2" r="2.5"/><circle cx="15.5" cy="16.2" r="2.5"/>',
  image: '<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M4.5 17l4.6-4.4 3.4 3.2 2.6-2.3 4.4 4"/>',
  archive: '<path d="M4 8.2L12 4l8 4.2v7.6L12 20l-8-4.2z"/><path d="M4 8.2l8 4.3 8-4.3M12 12.5V20"/>',
  disk: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.4"/><path d="M17.8 6.4A8.6 8.6 0 006.4 17.8"/>',
  doc: '<path d="M13 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V9z"/><path d="M13 3v6h6M8.5 13h7M8.5 16.5h4.5"/>',
  app: '<path d="M5 8.5L12 4.5l7 4v7l-7 4-7-4z"/><path d="M5 8.5l7 4 7-4M12 12.5v7"/>',
  magnet: '<path d="M6 4v8a6 6 0 0012 0V4h-4v8a2 2 0 01-4 0V4z"/><path d="M6 8h4M14 8h4"/>',
  file: '<path d="M13 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V9z"/><path d="M13 3v6h6"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M15 5.5A1.5 1.5 0 0013.5 4h-7A2.5 2.5 0 004 6.5v7A1.5 1.5 0 005.5 15"/>',
  zap: '<path d="M13 3L5 13.5h5.5L11 21l8-10.5h-5.5z"/>',
};

const icon = (name, size = 16) =>
  `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.file}</svg>`;

const state = {
  tasks: [],
  stat: { down: 0, up: 0, active: 0, waiting: 0, stopped: 0 },
  system: { dir: '/downloads', free: null, total: null },
  version: '',
  filter: 'all',
  query: '',
  detailGid: null,
  speeds: [],
  connected: false,
  busy: false,
  lastSpark: 0,
};

/* ---------- demo mode (?demo=1) ---------- */
const DEMO = new URLSearchParams(location.search).has('demo');
const KB = 1024;
const MB = 1024 ** 2;
const GB = 1024 ** 3;

function demoFile(name, length, completed) {
  return { index: 1, path: `/downloads/${name}`, name, length, completed, selected: true, uris: [] };
}

function demoSeed() {
  return [
    {
      gid: '7f3a91c04b2d68e1',
      status: 'active',
      name: 'Interstellar.2014.2160p.UHD.BluRay.REMUX.HDR.x265-TERMiNAL.mkv',
      dir: '/downloads/Interstellar.2014',
      total: 24.62 * GB,
      completed: 10.41 * GB,
      uploaded: 3.2 * GB,
      down: 42.3 * MB,
      up: 6.1 * MB,
      connections: 84,
      seeders: 128,
      isTorrent: true,
      infoHash: '9f2c1ab34de5c8a70b1f',
      errorCode: 0,
      errorMessage: '',
      seeder: false,
      verifying: false,
      metadata: false,
      filesCount: 5,
      files: [
        demoFile('Interstellar.2014.2160p.mkv', 24.1 * GB, 10.1 * GB),
        demoFile('Interstellar.2014.2160p.zh-CN.sup', 402 * MB, 240 * MB),
        demoFile('Interstellar.2014.2160p.en.sup', 388 * MB, 62 * MB),
        demoFile('sample.mkv', 96 * MB, 96 * MB),
        demoFile('RARBG.txt', 31, 31),
      ],
    },
    {
      gid: '6c1d8b73f0a4e259',
      status: 'active',
      name: 'macOS Sonoma 14.5 (23F79).dmg',
      dir: '/downloads',
      total: 3.42 * GB,
      completed: 1.24 * GB,
      uploaded: 0,
      down: 18.6 * MB,
      up: 0,
      connections: 16,
      seeders: 0,
      isTorrent: false,
      infoHash: null,
      errorCode: 0,
      errorMessage: '',
      seeder: false,
      verifying: false,
      metadata: false,
      filesCount: 1,
      files: [demoFile('macOS Sonoma 14.5 (23F79).dmg', 3.42 * GB, 1.24 * GB)],
    },
    {
      gid: '5b0e7a2c93d1f845',
      status: 'paused',
      name: 'Adobe Photoshop 2024 v25.6 macOS.dmg',
      dir: '/downloads',
      total: 3.11 * GB,
      completed: 1.05 * GB,
      uploaded: 0,
      down: 0,
      up: 0,
      connections: 0,
      seeders: 0,
      isTorrent: false,
      infoHash: null,
      errorCode: 0,
      errorMessage: '',
      seeder: false,
      verifying: false,
      metadata: false,
      filesCount: 1,
      files: [demoFile('Adobe Photoshop 2024 v25.6 macOS.dmg', 3.11 * GB, 1.05 * GB)],
    },
    {
      gid: '4a9f2d61c8b3e075',
      status: 'waiting',
      name: 'Dune.Part.Two.2024.1080p.WEB-DL.DDP5.1.H.264.mkv',
      dir: '/downloads',
      total: 6.84 * GB,
      completed: 0,
      uploaded: 0,
      down: 0,
      up: 0,
      connections: 0,
      seeders: 0,
      isTorrent: false,
      infoHash: null,
      errorCode: 0,
      errorMessage: '',
      seeder: false,
      verifying: false,
      metadata: false,
      filesCount: 1,
      files: [],
    },
    {
      gid: '3d7c5e08a2b96d14',
      status: 'complete',
      name: 'The Bear S03E01 1080p WEB-DL DDP5.1.mkv',
      dir: '/downloads',
      total: 2.41 * GB,
      completed: 2.41 * GB,
      uploaded: 2.41 * GB,
      down: 0,
      up: 0,
      connections: 0,
      seeders: 0,
      isTorrent: true,
      infoHash: 'c14ba9d07e23f681',
      errorCode: 0,
      errorMessage: '',
      seeder: false,
      verifying: false,
      metadata: false,
      filesCount: 1,
      files: [demoFile('The Bear S03E01 1080p WEB-DL DDP5.1.mkv', 2.41 * GB, 2.41 * GB)],
    },
    {
      gid: '2b6a4f97d1c83e50',
      status: 'complete',
      name: 'ubuntu-24.04-desktop-amd64.iso',
      dir: '/downloads',
      total: 5.87 * GB,
      completed: 5.87 * GB,
      uploaded: 0,
      down: 0,
      up: 0,
      connections: 0,
      seeders: 0,
      isTorrent: false,
      infoHash: null,
      errorCode: 0,
      errorMessage: '',
      seeder: false,
      verifying: false,
      metadata: false,
      filesCount: 1,
      files: [demoFile('ubuntu-24.04-desktop-amd64.iso', 5.87 * GB, 5.87 * GB)],
    },
    {
      gid: '1f4b8c62a7d03e95',
      status: 'error',
      name: 'Xcode_15.4_Universal.xip',
      dir: '/downloads',
      total: 0,
      completed: 0,
      uploaded: 0,
      down: 0,
      up: 0,
      connections: 0,
      seeders: 0,
      isTorrent: false,
      infoHash: null,
      errorCode: 22,
      errorMessage: 'HTTP 响应头无效',
      seeder: false,
      verifying: false,
      metadata: false,
      filesCount: 1,
      files: [],
    },
    {
      gid: '0e9d3a75b6c214f8',
      status: 'active',
      name: 'magnet:?xt=urn:btih:8c21d4f0a9b7e3d5',
      dir: '/downloads',
      total: 0,
      completed: 0,
      uploaded: 0,
      down: 0,
      up: 0,
      connections: 0,
      seeders: 0,
      isTorrent: true,
      infoHash: null,
      errorCode: 0,
      errorMessage: '',
      seeder: false,
      verifying: false,
      metadata: true,
      filesCount: 1,
      files: [],
    },
  ];
}

function demoStats() {
  const tasks = state.tasks;
  return {
    down: tasks.filter((t) => t.status === 'active').reduce((sum, t) => sum + t.down, 0),
    up: tasks.filter((t) => t.status === 'active').reduce((sum, t) => sum + t.up, 0),
    active: tasks.filter((t) => t.status === 'active').length,
    waiting: tasks.filter((t) => t.status === 'waiting' || t.status === 'paused').length,
    stopped: tasks.filter((t) => ['complete', 'error', 'removed'].includes(t.status)).length,
  };
}

function demoRender() {
  applyState({
    tasks: state.tasks,
    stat: demoStats(),
    system: { dir: '/downloads', free: 412.6 * GB, total: 931.3 * GB },
    version: '1.37.0',
  });
}

function startDemo() {
  state.demo = true;
  state.connected = true;
  state.tasks = demoSeed();
  state.system = { dir: '/downloads', free: 412.6 * GB, total: 931.3 * GB };
  state.version = '1.37.0';
  state.speeds = Array.from({ length: 40 }, (_, i) =>
    (40 + Math.sin(i / 4.2) * 10 + Math.sin(i / 1.6) * 4.5 + Math.random() * 4) * MB);

  const pill = $('#demoPill');
  pill.hidden = false;
  pill.textContent = '演示数据';

  demoRender();

  let tick = 0;
  setInterval(() => {
    tick += 1;
    for (const t of state.tasks) {
      if (t.status !== 'active' || t.metadata) continue;
      const base = t._base || (t._base = t.down || 12 * MB);
      t.down = base * (0.82 + Math.random() * 0.36);
      t.completed = Math.min(t.total, t.completed + t.down * 0.9);
      if (t.completed >= t.total && t.total > 0) {
        t.status = 'complete';
        t.down = 0;
        t.eta = null;
      } else {
        t.eta = Math.ceil((t.total - t.completed) / t.down);
      }
      if (t.files?.length) {
        t.files[0].completed = Math.min(t.files[0].length, t.completed);
      }
    }
    if (tick % 6 === 0 && state.detailGid) {
      const t = state.tasks.find((x) => x.gid === state.detailGid);
      if (t) $('#detailSheet').innerHTML = detailMarkup(t);
    }
    demoRender();
  }, 900);
}

const KIND = {  video: { tint: '#ff375f', icon: 'video' },
  audio: { tint: '#ff9f0a', icon: 'audio' },
  image: { tint: '#bf5af2', icon: 'image' },
  archive: { tint: '#5e5ce6', icon: 'archive' },
  disk: { tint: '#40c8e0', icon: 'disk' },
  doc: { tint: '#0a84ff', icon: 'doc' },
  app: { tint: '#8e8e93', icon: 'app' },
  torrent: { tint: '#30d158', icon: 'magnet' },
  file: { tint: '#8e8e93', icon: 'file' },
};

const EXT_MAP = {
  video: ['mp4', 'mkv', 'avi', 'mov', 'webm', 'flv', 'wmv', 'm4v', 'ts', 'mpg', 'mpeg', 'rmvb'],
  audio: ['mp3', 'flac', 'wav', 'aac', 'm4a', 'ogg', 'opus', 'ape', 'wma'],
  image: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg', 'heic', 'raw', 'tif', 'tiff'],
  archive: ['zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'xz', 'zst', 'tgz'],
  disk: ['iso', 'img', 'dmg', 'vhd', 'vhdx'],
  doc: ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'md', 'epub', 'mobi', 'azw3', 'csv'],
  app: ['exe', 'msi', 'pkg', 'apk', 'deb', 'rpm', 'appimage', 'ipa'],
  torrent: ['torrent'],
};

/* ---------- formatting ---------- */
const UNITS = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];

function fmtBytes(bytes, digits) {
  const n = Number(bytes) || 0;
  if (n <= 0) return '0 B';
  let value = n;
  let i = 0;
  while (value >= 1024 && i < UNITS.length - 1) {
    value /= 1024;
    i += 1;
  }
  const d = digits ?? (value >= 100 || i === 0 ? 0 : 1);
  return `${value.toFixed(d)} ${UNITS[i]}`;
}

const fmtSpeed = (bytes) => (Number(bytes) > 0 ? `${fmtBytes(bytes)}/s` : '0 B/s');

// aria2 reports limits in bytes; show the compact form users typed when it is exact,
// otherwise leave the raw byte count alone so the number never changes under the user.
function fmtLimit(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return '0';
  for (const [unit, size] of [['G', GB], ['M', MB], ['K', KB]]) {
    if (n >= size && n % size === 0) return `${n / size}${unit}`;
  }
  return String(n);
}

function fmtEta(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return '—';
  if (seconds < 60) return `${Math.ceil(seconds)} 秒`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} 分钟`;
  if (seconds < 86400) {
    const h = Math.floor(seconds / 3600);
    const m = Math.round((seconds % 3600) / 60);
    return m ? `${h} 小时 ${m} 分` : `${h} 小时`;
  }
  return `${Math.round(seconds / 86400)} 天`;
}

const percentOf = (t) => (t.total > 0 ? Math.min(100, (t.completed / t.total) * 100) : 0);
const fmtPct = (t) => (t.total > 0 ? `${percentOf(t).toFixed(percentOf(t) >= 99.95 ? 0 : 1)}%` : '—');

function kindOf(task) {
  if (task.isTorrent) return KIND.torrent;
  const ext = (task.name.split('.').pop() || '').toLowerCase();
  for (const [kind, list] of Object.entries(EXT_MAP)) {
    if (list.includes(ext)) return KIND[kind];
  }
  return KIND.file;
}

const STATUS_LABEL = {
  active: '下载中',
  waiting: '等待中',
  paused: '已暂停',
  complete: '已完成',
  error: '失败',
  removed: '已移除',
};

function statusInfo(t) {
  if (t.metadata) return { key: 'metadata', label: '获取元数据', cls: 'meta-phase' };
  if (t.status === 'active' && t.seeder) return { key: 'seeder', label: '做种中', cls: 'active' };
  const key = t.status in STATUS_LABEL ? t.status : 'waiting';
  return { key, label: STATUS_LABEL[key], cls: key === 'paused' ? 'paused' : key };
}

const esc = (str) =>
  String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function highlight(text, query) {
  const safe = esc(text);
  if (!query) return safe;
  const q = esc(query).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return safe.replace(new RegExp(q, 'gi'), (m) => `<mark>${m}</mark>`);
}

/* ---------- api ---------- */
async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(path, {
    method,
    headers: body ? { 'content-type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `请求失败（${res.status}）`);
  return data;
}

/* ---------- theme ---------- */
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
  document.querySelector('meta[name="theme-color"]').setAttribute('content', theme === 'dark' ? '#000000' : '#f2f2f7');
  const btn = $('#themeBtn');
  btn.innerHTML = `<span class="nav-icon" data-icon="${theme === 'dark' ? 'sun' : 'moon'}"></span>`;
  btn.querySelector('[data-icon]').innerHTML = icon(theme === 'dark' ? 'sun' : 'moon');
  try { localStorage.setItem('nimbus-theme', theme); } catch {}
}

/* ---------- toasts ---------- */
function toast(message, kind = 'info') {
  const el = document.createElement('div');
  el.className = `toast ${kind}`;
  const glyph = kind === 'ok' ? 'check' : kind === 'err' ? 'alert' : 'info';
  el.innerHTML = `<span class="t-icon">${icon(glyph, 15)}</span><span>${esc(message)}</span>`;
  $('#toasts').append(el);
  setTimeout(() => {
    el.classList.add('is-out');
    setTimeout(() => el.remove(), 260);
  }, 2800);
}

/* ---------- rendering ---------- */
const rows = new Map();
let emptyMode = '';

function taskRank(t) {
  if (t.metadata) return 0;
  return ({ active: 0, waiting: 1, paused: 2, complete: 3, error: 3, removed: 4 }[t.status] ?? 3);
}

function matchesFilter(t) {
  switch (state.filter) {
    case 'active': return t.status === 'active';
    case 'waiting': return t.status === 'waiting' || t.status === 'paused';
    case 'complete': return t.status === 'complete';
    case 'failed': return t.status === 'error' || t.status === 'removed';
    default: return true;
  }
}

function visibleTasks() {
  const q = state.query.trim().toLowerCase();
  return state.tasks
    .filter(matchesFilter)
    .filter((t) => !q || t.name.toLowerCase().includes(q))
    .sort((a, b) => {
      const d = taskRank(a) - taskRank(b);
      if (d) return d;
      return a.gid < b.gid ? 1 : a.gid > b.gid ? -1 : 0;
    });
}

function rowMarkup(t) {
  const kind = kindOf(t);
  const info = statusInfo(t);
  return `<div class="thumb" style="--tint:${kind.tint}">${icon(kind.icon, 19)}</div>
    <div class="task-main">
      <div class="task-top">
        <div class="task-name"></div>
        <div class="task-actions">
          <button data-act="toggle" title="暂停">${icon('pause', 15)}</button>
          <button data-act="detail" title="详情">${icon('info', 15)}</button>
          <button data-act="remove" class="is-danger" title="删除">${icon('trash', 15)}</button>
        </div>
      </div>
      <div class="task-meta"></div>
      <div class="bar"><i></i></div>
    </div>
    <div class="task-right"><span class="task-pct"></span><span class="sub"></span></div>`;
}

function createRow(t) {
  const el = document.createElement('div');
  el.className = 'task';
  el.dataset.gid = t.gid;
  el.setAttribute('role', 'listitem');
  el.innerHTML = rowMarkup(t);
  el._refs = {
    name: $('.task-name', el),
    meta: $('.task-meta', el),
    bar: $('.bar', el),
    fill: $('.bar > i', el),
    pct: $('.task-pct', el),
    sub: $('.task-right .sub', el),
    thumb: $('.thumb', el),
    toggle: $('[data-act="toggle"]', el),
  };
  el._kind = kindOf(t).icon;
  return el;
}

function metaParts(t) {
  const info = statusInfo(t);
  const bits = [];
  const size = t.total > 0
    ? `${fmtBytes(t.completed)} / ${fmtBytes(t.total)}`
    : fmtBytes(t.completed);

  if (info.key === 'metadata') {
    bits.push({ k: 'state', v: '正在解析种子信息' });
  } else if (t.status === 'active') {
    bits.push({ k: 'size', v: size });
    if (t.eta) bits.push({ k: 'eta', v: `剩余 ${fmtEta(t.eta)}` });
    if (t.isTorrent) bits.push({ k: 'seeds', v: `${t.seeders} 做种` });
  } else if (t.status === 'waiting') {
    bits.push({ k: 'size', v: size });
  } else if (t.status === 'paused') {
    bits.push({ k: 'size', v: size });
  } else if (t.status === 'complete') {
    bits.push({ k: 'size', v: fmtBytes(t.total || t.completed) });
    if (t.up > 0) bits.push({ k: 'up', v: `已上传 ${fmtBytes(t.uploaded)}` });
  } else if (t.status === 'error') {
    if (t.completed > 0) bits.push({ k: 'size', v: size });
    bits.push({ k: 'error', v: esc(t.errorMessage || `错误 ${t.errorCode}`) });
  } else {
    bits.push({ k: 'size', v: size });
  }
  return bits;
}

function updateRow(el, t) {
  const refs = el._refs;
  const info = statusInfo(t);

  if (el._name !== t.name || el._query !== state.query) {
    refs.name.innerHTML = highlight(t.name, state.query);
    refs.name.title = t.name;
    el._name = t.name;
    el._query = state.query;
  }

  const kind = kindOf(t);
  if (el._kind !== kind.icon) {
    refs.thumb.innerHTML = icon(kind.icon, 19);
    refs.thumb.style.setProperty('--tint', kind.tint);
    el._kind = kind.icon;
  }

  const badge = `<span class="badge ${info.cls}">${info.label}</span>`;
  const bits = metaParts(t);
  const metaHtml = badge + bits
    .map((b) => `<span class="m m-${b.k}">${b.v}</span>`)
    .join('');
  if (refs.meta._html !== metaHtml) {
    refs.meta.innerHTML = metaHtml;
    refs.meta._html = metaHtml;
  }

  const pct = percentOf(t);
  el.classList.toggle('is-complete', t.status === 'complete');
  el.classList.toggle('is-error', t.status === 'error');
  el.classList.toggle('is-paused', t.status === 'paused');
  el.classList.toggle('is-open', state.detailGid === t.gid);

  let barClass = 'bar';
  if (info.key === 'metadata') barClass += ' is-indeterminate';
  else if (t.status === 'complete') barClass += ' is-complete';
  else if (t.status === 'error') barClass += ' is-error';
  else if (t.status === 'paused' || t.status === 'waiting') barClass += ' is-paused';
  else if (t.status === 'active') barClass += ' is-active';
  if (refs.bar.className !== barClass) refs.bar.className = barClass;

  const width = info.key === 'metadata' ? 0 : Math.max(pct, t.status === 'active' ? 0.6 : 0).toFixed(2);
  if (refs.fill.style.width !== `${width}%`) refs.fill.style.width = `${width}%`;

  refs.pct.textContent = t.status === 'error' ? '!' : fmtPct(t);
  const sub = t.status === 'active'
    ? (t.metadata ? '解析中' : fmtSpeed(t.down))
    : t.status === 'waiting' ? '排队'
    : t.status === 'paused' ? '暂停'
    : t.status === 'complete' ? '完成'
    : t.status === 'error' ? '出错' : '';
  if (refs.sub.textContent !== sub) refs.sub.textContent = sub;

  const toggleIcon = t.status === 'active' ? 'pause' : t.status === 'complete' || t.status === 'error' ? 'refresh' : 'play';
  if (el._toggleIcon !== toggleIcon) {
    refs.toggle.innerHTML = icon(toggleIcon, 14);
    refs.toggle.title = t.status === 'active' ? '暂停' : t.status === 'waiting' || t.status === 'paused' ? '继续' : '重试';
    el._toggleIcon = toggleIcon;
  }
}

function renderList() {
  const list = $('#list');
  const items = visibleTasks();
  const seen = new Set();

  items.forEach((t, i) => {
    let el = rows.get(t.gid);
    if (!el) {
      el = createRow(t);
      rows.set(t.gid, el);
    }
    updateRow(el, t);
    seen.add(t.gid);
    if (list.children[i] !== el) list.insertBefore(el, list.children[i] || null);
  });

  for (const [gid, el] of rows) {
    if (!seen.has(gid)) {
      el.remove();
      rows.delete(gid);
    }
  }

  const empty = $('#empty');
  const mode = `${state.filter}|${state.query}|${state.tasks.length}`;
  $('#list').hidden = !items.length;
  if (!items.length) {
    empty.hidden = false;
    if (emptyMode !== mode) {
      emptyMode = mode;
      const searching = Boolean(state.query.trim());
      const titles = {
        all: '还没有下载任务',
        active: '当前没有下载',
        waiting: '队列是空的',
        complete: '还没有完成的任务',
        failed: '没有失败的任务',
      };
      $('#emptyTitle').textContent = searching ? '没有匹配的任务' : titles[state.filter] || titles.all;
      $('#emptyText').textContent = searching
        ? '换个关键词试试'
        : state.tasks.length ? '切换左侧分类查看其他任务' : '在上方粘贴链接，或把种子文件拖进窗口';
    }
  } else {
    empty.hidden = true;
    emptyMode = '';
  }

  updateHeader();
}

function updateHeader() {
  const active = state.tasks.filter((t) => t.status === 'active').length;
  const waiting = state.tasks.filter((t) => t.status === 'waiting' || t.status === 'paused').length;
  const complete = state.tasks.filter((t) => t.status === 'complete').length;
  const failed = state.tasks.filter((t) => t.status === 'error' || t.status === 'removed').length;

  const counts = { all: state.tasks.length, active, waiting, complete, failed };
  for (const [key, value] of Object.entries(counts)) {
    const el = $(`[data-count="${key}"]`);
    if (el && el.textContent !== String(value)) el.textContent = String(value);
  }

  const titles = {
    all: '全部下载',
    active: '下载中',
    waiting: '等待中',
    complete: '已完成',
    failed: '失败',
  };
  $('#viewTitle').textContent = titles[state.filter] || titles.all;

  const shown = visibleTasks().length;
  const sub = !state.connected
    ? '正在连接下载引擎…'
    : state.query.trim()
      ? `找到 ${shown} 个结果`
      : `${shown} 个任务 · ${active} 个进行中`;
  if ($('#viewSub').textContent !== sub) $('#viewSub').textContent = sub;

  $('#mDown').textContent = fmtSpeed(state.stat.down);
  $('#mUp').textContent = fmtSpeed(state.stat.up);

  if (state.system.free != null && state.system.total) {
    $('#storageValue').textContent = fmtBytes(state.system.free);
    const used = 1 - state.system.free / state.system.total;
    $('#storageBar').style.width = `${Math.min(100, Math.max(2, used * 100)).toFixed(1)}%`;
    $('#storagePath').textContent = state.system.dir;
  }
}

/* ---------- sparkline ---------- */
function smoothPath(pts) {
  if (pts.length < 2) return '';
  let d = `M ${pts[0][0].toFixed(2)},${pts[0][1].toFixed(2)}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${c1x.toFixed(2)},${c1y.toFixed(2)} ${c2x.toFixed(2)},${c2y.toFixed(2)} ${p2[0].toFixed(2)},${p2[1].toFixed(2)}`;
  }
  return d;
}

function buildSpark(data, W, H, pad = 5) {
  const max = Math.max(...data, 1) * 1.25;
  const step = W / (data.length - 1);
  const pts = data.map((v, i) => [i * step, H - pad - (v / max) * (H - pad * 2)]);
  const line = smoothPath(pts);
  return { line, area: `${line} L ${W},${H} L 0,${H} Z` };
}

function drawSpark() {
  const raw = state.speeds.slice(-46);
  if (raw.length < 2) return;
  const data = [...Array(Math.max(0, 18 - raw.length)).fill(0), ...raw];
  const { line, area } = buildSpark(data, 168, 44, 5);
  $('#sparkLine').setAttribute('d', line);
  $('#sparkArea').setAttribute('d', area);
}

/* ---------- state ---------- */
function applyState(data) {
  if (!data) return;
  state.tasks = data.tasks || [];
  state.stat = data.stat || state.stat;
  state.system = data.system || state.system;
  if (data.version) state.version = data.version;

  state.speeds.push(state.stat.down || 0);
  if (state.speeds.length > 56) state.speeds.shift();

  renderList();
  const now = performance.now();
  if (now - state.lastSpark > 500) {
    state.lastSpark = now;
    drawSpark();
  }
  if (!state.connected) setOffline(false);
}

async function loadState() {
  if (DEMO) return;
  try {
    const data = await api('/api/state');
    applyState(data);
  } catch (err) {
    setOffline(true);
  }
}

/* ---------- connection ---------- */
function setOffline(offline) {
  state.connected = !offline;
  let banner = $('#offlineBanner');
  if (offline && !banner) {
    banner = document.createElement('div');
    banner.id = 'offlineBanner';
    banner.className = 'offline';
    banner.innerHTML = `<span class="spinner"></span><span>正在连接下载引擎…</span>`;
    document.body.append(banner);
    requestAnimationFrame(() => banner.classList.add('is-on'));
  } else if (!offline && banner) {
    banner.classList.remove('is-on');
    setTimeout(() => banner.remove(), 420);
  }
}

let socket = null;
let retry = 0;

function connect() {
  if (DEMO) return;
  const proto = location.protocol === 'https:' ? 'wss' : 'ws';
  socket = new WebSocket(`${proto}://${location.host}/ws`);

  socket.onopen = () => {
    retry = 0;
    setOffline(false);
  };
  socket.onmessage = (event) => {
    let msg;
    try { msg = JSON.parse(event.data); } catch { return; }
    if (msg.type === 'state') applyState(msg.data);
    else if (msg.type === 'offline') setOffline(true);
  };
  socket.onclose = () => {
    state.connected = false;
    const delay = Math.min(8000, 800 * 2 ** retry++);
    setTimeout(connect, delay);
  };
  socket.onerror = () => socket.close();
}

/* ---------- actions ---------- */
async function withBusy(fn) {
  if (state.busy) return;
  state.busy = true;
  $('#composer').classList.add('is-busy');
  try { await fn(); } finally {
    state.busy = false;
    $('#composer').classList.remove('is-busy');
  }
}

async function addLinks(text) {
  const lines = String(text).split(/[\r\n]+/).map((s) => s.trim()).filter(Boolean);
  if (!lines.length) {
    $('#urlInput').focus();
    return;
  }
  if (DEMO) {
    const input = $('#urlInput');
    const name = lines[0].startsWith('magnet:')
      ? `magnet:?xt=urn:btih:${Math.random().toString(16).slice(2, 18)}`
      : decodeURIComponent(lines[0].split('/').pop() || '新任务.bin');
    state.tasks.unshift({
      gid: Math.random().toString(16).slice(2, 18),
      status: 'active',
      name,
      dir: '/downloads',
      total: 2.8 * GB,
      completed: 0,
      uploaded: 0,
      down: 9.4 * MB,
      up: 0,
      connections: 16,
      seeders: 0,
      isTorrent: false,
      infoHash: null,
      errorCode: 0,
      errorMessage: '',
      seeder: false,
      verifying: false,
      metadata: false,
      filesCount: 1,
      files: [],
      _base: 9.4 * MB,
    });
    input.value = '';
    autoGrow(input);
    toast('演示模式：已模拟添加任务', 'ok');
    demoRender();
    return;
  }
  await withBusy(async () => {
    try {
      const res = await api('/api/tasks', { method: 'POST', body: { urls: lines } });
      const input = $('#urlInput');
      input.value = '';
      autoGrow(input);
      toast(lines.length > 1 ? `已添加 ${res.gids.length} 个任务` : '已开始下载', 'ok');
      await loadState();
    } catch (err) {
      toast(err.message, 'err');
    }
  });
}

async function addTorrentFile(file) {
  if (!file) return;
  if (!/\.torrent$/i.test(file.name)) {
    toast('只支持 .torrent 种子文件', 'err');
    return;
  }
  const base64 = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
    reader.onerror = () => reject(new Error('读取文件失败'));
    reader.readAsDataURL(file);
  });
  await withBusy(async () => {
    try {
      await api('/api/tasks/torrent', { method: 'POST', body: { torrent: base64 } });
      toast(`已添加种子：${file.name}`, 'ok');
      await loadState();
    } catch (err) {
      toast(err.message, 'err');
    }
  });
}

async function act(gid, action, extra) {
  if (DEMO) {
    const task = state.tasks.find((t) => t.gid === gid);
    if (!task) return;
    if (action === 'pause') task.status = 'paused';
    else if (action === 'unpause') task.status = 'active';
    else if (action === 'retry') { task.status = 'active'; task.errorCode = 0; task.errorMessage = ''; }
    else if (action === 'remove') state.tasks = state.tasks.filter((t) => t.gid !== gid);
    demoRender();
    return;
  }
  try {
    await api(`/api/tasks/${gid}/${action}`, { method: 'POST', body: extra || {} });
    await loadState();
  } catch (err) {
    toast(err.message, 'err');
  }
}

async function toggleTask(task) {
  if (task.status === 'active') return act(task.gid, 'pause');
  if (task.status === 'paused' || task.status === 'waiting') return act(task.gid, 'unpause');
  if (task.status === 'complete' || task.status === 'error') return act(task.gid, 'retry');
  return act(task.gid, 'unpause');
}

/* ---------- confirm ---------- */
function askDelete(task) {
  return new Promise((resolve) => {
    const modal = $('#confirmModal');
    $('#confirmTitle').textContent = '删除任务';
    $('#confirmText').innerHTML = `“${esc(task.name)}”<br>文件是否一并从磁盘删除？`;
    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add('is-open'));

    const close = (result) => {
      modal.classList.remove('is-open');
      setTimeout(() => { modal.hidden = true; }, 240);
      $('#confirmCancel').onclick = null;
      $('#confirmKeep').onclick = null;
      $('#confirmDelete').onclick = null;
      modal.onclick = null;
      resolve(result);
    };

    $('#confirmCancel').onclick = () => close(null);
    $('#confirmKeep').onclick = () => close('keep');
    $('#confirmDelete').onclick = () => close('delete');
    modal.onclick = (event) => { if (event.target === modal) close(null); };
  });
}

async function removeTask(task) {
  const choice = await askDelete(task);
  if (!choice) return;
  const el = rows.get(task.gid);
  if (el) el.classList.add('is-removing');
  await act(task.gid, 'remove', { deleteFiles: choice === 'delete' });
  toast(choice === 'delete' ? '任务与文件已删除' : '任务已移除', 'ok');
  if (state.detailGid === task.gid) closeSheet();
}

/* ---------- detail sheet ---------- */
let detailTimer = null;

function openSheet(el) {
  clearTimeout(el.hideTimer);
  el.hidden = false;
  el.setAttribute('aria-hidden', 'false');
  const scrim = $('#scrim');
  scrim.hidden = false;
  requestAnimationFrame(() => {
    el.classList.add('is-open');
    scrim.classList.add('is-open');
  });
  document.body.classList.add('has-sheet');
}

function closeSheetEl(el) {
  el.classList.remove('is-open');
  el.setAttribute('aria-hidden', 'true');
  clearTimeout(el.hideTimer);
  el.hideTimer = setTimeout(() => { el.hidden = true; }, 400);
}

function closeSheet() {
  const detail = $('#detailSheet');
  const settings = $('#settingsSheet');
  const scrim = $('#scrim');
  closeSheetEl(detail);
  closeSheetEl(settings);
  scrim.classList.remove('is-open');
  setTimeout(() => { scrim.hidden = true; }, 300);
  state.detailGid = null;
  clearInterval(detailTimer);
  detailTimer = null;
  if (detail.children.length) detail.innerHTML = '';
  $$('.task.is-open').forEach((el) => el.classList.remove('is-open'));
}

async function openDetail(gid) {
  state.detailGid = gid;
  state.detailSpeeds = [];
  if (DEMO) {
    const target = state.tasks.find((t) => t.gid === gid);
    const base = target?.down || 24 * MB;
    state.detailSpeeds = Array.from({ length: 40 }, (_, i) =>
      Math.max(0, base * (0.72 + Math.sin(i / 5.2) * 0.18 + Math.sin(i / 2.1) * 0.07 + Math.random() * 0.1)));
  }
  $$('.task').forEach((el) => el.classList.toggle('is-open', el.dataset.gid === gid));
  const sheet = $('#detailSheet');
  const task = state.tasks.find((t) => t.gid === gid);
  sheet.innerHTML = detailMarkup(task || { gid, name: '载入中…', total: 0, completed: 0, files: [] }, true);
  openSheet(sheet);
  clearInterval(detailTimer);
  await refreshDetail();
  detailTimer = setInterval(refreshDetail, 1300);
}

// The detail pane re-renders on every poll; keep the DOM intact while a field
// inside it has focus so typing is not interrupted.
function detailEditing() {
  const sheet = $('#detailSheet');
  const el = document.activeElement;
  return Boolean(el && el !== document.body && sheet.contains(el) && /^(INPUT|TEXTAREA)$/.test(el.tagName));
}

async function refreshDetail() {
  const gid = state.detailGid;
  if (!gid) return;
  if (DEMO) {
    const task = state.tasks.find((t) => t.gid === gid);
    if (!task) return closeSheet();
    pushDetailSpeed(task.down);
    if (detailEditing()) return;
    const sheet = $('#detailSheet');
    const scroll = $('.sheet-body', sheet)?.scrollTop || 0;
    sheet.innerHTML = detailMarkup(task);
    const body = $('.sheet-body', sheet);
    if (body) body.scrollTop = scroll;
    return;
  }
  try {
    const task = await api(`/api/tasks/${gid}`);
    if (state.detailGid !== gid) return;
    pushDetailSpeed(task.down);
    if (detailEditing()) return;
    const sheet = $('#detailSheet');
    const scroll = $('.sheet-body', sheet)?.scrollTop || 0;
    sheet.innerHTML = detailMarkup(task);
    const body = $('.sheet-body', sheet);
    if (body) body.scrollTop = scroll;
  } catch (err) {
    if (/not found|无效|unknown/i.test(err.message)) closeSheet();
  }
}

function pushDetailSpeed(speed) {
  if (!Array.isArray(state.detailSpeeds)) state.detailSpeeds = [];
  state.detailSpeeds.push(Number(speed) || 0);
  if (state.detailSpeeds.length > 60) state.detailSpeeds.shift();
}

async function applyTaskLimit(input) {
  const gid = state.detailGid;
  if (!gid) return;
  const value = input.value.trim() || '0';
  if (!/^\d+[KMG]?$/i.test(value)) {
    toast('格式应为数字加 K/M/G，例如 512K、5M', 'err');
    return refreshDetail();
  }
  if (DEMO) {
    toast('演示模式：限速未写入', 'ok');
    return;
  }
  try {
    await api(`/api/tasks/${gid}/options`, {
      method: 'POST',
      body: { options: { [input.dataset.limit]: value } },
    });
    toast('限速已更新', 'ok');
  } catch (err) {
    toast(err.message, 'err');
  }
  refreshDetail();
}

function chartMarkup() {
  const data = state.detailSpeeds || [];
  if (data.length < 2 || data.every((v) => !v)) return '';
  const { line, area } = buildSpark(data, 360, 54, 6);
  return `<div class="section-label"><span>速度趋势</span><span>最近 1 分钟</span></div>
    <div class="detail-chart">
      <svg viewBox="0 0 360 54" preserveAspectRatio="none">
        <path class="chart-area" d="${area}"/>
        <path class="chart-line" d="${line}"/>
      </svg>
    </div>`;
}

function detailMarkup(t, loading = false) {
  const kind = kindOf(t);
  const info = statusInfo(t);
  const pct = percentOf(t);
  const files = t.files || [];
  const shownFiles = files.slice(0, 200);

  const statCell = (label, value) => `<div class="stat-cell"><span>${label}</span><span title="${esc(value)}">${esc(value)}</span></div>`;

  const limits = t.options || {};
  const canLimit = ['active', 'waiting', 'paused'].includes(t.status);
  const limitField = (key, label) =>
    `<label class="limit-field"><span>${label}</span><input data-limit="${key}" value="${esc(fmtLimit(limits[key]))}" placeholder="0" inputmode="decimal" spellcheck="false" aria-label="本任务${label}限速" /></label>`;
  const limitHtml = canLimit
    ? `<div class="section-label"><span>本任务限速</span><span>0 表示不限</span></div>
       <div class="limit-row">${limitField('max-download-limit', '下载')}${limitField('max-upload-limit', '上传')}</div>`
    : '';

  const filesHtml = shownFiles.length
    ? `<div class="section-label"><span>文件</span><span>${files.length} 个</span></div>
       <div class="files">${shownFiles.map((f) => {
          const p = f.length > 0 ? (f.completed / f.length) * 100 : 0;
          return `<div class="file-row">
            <div class="file-top"><span class="file-name" title="${esc(f.path)}">${esc(f.name)}</span>
            <span class="file-size">${fmtBytes(f.length)}</span></div>
            <div class="bar"><i style="width:${p.toFixed(1)}%"></i></div>
          </div>`;
        }).join('')}${files.length > shownFiles.length ? `<div class="file-row"><span class="file-size">仅显示前 200 个文件</span></div>` : ''}</div>`
    : '';

  const actions = [];
  if (t.status === 'active') actions.push(`<button class="pill-btn" data-detail-act="pause">${icon('pause', 14)}暂停</button>`);
  if (t.status === 'paused' || t.status === 'waiting') actions.push(`<button class="pill-btn" data-detail-act="unpause">${icon('play', 14)}继续</button>`);
  if (t.status === 'error' || t.status === 'complete') actions.push(`<button class="pill-btn" data-detail-act="retry">${icon('refresh', 14)}重新下载</button>`);
  actions.push(`<button class="pill-btn danger" data-detail-act="remove">${icon('trash', 14)}删除</button>`);

  return `<div class="sheet-head detail-head">
      <div class="thumb" style="--tint:${kind.tint}">${icon(kind.icon, 21)}</div>
      <div class="sheet-title">
        <h2>${esc(t.name || '任务详情')}</h2>
        <span class="meta-line"><span class="badge ${info.cls}">${info.label}</span> ${esc(t.gid || '')}</span>
      </div>
      <button class="icon-btn" data-close-sheet aria-label="关闭">${icon('x')}</button>
    </div>
    <div class="sheet-body detail-body">
    <div class="detail-progress">
      <div class="row"><span class="pct">${t.total > 0 ? pct.toFixed(pct >= 99.95 ? 0 : 1) : '—'}${t.total > 0 ? '<span style="font-size:15px;font-weight:500">%</span>' : ''}</span>
      <span class="sizes">${fmtBytes(t.completed)} / ${t.total > 0 ? fmtBytes(t.total) : '未知'}</span></div>
      <div class="bar ${t.status === 'complete' ? 'is-complete' : info.key === 'metadata' ? 'is-indeterminate' : 'is-active'}"><i style="width:${info.key === 'metadata' ? 0 : pct.toFixed(2)}%"></i></div>
    </div>
    <div class="stat-grid">
      ${statCell('总大小', t.total > 0 ? fmtBytes(t.total) : '未知')}
      ${statCell('已下载', fmtBytes(t.completed))}
      ${statCell('下载速度', fmtSpeed(t.down))}
      ${statCell('上传速度', fmtSpeed(t.up))}
      ${statCell(t.isTorrent ? '做种 / 连接' : '连接数', t.isTorrent ? `${t.seeders} / ${t.connections}` : String(t.connections))}
      ${statCell('剩余时间', t.eta ? fmtEta(t.eta) : '—')}
    </div>
      ${limitHtml}
      ${chartMarkup()}
      ${filesHtml}
      <div class="section-label"><span>保存位置</span><span>${t.completeDir ? '已归档' : t.isTorrent ? 'BitTorrent' : 'HTTP / FTP'}</span></div>
      <div class="path-text">${esc(t.completeDir || t.dir || '—')}</div>
    </div>
    <div class="detail-footer">
      <div class="detail-actions">${actions.join('')}</div>
      ${loading ? '<div class="file-size" style="padding:6px 22px 0">正在载入文件列表…</div>' : ''}
    </div>`;
}

/* ---------- settings ---------- */
// aria2 stops seeding when seed-time is 0. With seeding allowed we send a very
// large value (about 100 年) so --seed-ratio stays the only stopping condition.
const SEED_TIME_UNLIMITED = '52560000';

async function openSettings() {
  const sheet = $('#settingsSheet');
  openSheet(sheet);
  if (DEMO) {
    fillSettings({
      dir: '/downloads',
      'max-concurrent-downloads': '5',
      'max-connection-per-server': '16',
      'max-overall-download-limit': '0',
      'max-overall-upload-limit': '0',
      split: '16',
      'seed-ratio': '1.0',
      'seed-time': SEED_TIME_UNLIMITED,
      'file-allocation': 'none',
      version: '1.37.0',
    });
    return;
  }
  try {
    const data = await api('/api/settings');
    fillSettings(data);
  } catch (err) {
    toast(err.message, 'err');
  }
}

function fillSettings(data) {
  const form = $('#settingsForm');
  for (const [key, value] of Object.entries(data)) {
    const field = form.elements.namedItem(key);
    if (!field) continue;
    field.value = /limit$/.test(key) ? fmtLimit(value) : (value ?? '');
  }
  // aria2 has no "do not seed" switch: seed-time=0 disables seeding outright,
  // so the toggle maps onto that one value.
  form.elements['no-seed'].checked = String(data['seed-time'] ?? '') === '0';
  syncSeedField();
  const text = $('#versionText');
  text.dataset.aria2 = data.version || '';
  text.textContent = `aria2 ${data.version || ''} · Nimbus ${data.appVersion || appVersion}`;
  if (data.appVersion) paintVersion(data.appVersion);
}

function syncSeedField() {
  const form = $('#settingsForm');
  const off = form.elements['no-seed'].checked;
  form.elements['seed-ratio'].disabled = off;
}

async function saveSettings(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const payload = {};
  for (const field of form.elements) {
    if (field.name && field.name !== 'no-seed') payload[field.name] = field.value.trim();
  }
  payload['seed-time'] = form.elements['no-seed'].checked ? '0' : SEED_TIME_UNLIMITED;
  if (DEMO) {
    toast('演示模式：设置未写入', 'ok');
    closeSheet();
    return;
  }
  try {
    await api('/api/settings', { method: 'POST', body: payload });
    toast('设置已保存', 'ok');
    closeSheet();
    await loadState();
  } catch (err) {
    toast(err.message, 'err');
  }
}

/* ---------- composer ---------- */
function autoGrow(el) {
  el.style.height = 'auto';
  el.style.height = `${Math.min(el.scrollHeight, 132)}px`;
}

/* ---------- version ---------- */
// Fallback for the demo build (no backend): overwritten by /api/version.
const APP_VERSION_FALLBACK = '1.2.5';
let appVersion = APP_VERSION_FALLBACK;

function paintVersion(ver) {
  if (!ver) return;
  appVersion = ver;
  const label = `v${ver}`;
  const brand = $('#brandVer');
  if (brand) brand.textContent = label;
  const chip = $('#verChip');
  if (chip) chip.textContent = label;
  const text = $('#versionText');
  if (text && text.dataset.aria2) text.textContent = `aria2 ${text.dataset.aria2} · Nimbus ${ver}`;
}

async function loadVersion() {
  if (DEMO) return paintVersion(APP_VERSION_FALLBACK);
  try {
    const data = await api('/api/version');
    paintVersion(data.version);
  } catch {
    paintVersion(APP_VERSION_FALLBACK);
  }
}

/* ---------- label tooltip ---------- */
function hideTip() {
  const tip = $('#tip');
  if (!tip.classList.contains('is-on')) return;
  tip.classList.remove('is-on');
  tip.setAttribute('aria-hidden', 'true');
}

function showTip(el) {
  const text = el.dataset.tip;
  const tip = $('#tip');
  if (!text || !el.isConnected) return;
  tip.textContent = text;
  const anchor = el.getBoundingClientRect();
  const w = tip.offsetWidth;
  const h = tip.offsetHeight;
  const pad = 12;
  // Keep the bubble inside the panel it belongs to, not just the viewport.
  const host = el.closest('.sheet, .modal-card');
  const box = host ? host.getBoundingClientRect() : null;
  const minLeft = box ? Math.max(pad, box.left + 10) : pad;
  const maxLeft = box
    ? Math.min(window.innerWidth - pad - w, box.right - 10 - w)
    : window.innerWidth - pad - w;
  const left = maxLeft >= minLeft ? Math.max(minLeft, Math.min(anchor.left, maxLeft)) : minLeft;
  const above = anchor.top - h - 10 >= pad;
  const top = above ? anchor.top - h - 10 : anchor.bottom + 10;
  tip.style.left = `${Math.round(left)}px`;
  tip.style.top = `${Math.round(top)}px`;
  tip.style.setProperty('--arrow-x', `${Math.round(Math.min(Math.max(anchor.left - left + 9, 14), w - 24))}px`);
  tip.classList.toggle('is-above', above);
  tip.classList.toggle('is-below', !above);
  tip.classList.add('is-on');
  tip.setAttribute('aria-hidden', 'false');
}

function bindTips() {
  $$('[data-tip]').forEach((el) => {
    el.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'touch') return;
      showTip(el);
    });
    el.addEventListener('pointerleave', hideTip);
  });
  window.addEventListener('scroll', hideTip, true);
  window.addEventListener('resize', hideTip);
  document.addEventListener('pointerdown', hideTip, true);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') hideTip();
  }, true);
}

/* ---------- boot ---------- */
function bind() {
  $$('[data-icon]').forEach((el) => {
    const name = el.dataset.icon;
    if (name) el.innerHTML = icon(name);
  });

  $('#nav').addEventListener('click', (event) => {
    const btn = event.target.closest('.nav-item');
    if (!btn) return;
    state.filter = btn.dataset.filter;
    $$('.nav-item', $('#nav')).forEach((el) => el.classList.toggle('is-active', el === btn));
    renderList();
  });

  $('#composer').addEventListener('submit', (event) => {
    event.preventDefault();
    addLinks($('#urlInput').value);
  });

  const input = $('#urlInput');
  input.addEventListener('input', () => autoGrow(input));
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      addLinks(input.value);
    }
  });

  const syncPlaceholder = () => {
    input.placeholder = window.innerWidth < 620
      ? '粘贴链接或磁力链接'
      : '粘贴链接或磁力链接，回车开始下载';
    autoGrow(input);
  };
  syncPlaceholder();
  window.addEventListener('resize', syncPlaceholder);

  $('#torrentBtn').addEventListener('click', () => $('#torrentInput').click());
  $('#torrentInput').addEventListener('change', (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    addTorrentFile(file);
  });

  $('#searchInput').addEventListener('input', (event) => {
    state.query = event.target.value;
    renderList();
  });

  $('#pauseAll').addEventListener('click', async () => {
    if (DEMO) {
      state.tasks.forEach((t) => { if (t.status === 'active' || t.status === 'waiting') t.status = 'paused'; });
      demoRender();
      return toast('已暂停全部任务', 'ok');
    }
    try { await api('/api/tasks/pause-all', { method: 'POST' }); toast('已暂停全部任务', 'ok'); loadState(); }
    catch (err) { toast(err.message, 'err'); }
  });

  $('#resumeAll').addEventListener('click', async () => {
    if (DEMO) {
      state.tasks.forEach((t) => { if (t.status === 'paused') { t.status = 'active'; t._base = t._base || 9.4 * MB; } });
      demoRender();
      return toast('已恢复全部任务', 'ok');
    }
    try { await api('/api/tasks/unpause-all', { method: 'POST' }); toast('已恢复全部任务', 'ok'); loadState(); }
    catch (err) { toast(err.message, 'err'); }
  });

  $('#purgeBtn').addEventListener('click', async () => {
    const done = state.tasks.filter((t) => t.status === 'complete' || t.status === 'error' || t.status === 'removed').length;
    if (!done) return toast('没有可清除的记录', 'info');
    if (DEMO) {
      state.tasks = state.tasks.filter((t) => !['complete', 'error', 'removed'].includes(t.status));
      demoRender();
      return toast(`已清除 ${done} 条记录`, 'ok');
    }
    try {
      await api('/api/tasks/purge', { method: 'POST' });
      toast(`已清除 ${done} 条记录`, 'ok');
      loadState();
    } catch (err) { toast(err.message, 'err'); }
  });

  $('#list').addEventListener('click', (event) => {
    const row = event.target.closest('.task');
    if (!row) return;
    const gid = row.dataset.gid;
    const task = state.tasks.find((t) => t.gid === gid);
    if (!task) return;

    const btn = event.target.closest('button[data-act]');
    if (!btn) {
      openDetail(gid);
      return;
    }
    event.stopPropagation();
    const actName = btn.dataset.act;
    if (actName === 'toggle') toggleTask(task);
    else if (actName === 'detail') openDetail(gid);
    else if (actName === 'remove') removeTask(task);
  });

  $('#detailSheet').addEventListener('click', (event) => {
    if (event.target.closest('[data-close-sheet]')) return closeSheet();
    const btn = event.target.closest('[data-detail-act]');
    if (!btn) return;
    const task = state.tasks.find((t) => t.gid === state.detailGid);
    if (!task) return;
    const action = btn.dataset.detailAct;
    if (action === 'pause') act(task.gid, 'pause');
    else if (action === 'unpause') act(task.gid, 'unpause');
    else if (action === 'retry') act(task.gid, 'retry');
    else if (action === 'remove') removeTask(task);
  });

  const limitInput = (event) => event.target.closest('input[data-limit]');
  $('#detailSheet').addEventListener('change', (event) => {
    const input = limitInput(event);
    if (input) applyTaskLimit(input);
  });
  $('#detailSheet').addEventListener('keydown', (event) => {
    const input = limitInput(event);
    if (input && event.key === 'Enter') {
      event.preventDefault();
      input.blur();
    }
  });

  $('#scrim').addEventListener('click', closeSheet);
  $('#settingsBtn').addEventListener('click', openSettings);
  $('#settingsSheet').addEventListener('click', (event) => {
    if (event.target.closest('[data-close-sheet]')) closeSheet();
  });
  $('#settingsForm').addEventListener('submit', saveSettings);
  $('#settingsForm').elements['no-seed'].addEventListener('change', syncSeedField);
  bindTips();

  $('#themeBtn').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  });

  document.addEventListener('keydown', (event) => {
    const tag = event.target.tagName;
    const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    if (event.key === 'Escape') {
      if (!$('#confirmModal').hidden) {
        $('#confirmCancel').click();
        return;
      }
      if (!$('#detailSheet').hidden || !$('#settingsSheet').hidden) closeSheet();
      if (document.activeElement === $('#searchInput')) {
        $('#searchInput').value = '';
        state.query = '';
        $('#searchInput').blur();
        renderList();
      }
      return;
    }
    if (typing || event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === '/') {
      event.preventDefault();
      $('#searchInput').focus();
    } else if (event.key === 'n' || event.key === 'N') {
      event.preventDefault();
      $('#urlInput').focus();
    }
  });

  // drag & drop
  let dragDepth = 0;
  window.addEventListener('dragenter', (event) => {
    if (!event.dataTransfer?.types?.includes('Files')) return;
    event.preventDefault();
    dragDepth += 1;
    $('#dropzone').hidden = false;
  });
  window.addEventListener('dragover', (event) => {
    if (event.dataTransfer?.types?.includes('Files')) event.preventDefault();
  });
  window.addEventListener('dragleave', () => {
    dragDepth = Math.max(0, dragDepth - 1);
    if (!dragDepth) $('#dropzone').hidden = true;
  });
  window.addEventListener('drop', (event) => {
    if (!event.dataTransfer) return;
    event.preventDefault();
    dragDepth = 0;
    $('#dropzone').hidden = true;
    const file = [...event.dataTransfer.files].find((f) => /\.torrent$/i.test(f.name));
    const text = event.dataTransfer.getData('text/uri-list') || event.dataTransfer.getData('text/plain');
    if (file) addTorrentFile(file);
    else if (text && /^(https?|ftp|magnet):/i.test(text.trim())) addLinks(text);
    else toast('拖入 .torrent 文件或下载链接', 'err');
  });

  applyTheme(document.documentElement.dataset.theme || 'light');
}

bind();
loadVersion();
if (DEMO) {
  const params = new URLSearchParams(location.search);
  if (params.get('theme')) applyTheme(params.get('theme') === 'dark' ? 'dark' : 'light');
  startDemo();
  if (params.has('detail')) setTimeout(() => openDetail(state.tasks[0].gid), 260);
} else {
  loadState().then(() => { if (!state.connected) setOffline(true); });
  connect();
  setInterval(() => { if (!state.connected) loadState(); }, 5000);
}
setInterval(drawSpark, 2000);
