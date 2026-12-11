import fsSync from 'node:fs';
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import express from 'express';
import { WebSocketServer } from 'ws';

import { fetchState, fetchTask, rpc } from './aria2.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB_DIR = path.join(__dirname, '..', 'web');
const APP_VERSION = JSON.parse(
  fsSync.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'),
).version;
const DOWNLOAD_DIR = path.resolve(process.env.DOWNLOAD_DIR || '/downloads');
const PORT = Number(process.env.PORT || 8686);

// Where the aria2 completion hook moves finished downloads. Relative paths
// resolve against DOWNLOAD_DIR, matching entrypoint.sh.
const COMPLETED_DIR = (() => {
  const raw = String(process.env.COMPLETED_DIR || '').trim();
  if (!raw) return null;
  const target = path.isAbsolute(raw) ? path.resolve(raw) : path.resolve(DOWNLOAD_DIR, raw);
  return target === DOWNLOAD_DIR ? null : target;
})();

// Finished tasks report their new location so the UI shows the real path.
function withCompletedLocation(task) {
  if (!COMPLETED_DIR || task.status !== 'complete') return task;
  const rel = path.relative(DOWNLOAD_DIR, path.resolve(task.dir || DOWNLOAD_DIR));
  const location =
    rel && !rel.startsWith('..') && !path.isAbsolute(rel)
      ? path.join(COMPLETED_DIR, rel)
      : COMPLETED_DIR;
  return { ...task, completeDir: location };
}

const ADD_OPTION_KEYS = new Set([
  'out',
  'dir',
  'split',
  'max-connection-per-server',
  'user-agent',
  'referer',
  'header',
  'seed-ratio',
  'pause',
  'pause-metadata',
  'check-integrity',
  'all-proxy',
]);

const SETTING_KEYS = new Set([
  'dir',
  'max-concurrent-downloads',
  'max-overall-download-limit',
  'max-overall-upload-limit',
  'seed-ratio',
  'seed-time',
  'file-allocation',
  'max-connection-per-server',
  'split',
  'continue',
  'bt-max-peers',
  'follow-torrent',
  'disk-cache',
]);

// aria2.changeOption only accepts these on active/waiting/paused downloads.
const TASK_LIMIT_KEYS = new Set(['max-download-limit', 'max-upload-limit']);

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '96mb' }));

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

function cleanOptions(input) {
  const out = {};
  if (!input || typeof input !== 'object') return out;
  for (const [key, value] of Object.entries(input)) {
    if (!ADD_OPTION_KEYS.has(key)) continue;
    if (value === undefined || value === null || value === '') continue;
    out[key] = String(value);
  }
  if (out.dir) out.dir = path.resolve(out.dir);
  return out;
}

function assertGid(gid) {
  if (!/^[0-9a-f]{6,20}$/i.test(String(gid || ''))) {
    const err = new Error('无效的任务 ID');
    err.status = 400;
    throw err;
  }
  return String(gid);
}

async function systemInfo() {
  const info = { dir: DOWNLOAD_DIR, free: null, total: null };
  try {
    const stats = await fs.statfs(DOWNLOAD_DIR);
    info.free = stats.bavail * stats.bsize;
    info.total = stats.blocks * stats.bsize;
  } catch {
    /* volume not mounted yet — UI hides the meter */
  }
  return info;
}

let aria2Version = null;

app.get('/api/version', (req, res) => {
  res.json({ version: APP_VERSION, aria2: aria2Version });
});

app.get('/api/health', wrap(async (req, res) => {
  try {
    if (!aria2Version) aria2Version = (await rpc('aria2.getVersion')).version;
    res.json({ ok: true, version: aria2Version });
  } catch (err) {
    res.status(503).json({ ok: false, error: err.message });
  }
}));

app.get('/api/state', wrap(async (req, res) => {
  const [state, system] = await Promise.all([fetchState(), systemInfo()]);
  res.json({
    ...state,
    tasks: state.tasks.map(withCompletedLocation),
    system,
    version: aria2Version,
  });
}));

app.get('/api/tasks/:gid', wrap(async (req, res) => {
  const task = await fetchTask(assertGid(req.params.gid));
  res.json(withCompletedLocation(task));
}));

// aria2 snapshots a BT task's seed options when it is added, so changing the
// global option later never stops a task that is already seeding. Stamp the
// current policy onto every new task to keep "no seeding" reliable, including
// after a session restore.
async function stampSeedPolicy(options) {
  if (options['seed-time'] !== undefined) return options;
  const global = await rpc('aria2.getGlobalOption');
  const seedTime = String(global['seed-time'] ?? '').trim() || '0';
  const seedRatio = String(global['seed-ratio'] ?? '').trim();
  return {
    ...options,
    'seed-time': seedTime,
    ...(seedRatio ? { 'seed-ratio': seedRatio } : {}),
  };
}

app.post('/api/tasks', wrap(async (req, res) => {
  const raw = req.body?.urls;
  const urls = (Array.isArray(raw) ? raw : [raw])
    .flatMap((u) => String(u ?? '').split(/[\r\n]+/))
    .map((u) => u.trim())
    .filter(Boolean);

  if (!urls.length) {
    const err = new Error('请填写下载链接');
    err.status = 400;
    throw err;
  }
  if (urls.length > 20) {
    const err = new Error('一次最多添加 20 个链接');
    err.status = 400;
    throw err;
  }

  const options = await stampSeedPolicy(cleanOptions(req.body?.options));
  const gids = [];
  for (const url of urls) {
    if (!/^(https?|ftp|magnet):/i.test(url)) {
      const err = new Error(`无法识别的链接：${url.slice(0, 60)}`);
      err.status = 400;
      throw err;
    }
    gids.push(await rpc('aria2.addUri', [[url], options]));
  }

  res.json({ ok: true, gids });
}));

app.post('/api/tasks/torrent', wrap(async (req, res) => {
  const torrent = String(req.body?.torrent || '').replace(/^data:.*?base64,/, '');
  if (!torrent || torrent.length < 100) {
    const err = new Error('种子文件无效');
    err.status = 400;
    throw err;
  }
  const options = await stampSeedPolicy(cleanOptions(req.body?.options));
  const gid = await rpc('aria2.addTorrent', [torrent, [], options]);
  res.json({ ok: true, gids: [gid] });
}));

app.post('/api/tasks/pause-all', wrap(async (req, res) => {
  res.json({ ok: true, result: await rpc('aria2.pauseAll') });
}));

app.post('/api/tasks/unpause-all', wrap(async (req, res) => {
  res.json({ ok: true, result: await rpc('aria2.unpauseAll') });
}));

app.post('/api/tasks/purge', wrap(async (req, res) => {
  res.json({ ok: true, result: await rpc('aria2.purgeDownloadResult') });
}));

// Per-download speed caps. Registered before /api/tasks/:gid/:action so the
// literal "options" segment wins over the action matcher.
app.post('/api/tasks/:gid/options', wrap(async (req, res) => {
  const gid = assertGid(req.params.gid);
  const input = req.body?.options || {};
  const options = {};

  for (const [key, value] of Object.entries(input)) {
    if (!TASK_LIMIT_KEYS.has(key)) continue;
    const str = String(value ?? '').trim() || '0';
    if (!/^\d+[KMG]?$/i.test(str)) {
      const err = new Error('速度限制格式应为数字加 K/M/G，例如 512K、5M');
      err.status = 400;
      throw err;
    }
    options[key] = str;
  }

  if (!Object.keys(options).length) {
    const err = new Error('没有可修改的选项');
    err.status = 400;
    throw err;
  }

  try {
    await rpc('aria2.changeOption', [gid, options]);
  } catch (err) {
    if (err.code === 1) {
      const fail = new Error('任务已结束，无法再修改限速');
      fail.status = 400;
      throw fail;
    }
    throw err;
  }
  res.json({ ok: true, options });
}));

app.post('/api/tasks/:gid/:action', wrap(async (req, res) => {
  const gid = assertGid(req.params.gid);
  const action = req.params.action;

  if (action === 'pause') return res.json({ ok: true, result: await rpc('aria2.pause', [gid]) });
  if (action === 'unpause') return res.json({ ok: true, result: await rpc('aria2.unpause', [gid]) });

  if (action === 'retry') {
    const task = await fetchTask(gid);
    if (!task.files?.length) {
      const err = new Error('任务没有可用的链接，无法重试');
      err.status = 400;
      throw err;
    }
    const uris = task.files.flatMap((f) => f.uris.map((u) => u.uri));
    const source = uris.length ? uris : null;
    if (source) {
      await rpc('aria2.removeDownloadResult', [gid]);
      const newGid = await rpc('aria2.addUri', [[...new Set(source)], { dir: task.dir }]);
      return res.json({ ok: true, gids: [newGid] });
    }
    const err = new Error('该任务没有可用的源，请重新添加链接');
    err.status = 400;
    throw err;
  }

  if (action === 'remove') {
    const deleteFiles = Boolean(req.body?.deleteFiles);
    let task = null;
    try {
      task = await fetchTask(gid);
    } catch {
      /* already gone */
    }

    try {
      if (task && (task.status === 'active' || task.status === 'waiting')) {
        await rpc(task.status === 'active' ? 'aria2.forceRemove' : 'aria2.remove', [gid]);
      } else if (task && task.status === 'paused') {
        await rpc('aria2.forceRemove', [gid]);
      }
    } catch (err) {
      if (err.code !== 1) throw err; // 1 = unknown gid, nothing to remove
    }

    try {
      await rpc('aria2.removeDownloadResult', [gid]);
    } catch {
      /* not in the result list */
    }

    if (deleteFiles && task?.files?.length) {
      await deleteTaskFiles(task);
    }

    return res.json({ ok: true });
  }

  const err = new Error('未知操作');
  err.status = 400;
  throw err;
}));

async function deleteTaskFiles(task) {
  const roots = [DOWNLOAD_DIR, path.resolve(task.dir || DOWNLOAD_DIR)];
  if (COMPLETED_DIR) roots.push(COMPLETED_DIR);
  const inside = (target) =>
    roots.some((root) => target === root || target.startsWith(root + path.sep));

  // Finished files may have been moved by the completion hook; map the
  // original path into COMPLETED_DIR so nothing is left behind.
  const relocated = (target) => {
    if (!COMPLETED_DIR) return null;
    const rel = path.relative(DOWNLOAD_DIR, target);
    if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) return null;
    const alt = path.join(COMPLETED_DIR, rel);
    return alt === target ? null : alt;
  };

  const targets = new Set();
  for (const file of task.files) {
    const target = path.resolve(file.path);
    if (!inside(target)) continue;
    if (file.path === task.dir || target === path.resolve(task.dir)) continue;
    targets.add(target);
    const alt = relocated(target);
    if (alt) targets.add(alt);
  }

  for (const target of targets) {
    try {
      await fs.rm(target, { force: true });
      await fs.rm(`${target}.aria2`, { force: true });
    } catch {
      /* keep going, remove what we can */
    }
  }

  // drop now-empty directories created by multi-file torrents
  const dirs = new Set([...targets].map((target) => path.dirname(target)));
  for (const dir of dirs) {
    if (!inside(dir) || roots.includes(dir)) continue;
    try {
      await fs.rmdir(dir);
    } catch {
      /* not empty */
    }
  }
}

app.get('/api/settings', wrap(async (req, res) => {
  const all = await rpc('aria2.getGlobalOption');
  const picked = {};
  for (const key of SETTING_KEYS) picked[key] = all[key] ?? '';
  res.json({ ...picked, version: aria2Version, appVersion: APP_VERSION });
}));

app.post('/api/settings', wrap(async (req, res) => {
  const body = req.body || {};
  const options = {};
  for (const [key, value] of Object.entries(body)) {
    if (!SETTING_KEYS.has(key)) continue;
    const str = String(value ?? '').trim();
    if (!str) continue;
    if (key === 'dir') {
      const dir = path.resolve(str);
      await fs.mkdir(dir, { recursive: true });
      options.dir = dir;
      continue;
    }
    if (/(limit)$/.test(key) && !/^\d+[KMG]?$/i.test(str)) {
      const err = new Error('速度限制格式应为数字加 K/M/G，例如 512K、5M');
      err.status = 400;
      throw err;
    }
    if (key === 'seed-time' && !/^\d+(\.\d+)?$/.test(str)) {
      const err = new Error('做种时长格式不正确');
      err.status = 400;
      throw err;
    }
    options[key] = str;
  }

  if (!Object.keys(options).length) return res.json({ ok: true });
  await rpc('aria2.changeGlobalOption', [options]);
  res.json({ ok: true, options });
}));

app.use(express.static(WEB_DIR, {
  index: 'index.html',
  setHeaders(res, filePath) {
    if (/\.(html|js|css)$/.test(filePath)) res.setHeader('cache-control', 'no-cache');
  },
}));

app.use((req, res) => {
  if (req.path.startsWith('/api/')) return res.status(404).json({ error: '接口不存在' });
  res.sendFile(path.join(WEB_DIR, 'index.html'));
});

app.use((err, req, res, next) => {
  const status = err.status || (err.code === 1 ? 404 : 500);
  const payload = { error: err.message || '服务器内部错误' };
  if (process.env.DEBUG) payload.detail = err.stack;
  res.status(status).json(payload);
});

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

let lastSerialized = '';
let lastSend = 0;

function broadcast(type, data) {
  const message = JSON.stringify({ type, data, at: Date.now() });
  for (const client of wss.clients) {
    if (client.readyState === 1) client.send(message);
  }
}

async function tick() {
  try {
    const [state, system] = await Promise.all([fetchState(), systemInfo()]);
    if (!aria2Version) {
      aria2Version = (await rpc('aria2.getVersion')).version;
    }
    const payload = { ...state, system, version: aria2Version };
    const serialized = JSON.stringify(payload);
    if (serialized !== lastSerialized || Date.now() - lastSend > 4000) {
      lastSerialized = serialized;
      lastSend = Date.now();
      broadcast('state', payload);
    }
    return state.stat.active > 0 ? 900 : 2500;
  } catch (err) {
    broadcast('offline', { message: err.message });
    return 3000;
  }
}

let timer = null;
async function loop() {
  const delay = await tick();
  timer = setTimeout(loop, delay);
}

wss.on('connection', async (socket) => {
  socket.isAlive = true;
  socket.on('pong', () => { socket.isAlive = true; });
  try {
    const [state, system] = await Promise.all([fetchState(), systemInfo()]);
    socket.send(JSON.stringify({
      type: 'state',
      data: { ...state, system, version: aria2Version },
      at: Date.now(),
    }));
  } catch (err) {
    socket.send(JSON.stringify({ type: 'offline', data: { message: err.message }, at: Date.now() }));
  }
});

setInterval(() => {
  for (const socket of wss.clients) {
    if (socket.isAlive === false) {
      socket.terminate();
      continue;
    }
    socket.isAlive = false;
    socket.ping();
  }
}, 30000);

server.listen(PORT, '0.0.0.0', () => {
  console.log(`nimbus web on :${PORT}`);
  loop();
});

for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => {
    clearTimeout(timer);
    wss.close();
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 3000);
  });
}
