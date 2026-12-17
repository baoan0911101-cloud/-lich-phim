import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { existsSync } from 'fs';

// Giới hạn 10MB
const MAX_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const password = formData.get('password');
    const folder = formData.get('folder') || 'posters'; // posters | icons | qr

    // Kiểm tra mật khẩu admin
    if (password !== process.env.ADMIN_PASSWORD) {
      return Response.json({ error: 'Sai mật khẩu' }, { status: 401 });
    }

    if (!file || typeof file === 'string') {
      return Response.json({ error: 'Thiếu file' }, { status: 400 });
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return Response.json(
        { error: 'Chỉ hỗ trợ JPG, PNG, WEBP, GIF, AVIF' },
        { status: 400 }
      );
    }

    if (file.size > MAX_SIZE) {
      return Response.json(
        { error: 'Ảnh quá lớn (tối đa 10MB)' },
        { status: 400 }
      );
    }

    // Tạo tên file: slug + timestamp để không trùng
    const originalName = file.name || 'image';
    const ext = originalName.split('.').pop()?.toLowerCase() || 'jpg';
    const baseName = originalName
      .replace(/\.[^/.]+$/, '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .slice(0, 60) || 'image';

    const fileName = `${baseName}-${Date.now()}.${ext}`;

    // Đảm bảo thư mục tồn tại
    const uploadDir = path.join(process.cwd(), 'public', folder);
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    // Ghi file
    const buffer = Buffer.from(await file.arrayBuffer());
    const filePath = path.join(uploadDir, fileName);
    await writeFile(filePath, buffer);

    // Trả về URL public
    const publicUrl = `/${folder}/${fileName}`;
    return Response.json({ success: true, url: publicUrl, fileName });
  } catch (err) {
    console.error('Upload error:', err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}
