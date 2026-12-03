import path from 'node:path';

const RPC_URL = process.env.ARIA2_RPC_URL || 'http://127.0.0.1:6800/jsonrpc';
const SECRET = process.env.ARIA2_SECRET || '';

let seq = 0;

/**
 * Call an aria2 JSON-RPC method. All ids are strings, all numbers come back
 * as strings — normalisation happens in the task mapper.
 */
export async function rpc(method, params = []) {
  const payload = {
    jsonrpc: '2.0',
    id: String(++seq),
    method,
    params: SECRET ? [`token:${SECRET}`, ...params] : params,
  };

  const res = await fetch(RPC_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(15000),
  });

  if (!res.ok) throw new Error(`aria2 rpc ${res.status} ${res.statusText}`);

  const json = await res.json();
  if (json.error) {
    const err = new Error(json.error.message || 'aria2 error');
    err.code = json.error.code;
    throw err;
  }
  return json.result;
}

export const ARIA2_KEYS = [
  'gid',
  'status',
  'totalLength',
  'completedLength',
  'uploadLength',
  'downloadSpeed',
  'uploadSpeed',
  'connections',
  'numSeeders',
  'seeder',
  'errorCode',
  'errorMessage',
  'dir',
  'files',
  'bittorrent',
  'infoHash',
  'followedBy',
  'following',
  'belongsTo',
  'verifiedLength',
  'verifyIntegrityPending',
  'numPieces',
  'pieceLength',
];

const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

function taskName(task) {
  const btName = task.bittorrent?.info?.name;
  if (btName) return btName;
  const filePath = task.files?.[0]?.path || '';
  if (filePath.startsWith('[METADATA]')) return filePath;
  return path.basename(filePath) || `任务 ${task.gid.slice(0, 6)}`;
}

function isMetadata(task) {
  const filePath = task.files?.[0]?.path || '';
  return filePath.startsWith('[METADATA]') && !task.bittorrent?.info?.name;
}

export function mapTask(task, { withFiles = false } = {}) {
  const total = num(task.totalLength);
  const completed = num(task.completedLength);
  const speed = num(task.downloadSpeed);

  const mapped = {
    gid: task.gid,
    status: task.status,
    name: taskName(task),
    dir: task.dir,
    total,
    completed,
    uploaded: num(task.uploadLength),
    down: speed,
    up: num(task.uploadSpeed),
    connections: num(task.connections),
    seeders: num(task.numSeeders),
    isTorrent: Boolean(task.bittorrent),
    infoHash: task.infoHash || null,
    errorCode: task.errorCode ? Number(task.errorCode) : 0,
    errorMessage: task.errorMessage || '',
    seeder: task.seeder === 'true',
    verifying: task.verifyIntegrityPending === 'true',
    metadata: isMetadata(task),
    filesCount: task.files?.length || 0,
    pieceLength: num(task.pieceLength),
    numPieces: num(task.numPieces),
    verifiedLength: num(task.verifiedLength),
    followedBy: task.followedBy || [],
    following: task.following || null,
    belongsTo: task.belongsTo || null,
    eta:
      task.status === 'active' && speed > 0 && total > completed
        ? Math.ceil((total - completed) / speed)
        : null,
  };

  if (withFiles) {
    mapped.files = (task.files || []).map((file) => ({
      index: Number(file.index),
      path: file.path,
      name: path.basename(file.path),
      length: num(file.length),
      completed: num(file.completedLength),
      selected: file.selected !== 'false',
      uris: (file.uris || []).map((u) => ({ uri: u.uri, status: u.status })),
    }));
    mapped.options = task.options || undefined;
  }

  return mapped;
}

export async function fetchState() {
  const [globalStat, active, waiting, stopped] = await Promise.all([
    rpc('aria2.getGlobalStat'),
    rpc('aria2.tellActive', [ARIA2_KEYS]),
    rpc('aria2.tellWaiting', [0, 500, ARIA2_KEYS]),
    rpc('aria2.tellStopped', [0, 200, ARIA2_KEYS]),
  ]);

  const tasks = [
    ...active.map((t) => mapTask(t)),
    ...waiting.map((t) => mapTask(t)),
    ...stopped.map((t) => mapTask(t)),
  ];

  return {
    stat: {
      down: num(globalStat.downloadSpeed),
      up: num(globalStat.uploadSpeed),
      active: num(globalStat.numActive),
      waiting: num(globalStat.numWaiting),
      stopped: num(globalStat.numStopped),
    },
    tasks,
  };
}

export async function fetchTask(gid) {
  // tellStatus omits runtime limits; getOption is where aria2 exposes them.
  const [task, options] = await Promise.all([
    rpc('aria2.tellStatus', [gid, ARIA2_KEYS]),
    rpc('aria2.getOption', [gid]).catch(() => null),
  ]);
  const mapped = mapTask(task, { withFiles: true });
  mapped.options = { ...(mapped.options || {}), ...(options || {}) };
  return mapped;
}
