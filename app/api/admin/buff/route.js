import { query } from '@/lib/db';
import { getAdminDisplaySettings, saveAdminDisplaySettings } from '@/lib/adminSettings';

const MAX_ONLINE_BOOST = 1_000_000;
const MAX_MOVIE_LIKES = 10_000_000;

function safeInteger(value, max) {
  return Math.max(0, Math.min(max, Math.floor(Number(value) || 0)));
}

function responseSettings(settings, extra = {}) {
  return Response.json({ success: true, settings, ...extra });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { password, action } = body || {};

    if (!process.env.ADMIN_PASSWORD || password !== process.env.ADMIN_PASSWORD) {
      return Response.json({ error: 'Sai mật khẩu' }, { status: 401 });
    }

    const settings = await getAdminDisplaySettings();

    if (action === 'get') {
      return responseSettings(settings);
    }

    if (action === 'save_online') {
      const next = await saveAdminDisplaySettings({
        ...settings,
        onlineBoost: safeInteger(body.onlineBoost, MAX_ONLINE_BOOST),
      });
      return responseSettings(next);
    }

    if (action === 'save_online_random') {
      const min = safeInteger(body.min, MAX_ONLINE_BOOST);
      const max = safeInteger(body.max, MAX_ONLINE_BOOST);
      const next = await saveAdminDisplaySettings({
        ...settings,
        onlineRandom: {
          enabled: Boolean(body.enabled),
          min: Math.min(min, max),
          max: Math.max(min, max),
          mode: ['both', 'up', 'down'].includes(body.mode) ? body.mode : 'both',
          intervalSeconds: Math.max(1, Math.min(86_400, Math.floor(Number(body.intervalSeconds) || 60))),
        },
      });
      return responseSettings(next);
    }

    if (action === 'save_all_movie_likes' || action === 'random_all_movie_likes') {
      const movieResult = await query('SELECT id FROM movies');
      const min = safeInteger(body.min, MAX_MOVIE_LIKES);
      const max = Math.max(min, safeInteger(body.max, MAX_MOVIE_LIKES));
      const fixedValue = safeInteger(body.fakeLikes, MAX_MOVIE_LIKES);
      const movieLikes = {};

      for (const movie of movieResult.rows) {
        const id = String(movie.id);
        movieLikes[id] = action === 'random_all_movie_likes'
          ? min + Math.floor(Math.random() * (max - min + 1))
          : fixedValue;
      }

      const next = await saveAdminDisplaySettings({ ...settings, movieLikes });
      return responseSettings(next, { affected: movieResult.rows.length });
    }

    if (action === 'save_movie_likes') {
      const movieId = String(body.movieId || '').trim();
      if (!movieId) {
        return Response.json({ error: 'Vui lòng chọn phim trước.' }, { status: 400 });
      }

      const movieResult = await query('SELECT id FROM movies WHERE id::text = $1 LIMIT 1', [movieId]);
      if (movieResult.rows.length === 0) {
        return Response.json({ error: 'Không tìm thấy phim đã chọn.' }, { status: 404 });
      }

      const movieLikes = { ...settings.movieLikes };
      const fakeLikes = safeInteger(body.fakeLikes, MAX_MOVIE_LIKES);
      if (fakeLikes > 0) movieLikes[movieId] = fakeLikes;
      else delete movieLikes[movieId];

      const next = await saveAdminDisplaySettings({ ...settings, movieLikes });
      return responseSettings(next);
    }

    return Response.json({ error: 'Thao tác không hợp lệ.' }, { status: 400 });
  } catch (error) {
    console.error('Lỗi cấu hình số liệu hiển thị:', error);
    return Response.json({ error: 'Không thể cập nhật cấu hình. Vui lòng thử lại.' }, { status: 500 });
  }
}
