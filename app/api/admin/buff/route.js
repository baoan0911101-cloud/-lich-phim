import { query } from '@/lib/db';
import {
  getBuffSettings,
  saveBuffSettings,
  sanitizeBuffCount,
} from '@/lib/buffSettings';

export async function POST(request) {
  try {
    const body = await request.json();
    const { password, action } = body || {};

    if (password !== process.env.ADMIN_PASSWORD) {
      return Response.json({ error: 'Sai mật khẩu quản trị' }, { status: 401 });
    }

    const settings = await getBuffSettings();

    if (action === 'get') {
      return Response.json({ success: true, settings });
    }

    if (action === 'save_online') {
      const onlineBoost = sanitizeBuffCount(body.onlineBoost, 1000000);
      const saved = await saveBuffSettings({ ...settings, onlineBoost });
      return Response.json({ success: true, settings: saved });
    }

    if (action === 'save_online_random') {
      const min = sanitizeBuffCount(body.min, 1000000);
      const max = Math.max(min, sanitizeBuffCount(body.max, 1000000));
      const mode = ['up', 'down', 'both'].includes(body.mode) ? body.mode : 'both';
      const enabled = Boolean(body.enabled);
      const intervalSeconds = Math.max(1, Math.min(86400, sanitizeBuffCount(body.intervalSeconds ?? 60, 86400)));
      const onlineRandom = {
        enabled,
        min,
        max,
        mode,
        intervalSeconds,
        // Bắt đầu một chu kỳ mới kể từ lúc lưu cấu hình.
        currentDelta: 0,
        nextUpdateAt: enabled ? Math.floor(Date.now() / 1000) + intervalSeconds : 0,
      };
      const saved = await saveBuffSettings({ ...settings, onlineRandom });
      return Response.json({ success: true, settings: saved });
    }

    if (action === 'save_all_movie_likes' || action === 'random_all_movie_likes') {
      const movieResult = await query('SELECT id FROM movies');
      const movieLikes = { ...settings.movieLikes };
      const min = sanitizeBuffCount(body.min, 10000000);
      const max = Math.max(min, sanitizeBuffCount(body.max, 10000000));
      const fixed = sanitizeBuffCount(body.fakeLikes);
      for (const row of movieResult.rows) {
        const movieId = String(row.id);
        const value = action === 'random_all_movie_likes'
          ? Math.floor(Math.random() * (max - min + 1)) + min
          : fixed;
        if (value > 0) movieLikes[movieId] = value;
        else delete movieLikes[movieId];
      }
      const saved = await saveBuffSettings({ ...settings, movieLikes });
      return Response.json({ success: true, settings: saved, affected: movieResult.rows.length });
    }

    if (action === 'save_movie_likes') {
      const movieId = String(body.movieId || '').trim();
      if (!movieId) {
        return Response.json({ error: 'Vui lòng chọn phim' }, { status: 400 });
      }

      const exists = await query('SELECT id FROM movies WHERE id = $1', [movieId]);
      if (exists.rows.length === 0) {
        return Response.json({ error: 'Không tìm thấy phim' }, { status: 404 });
      }

      const fakeLikes = sanitizeBuffCount(body.fakeLikes);
      const movieLikes = { ...settings.movieLikes };

      if (fakeLikes > 0) movieLikes[movieId] = fakeLikes;
      else delete movieLikes[movieId];

      const saved = await saveBuffSettings({ ...settings, movieLikes });
      return Response.json({ success: true, settings: saved });
    }

    return Response.json({ error: 'Thao tác không hợp lệ' }, { status: 400 });
  } catch (error) {
    console.error('Lỗi cập nhật buff số liệu:', error);
    return Response.json(
      { error: 'Không thể lưu cấu hình buff. Vui lòng kiểm tra kết nối cơ sở dữ liệu.' },
      { status: 500 }
    );
  }
}
