import { put } from '@vercel/blob';

const MAX_SIZE = 4 * 1024 * 1024; // 4MB — dưới giới hạn 4.5MB của Vercel Serverless
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];

export async function POST(request) {
  try {
    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      return Response.json(
        { error: 'Thiếu BLOB_READ_WRITE_TOKEN. Hãy kiểm tra biến môi trường trên Vercel.' },
        { status: 500 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file');
    const password = formData.get('password');
    const rawFolder = formData.get('folder') || 'posters';

    // Chỉ cho phép các thư mục hợp lệ
    const folder = ['posters', 'icons', 'qr'].includes(rawFolder)
      ? rawFolder
      : 'posters';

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
        { error: 'Ảnh quá lớn (tối đa 4MB)' },
        { status: 400 }
      );
    }

    // Tạo tên file sạch
    const originalName = file.name || 'image';
    const ext = originalName.split('.').pop()?.toLowerCase() || 'jpg';
    const baseName =
      originalName
        .replace(/\.[^/.]+$/, '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/[^a-z0-9\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-')
        .slice(0, 60) || 'image';

    const pathname = `${folder}/${baseName}-${Date.now()}.${ext}`;

    // Upload lên Vercel Blob (Public)
    const blob = await put(pathname, file, {
      access: 'public',
      addRandomSuffix: true,
      contentType: file.type,
    });

    return Response.json({
      success: true,
      url: blob.url,
      fileName: blob.pathname,
    });
  } catch (err) {
    console.error('Upload error:', err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}
