#!/usr/bin/env node
// aria2 --on-download-complete hook: move finished downloads into COMPLETED_DIR.
// Invoked as: on-complete.js <gid> <numFiles> [firstFilePath]

const fs = require('node:fs');
const path = require('node:path');

const gid = process.argv[2];
const secret = process.env.ARIA2_SECRET || '';
const rpcUrl = process.env.ARIA2_RPC_URL || 'http://127.0.0.1:6800/jsonrpc';
const downloadDir = path.resolve(process.env.DOWNLOAD_DIR || '/downloads');
const rawTarget = String(process.env.COMPLETED_DIR || '').trim();

if (!gid || !rawTarget) process.exit(0);

const targetRoot = path.isAbsolute(rawTarget)
  ? path.resolve(rawTarget)
  : path.resolve(downloadDir, rawTarget);

if (targetRoot === downloadDir) process.exit(0);

const log = (message) => console.log(`[move] ${message}`);

async function tellStatus(id) {
  const params = [];
  if (secret) params.push(`token:${secret}`);
  params.push(id, ['status', 'files', 'dir', 'followedBy']);

  const res = await fetch(rpcUrl, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 'move', method: 'aria2.tellStatus', params }),
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`rpc ${res.status}`);
  const body = await res.json();
  if (body.error) throw new Error(body.error.message);
  return body.result;
}

function uniquePath(dest) {
  if (!fs.existsSync(dest)) return dest;
  const dir = path.dirname(dest);
  const ext = path.extname(dest);
  const base = path.basename(dest, ext);
  for (let i = 1; i < 500; i += 1) {
    const candidate = path.join(dir, `${base} (${i})${ext}`);
    if (!fs.existsSync(candidate)) return candidate;
  }
  return path.join(dir, `${base}-${Date.now()}${ext}`);
}

function moveSync(src, dest) {
  try {
    fs.renameSync(src, dest);
  } catch (err) {
    if (err.code !== 'EXDEV') throw err;
    // different filesystems: copy then drop the original
    fs.cpSync(src, dest, { recursive: true, preserveTimestamps: true });
    fs.rmSync(src, { recursive: true, force: true });
  }
}

// Top-level names covered by this task: a single file, or a torrent's folder.
function topLevelNames(files, baseDir) {
  const names = new Set();
  for (const file of files) {
    if (!file.path) continue;
    const rel = path.relative(baseDir, path.resolve(file.path));
    if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) continue;
    names.add(rel.split(path.sep)[0]);
  }
  return names;
}

async function main() {
  const task = await tellStatus(gid);
  if (!task || task.status !== 'complete') return;

  // metadata-only task (magnet link hand-off): the real download follows
  if (Array.isArray(task.followedBy) && task.followedBy.length) return;

  // Mirror the task's own sub-folder so custom save paths keep their layout.
  const taskDir = path.resolve(task.dir || downloadDir);
  const relDir = path.relative(downloadDir, taskDir);
  if (relDir.startsWith('..') || path.isAbsolute(relDir)) return;
  const destRoot = relDir ? path.join(targetRoot, relDir) : targetRoot;

  const names = topLevelNames(task.files || [], taskDir);
  if (!names.size) return;

  fs.mkdirSync(destRoot, { recursive: true });

  for (const name of names) {
    const src = path.join(taskDir, name);
    if (!fs.existsSync(src)) continue;
    const dest = uniquePath(path.join(destRoot, name));
    moveSync(src, dest);
    log(`${src} -> ${dest}`);
  }
}

main().catch((err) => log(`skipped: ${err.message}`));
