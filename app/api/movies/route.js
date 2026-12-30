import { getBuffSettingsSafe } from '@/lib/buffSettings';
import { query } from '@/lib/db';

// GET: lấy danh sách phim (ẩn phim chưa đến giờ xem)
export async function GET() {
  try {
    // 🎯 Lọc phim:
    // - KHÔNG có trong schedule với show_at tương lai
    // - HOẶC không có schedule nào
    const moviesResult = await query(
      `SELECT m.* FROM movies m
       WHERE NOT EXISTS (
         SELECT 1 FROM schedule s
         WHERE s.movie_id = m.id
           AND s.show_at IS NOT NULL
           AND s.show_at > NOW()
       )
       ORDER BY COALESCE(m.updated_at, m.created_at) DESC`
    );

    const seasonsResult = await query(
      'SELECT * FROM seasons ORDER BY movie_id, sort_order'
    );

    const seasonsByMovie = {};
    seasonsResult.rows.forEach((s) => {
      if (!seasonsByMovie[s.movie_id]) seasonsByMovie[s.movie_id] = [];
      seasonsByMovie[s.movie_id].push(s);
    });

    const buffSettings = await getBuffSettingsSafe();
    const movies = moviesResult.rows.map((m) => {
      const realLikes = Math.max(0, Number(m.likes) || 0);
      const fakeLikes = buffSettings.movieLikes[String(m.id)] || 0;

      return {
        ...m,
        // Lượt tim thật giữ nguyên trong likes; likes_display chỉ dùng để hiển thị.
        likes: realLikes,
        likes_real: realLikes,
        likes_fake: fakeLikes,
        likes_display: realLikes + fakeLikes,
        seasons: seasonsByMovie[m.id] || [],
      };
    });

    return Response.json({ movies });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}

// POST: thêm phim mới
export async function POST(request) {
  try {
    const body = await request.json();
    const { password, movie } = body;

    if (password !== process.env.ADMIN_PASSWORD) {
      return Response.json({ error: 'Sai mật khẩu' }, { status: 401 });
    }

    if (!movie?.id || !movie?.title) {
      return Response.json({ error: 'Thiếu thông tin' }, { status: 400 });
    }

    // 🎯 Đã thêm cột likes vào lệnh INSERT (mặc định là 0)
    await query(
      `INSERT INTO movies (id, title, title_goc, poster, season, tags, total_duration, overview, custom_links, likes, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW(), NOW())`,
      [
        movie.id,
        movie.title,
        movie.title_goc || null,
        movie.poster || null,
        movie.season || null,
        movie.tags || [],
        movie.total_duration || null,
        movie.overview || null,
        JSON.stringify(movie.custom_links || []),
        0, // Số lượt tim mặc định khi tạo mới
        'HÔM NAY',
      ]
    );

    if (movie.seasons?.length) {
      for (let i = 0; i < movie.seasons.length; i++) {
        const s = movie.seasons[i];
        await query(
          `INSERT INTO seasons (movie_id, name, duration, facebook, youtube, sort_order)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [
            movie.id,
            s.name,
            s.duration || null,
            s.facebook || null,
            s.youtube || null,
            i,
          ]
        );
      }
    }

    return Response.json({ success: true, id: movie.id });
  } catch (err) {
    if (err.code === '23505') {
      return Response.json(
        { error: 'Phim đã tồn tại (trùng id)' },
        { status: 400 }
      );
    }
    return Response.json({ error: err.message }, { status: 500 });
  }
}
