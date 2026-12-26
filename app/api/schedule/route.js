import { query } from '@/lib/db';

export async function GET() {
  try {
    // Đảm bảo có cột lưu thời điểm phim thực tế được đăng.
    // Dùng TIMESTAMP không timezone vì show_at của lịch cũng đang lưu giờ Việt Nam.
    await query(
      `ALTER TABLE movies
       ADD COLUMN IF NOT EXISTS published_at TIMESTAMP`
    );

    // Khi lịch đến hạn, ghi nhận thời điểm đăng thực tế lên phim
    // trước khi xóa lịch đã hoàn tất.
    await query(
      `UPDATE movies AS m
       SET published_at = NOW() AT TIME ZONE 'Asia/Ho_Chi_Minh',
           updated_at = NOW() AT TIME ZONE 'Asia/Ho_Chi_Minh'
       WHERE EXISTS (
         SELECT 1
         FROM schedule AS s
         WHERE s.movie_id = m.id
           AND s.show_at IS NOT NULL
           AND s.show_at <= NOW() AT TIME ZONE 'Asia/Ho_Chi_Minh'
       )`
    );

    // Xoá lịch đã qua show_at sau khi đã ghi nhận ngày đăng.
    await query(
      `DELETE FROM schedule
       WHERE show_at IS NOT NULL
         AND show_at <= NOW() AT TIME ZONE 'Asia/Ho_Chi_Minh'`
    );

    // Xoá lịch "HÔM NAY" từ hôm qua
    await query(
      `DELETE FROM schedule 
       WHERE day = 'HÔM NAY'
         AND DATE(created_at) < CURRENT_DATE`
    );

    // Xoá lịch "NGÀY MAI" đã qua
    await query(
      `DELETE FROM schedule 
       WHERE day = 'NGÀY MAI'
         AND DATE(created_at) < CURRENT_DATE - INTERVAL '1 day'`
    );

    const result = await query(
      'SELECT * FROM schedule ORDER BY day, sort_order, id'
    );
    return Response.json({ schedule: result.rows });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { password, item, seasons } = await request.json();

    if (password !== process.env.ADMIN_PASSWORD) {
      return Response.json({ error: 'Sai mật khẩu' }, { status: 401 });
    }

    if (!item?.day || !item?.title) {
      return Response.json({ error: 'Thiếu thông tin' }, { status: 400 });
    }

    // 🎯 TÍNH sort_order MỚI
    const maxOrder = await query(
      'SELECT COALESCE(MAX(sort_order), 0) as max_order FROM schedule WHERE day = $1',
      [item.day]
    );

    const sortOrder = (maxOrder.rows[0]?.max_order || 0) + 1;

    // 🎯 NẾU CÓ movie_id VÀ CHƯA CÓ PHIM → TẠO PHIM MỚI + TẬP
    if (item.movie_id) {
      const existMovie = await query(
        'SELECT id FROM movies WHERE id = $1',
        [item.movie_id]
      );

      if (existMovie.rows.length === 0) {
        // Tạo phim mới
        await query(
          `INSERT INTO movies (id, title, title_goc, poster, season, tags, total_duration, overview, custom_links, status, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW())`,
          [
            item.movie_id,
            item.title,
            item.title_goc || null,
            item.poster || null,
            item.season || null,
            item.tags || [],
            item.total_duration || null,
            item.overview || null,
            JSON.stringify(item.custom_links || []),
            'HÔM NAY',
          ]
        );

        // 🎯 LƯU TẬP PHIM (seasons)
        if (seasons?.length) {
          for (let i = 0; i < seasons.length; i++) {
            const s = seasons[i];
            await query(
              `INSERT INTO seasons (movie_id, name, duration, facebook, youtube, sort_order)
               VALUES ($1, $2, $3, $4, $5, $6)`,
              [
                item.movie_id,
                s.name || `Phần ${i + 1}`,
                s.duration || null,
                s.facebook || null,
                s.youtube || null,
                i,
              ]
            );
          }
        }
      }
    }

    // 🎯 XỬ LÝ TIMEZONE CHO show_at
    // Input: "2026-10-11T12:25" (giờ VN - UTC+7)
    // DB: TIMESTAMP WITHOUT TIME ZONE
    // → Lưu thẳng số giờ VN vào DB, KHÔNG convert
    let showAtValue = null;
    if (item.show_at) {
      // Nếu có dạng "YYYY-MM-DDTHH:MM" → giữ nguyên (đã là giờ VN)
      // PostgreSQL sẽ hiểu đây là timestamp không timezone
      showAtValue = item.show_at.replace('T', ' ');
      // VD: "2026-10-11T12:25" → "2026-10-11 12:25:00"
      if (showAtValue.length === 16) {
        showAtValue += ':00';
      }
    }

    // 🎯 INSERT LỊCH CHIẾU
    const result = await query(
      `INSERT INTO schedule (day, date, movie_id, title, poster, season, status, show_at, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        item.day,
        item.date || '',
        item.movie_id || null,
        item.title,
        item.poster || null,
        item.season || null,
        item.status || 'Sắp chiếu',
        showAtValue,
        sortOrder,
      ]
    );

    return Response.json({ success: true, item: result.rows[0] });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { password } = await request.json();

    if (password !== process.env.ADMIN_PASSWORD) {
      return Response.json({ error: 'Sai mật khẩu' }, { status: 401 });
    }

    await query('DELETE FROM schedule');
    return Response.json({ success: true });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
