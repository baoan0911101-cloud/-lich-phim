import { getBuffSettingsSafe } from '@/lib/buffSettings';
import { query } from '@/lib/db';

export async function GET(request, { params }) {
  try {
    const { id } = params;

    const movieResult = await query('SELECT * FROM movies WHERE id = $1', [id]);
    if (movieResult.rows.length === 0) {
      return Response.json({ error: 'Không tìm thấy phim' }, { status: 404 });
    }

    const movie = movieResult.rows[0];
    const buffSettings = await getBuffSettingsSafe();
    const realLikes = Math.max(0, Number(movie.likes) || 0);
    const fakeLikes = buffSettings.movieLikes[String(movie.id)] || 0;
    movie.likes_real = realLikes;
    movie.likes_fake = fakeLikes;
    movie.likes_display = realLikes + fakeLikes;

    // 🎯 Lấy show_at từ schedule (nếu có)
    const scheduleResult = await query(
      `SELECT show_at FROM schedule 
       WHERE movie_id = $1 AND show_at IS NOT NULL 
       ORDER BY show_at DESC LIMIT 1`,
      [id]
    );

    if (scheduleResult.rows.length > 0) {
      movie.show_at = scheduleResult.rows[0].show_at;
    }

    const seasonsResult = await query(
      'SELECT * FROM seasons WHERE movie_id = $1 ORDER BY sort_order',
      [id]
    );

    return Response.json({
      movie: { ...movie, seasons: seasonsResult.rows },
    });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
