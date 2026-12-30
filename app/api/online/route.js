import { getBuffSettingsSafe } from '@/lib/buffSettings';
import { query } from '@/lib/db';

export async function GET(request) {
  try {
    // Xoá những user không hoạt động quá 2 phút
    await query("DELETE FROM online_users WHERE last_seen < NOW() - INTERVAL '2 minutes'");

    // Đếm số user đang online
    const result = await query('SELECT COUNT(*) as count FROM online_users');
    const realOnline = Math.max(1, parseInt(result.rows[0].count, 10) || 0);
    const settings = await getBuffSettingsSafe();
    const randomConfig = settings.onlineRandom || { enabled: false, min: 0, max: 0, mode: 'both' };
    let randomDelta = 0;
    if (randomConfig.enabled && randomConfig.max > 0) {
      const amount = Math.floor(Math.random() * (randomConfig.max - randomConfig.min + 1)) + randomConfig.min;
      if (randomConfig.mode === 'up') randomDelta = amount;
      else if (randomConfig.mode === 'down') randomDelta = -amount;
      else randomDelta = Math.random() < 0.5 ? amount : -amount;
    }
    const simulatedOnline = (settings.onlineBoost || 0) + randomDelta;
    const online = Math.max(1, realOnline + simulatedOnline);

    return Response.json({ online, realOnline, simulatedOnline, randomDelta });
  } catch (err) {
    return Response.json({ online: 1 });
  }
}

export async function POST(request) {
  try {
    const { userId } = await request.json();
    
    // Cập nhật hoặc thêm user mới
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
