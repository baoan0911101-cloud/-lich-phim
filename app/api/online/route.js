import { getBuffSettingsSafe } from '@/lib/buffSettings';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

/**
 * Chỉ tạo mức biến động mới khi đã tới nextUpdateAt.
 * Câu UPDATE có khóa hàng giúp nhiều trình duyệt gọi cùng lúc vẫn chỉ
 * tạo một mức ngẫu nhiên cho mỗi chu kỳ.
 */
async function advanceOnlineRandomIfDue() {
  await query(`
    WITH due AS (
      SELECT
        id,
        settings,
        GREATEST(0, COALESCE((settings->'onlineRandom'->>'min')::int, 0)) AS min_value,
        GREATEST(
          GREATEST(0, COALESCE((settings->'onlineRandom'->>'min')::int, 0)),
          COALESCE((settings->'onlineRandom'->>'max')::int, 0)
        ) AS max_value,
        GREATEST(1, COALESCE((settings->'onlineRandom'->>'intervalSeconds')::int, 60)) AS interval_seconds
      FROM site_metric_buffs
      WHERE id = 1
        AND COALESCE((settings->'onlineRandom'->>'enabled')::boolean, false) = true
        AND COALESCE(NULLIF(settings->'onlineRandom'->>'nextUpdateAt', '')::numeric, 0)
            <= EXTRACT(EPOCH FROM NOW())
      FOR UPDATE
    ), picked AS (
      SELECT
        due.*,
        (floor(random() * (max_value - min_value + 1))::int + min_value) AS amount
      FROM due
    )
    UPDATE site_metric_buffs AS target
    SET settings = jsonb_set(
      picked.settings,
      '{onlineRandom}',
      (picked.settings->'onlineRandom') || jsonb_build_object(
        'currentDelta',
          CASE
            WHEN COALESCE(picked.settings->'onlineRandom'->>'mode', 'both') = 'up' THEN picked.amount
            WHEN COALESCE(picked.settings->'onlineRandom'->>'mode', 'both') = 'down' THEN -picked.amount
            WHEN random() < 0.5 THEN picked.amount
            ELSE -picked.amount
          END,
        'nextUpdateAt', floor(EXTRACT(EPOCH FROM NOW()))::bigint + picked.interval_seconds
      ),
      true
    ),
    updated_at = NOW()
    FROM picked
    WHERE target.id = picked.id
  `);
}

export async function GET() {
  try {
    // Xóa những user không hoạt động quá 2 phút.
    await query("DELETE FROM online_users WHERE last_seen < NOW() - INTERVAL '2 minutes'");

    // Đếm số user đang online thật.
    const result = await query('SELECT COUNT(*) as count FROM online_users');
    const realOnline = Math.max(1, parseInt(result.rows[0].count, 10) || 0);

    // Đảm bảo bảng cấu hình đã được tạo trước khi chạy câu UPDATE chu kỳ.
    await getBuffSettingsSafe();
    await advanceOnlineRandomIfDue();
    const settings = await getBuffSettingsSafe();
    const randomConfig = settings.onlineRandom || {};
    const randomDelta = randomConfig.enabled ? Number(randomConfig.currentDelta) || 0 : 0;
    const simulatedOnline = (settings.onlineBoost || 0) + randomDelta;
    const online = Math.max(1, realOnline + simulatedOnline);

    return Response.json({
      online,
      realOnline,
      simulatedOnline,
      randomDelta,
      refreshIntervalSeconds: randomConfig.enabled ? randomConfig.intervalSeconds : 30,
      nextUpdateAt: randomConfig.enabled ? randomConfig.nextUpdateAt : 0,
    }, {
      headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' },
    });
  } catch (err) {
    console.error('Không thể lấy số online:', err);
    return Response.json({ online: 1, refreshIntervalSeconds: 30 }, { status: 200 });
  }
}

export async function POST(request) {
  try {
    const { userId } = await request.json();
    if (!userId || typeof userId !== 'string') {
      return Response.json({ error: 'Thiếu userId hợp lệ' }, { status: 400 });
    }

    // Cập nhật hoặc thêm user mới.
    await query(`
      INSERT INTO online_users (id, last_seen)
      VALUES ($1, NOW())
      ON CONFLICT (id) DO UPDATE SET last_seen = NOW()
    `, [userId]);

    return Response.json({ success: true });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
