import { query } from '@/lib/db';

const DEFAULT_SETTINGS = {
  onlineBoost: 0,
  movieLikes: {},
  onlineRandom: {
    enabled: false,
    min: 0,
    max: 0,
    mode: 'both',
    intervalSeconds: 60,
    currentDelta: 0,
    nextUpdateAt: 0,
  },
};

let tableReady = false;

function normalizeCount(value, max = 10000000) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return 0;
  return Math.max(0, Math.min(max, Math.floor(parsed)));
}

function normalizeSignedCount(value, max = 1000000) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return 0;
  return Math.max(-max, Math.min(max, Math.trunc(parsed)));
}

function normalizeSettings(value) {
  const raw = value && typeof value === 'object' ? value : {};
  const rawMovieLikes = raw.movieLikes && typeof raw.movieLikes === 'object'
    ? raw.movieLikes
    : {};
  const movieLikes = {};

  for (const [movieId, count] of Object.entries(rawMovieLikes)) {
    const normalized = normalizeCount(count);
    if (normalized > 0) movieLikes[String(movieId)] = normalized;
  }

  const random = raw.onlineRandom && typeof raw.onlineRandom === 'object' ? raw.onlineRandom : {};
  const min = normalizeCount(random.min, 1000000);
  const max = Math.max(min, normalizeCount(random.max, 1000000));
  const mode = ['up', 'down', 'both'].includes(random.mode) ? random.mode : 'both';
  const intervalSeconds = Math.max(1, Math.min(86400, normalizeCount(random.intervalSeconds ?? 60, 86400)));
  const currentDelta = normalizeSignedCount(random.currentDelta, 1000000);
  const nextUpdateAt = normalizeCount(random.nextUpdateAt, Number.MAX_SAFE_INTEGER);

  return {
    onlineBoost: normalizeCount(raw.onlineBoost, 1000000),
    movieLikes,
    onlineRandom: {
      enabled: Boolean(random.enabled),
      min,
      max,
      mode,
      intervalSeconds,
      currentDelta,
      nextUpdateAt,
    },
  };
}

async function ensureSettingsTable() {
  if (tableReady) return;

  const defaultJson = JSON.stringify(DEFAULT_SETTINGS);
  await query(`
    CREATE TABLE IF NOT EXISTS site_metric_buffs (
      id SMALLINT PRIMARY KEY CHECK (id = 1),
      settings JSONB NOT NULL DEFAULT '${defaultJson}'::jsonb,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  await query(
    `INSERT INTO site_metric_buffs (id, settings)
     VALUES (1, $1::jsonb)
     ON CONFLICT (id) DO NOTHING`,
    [defaultJson]
  );

  tableReady = true;
}

export async function getBuffSettings() {
  await ensureSettingsTable();
  const result = await query(
    'SELECT settings FROM site_metric_buffs WHERE id = 1'
  );
  return normalizeSettings(result.rows[0]?.settings);
}

export async function getBuffSettingsSafe() {
  try {
    return await getBuffSettings();
  } catch (error) {
    console.error('Không đọc được cấu hình buff số liệu:', error);
    return normalizeSettings(DEFAULT_SETTINGS);
  }
}

export async function saveBuffSettings(settings) {
  await ensureSettingsTable();
  const normalized = normalizeSettings(settings);
  await query(
    `UPDATE site_metric_buffs
     SET settings = $1::jsonb, updated_at = NOW()
     WHERE id = 1`,
    [JSON.stringify(normalized)]
  );
  return normalized;
}

export function sanitizeBuffCount(value, max = 10000000) {
  return normalizeCount(value, max);
}
