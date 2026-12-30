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
