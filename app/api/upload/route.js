export const runtime = 'nodejs';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);

function jsonError(message, status = 400) {
  return Response.json({ success: false, error: message }, { status });
}

export async function POST(request) {
  try {
    const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!privateKey) {
      return jsonError('Máy chủ chưa cấu hình IMAGEKIT_PRIVATE_KEY.', 500);
    }

    if (!adminPassword) {
      return jsonError('Máy chủ chưa cấu hình ADMIN_PASSWORD.', 500);
    }

    const formData = await request.formData();
    const password = formData.get('password');
    const file = formData.get('file');

    if (typeof password !== 'string' || password !== adminPassword) {
      return jsonError('Sai mật khẩu quản trị.', 401);
    }

    if (!file || typeof file.arrayBuffer !== 'function') {
      return jsonError('Bạn chưa chọn ảnh cần tải lên.');
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return jsonError('Định dạng không hỗ trợ. Hãy dùng JPG, PNG, WEBP, GIF hoặc AVIF.');
    }

    if (file.size <= 0 || file.size > MAX_FILE_SIZE) {
      return jsonError('Ảnh phải có dung lượng từ 1 byte đến tối đa 10 MB.');
    }

    // Chỉ cho phép upload vào thư mục poster, tránh người dùng truyền đường dẫn tùy ý.
    const requestedFolder = String(formData.get('folder') || 'posters');
    const folder = requestedFolder === 'posters' ? '/posters' : '/posters';

    const originalName = String(file.name || 'poster');
    const extension = originalName.includes('.')
      ? originalName.split('.').pop().toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8)
      : 'jpg';
    const baseName = originalName
      .replace(/\.[^.]+$/, '')
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 70) || 'poster';
    const fileName = `${baseName}.${extension || 'jpg'}`;

    const imageKitForm = new FormData();
    imageKitForm.append(
      'file',
      new Blob([await file.arrayBuffer()], { type: file.type }),
      fileName
    );
    imageKitForm.append('fileName', fileName);
    imageKitForm.append('folder', folder);
    imageKitForm.append('useUniqueFileName', 'true');

    const authorization = Buffer
      .from(`${privateKey}:`, 'utf8')
      .toString('base64');

    const uploadResponse = await fetch('https://upload.imagekit.io/api/v1/files/upload', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authorization}`,
      },
      body: imageKitForm,
      cache: 'no-store',
    });

    const result = await uploadResponse.json().catch(() => ({}));

    if (!uploadResponse.ok || !result.url) {
      const providerMessage =
        result.message ||
        result.help ||
        result.error ||
        'ImageKit không thể nhận ảnh lúc này.';
      return jsonError(`Upload ImageKit thất bại: ${providerMessage}`, uploadResponse.status || 502);
    }

    return Response.json({
      success: true,
      url: result.url,
      fileId: result.fileId,
      name: result.name,
      filePath: result.filePath,
    });
  } catch (error) {
    console.error('ImageKit upload error:', error);
    return jsonError('Không thể tải ảnh lên. Vui lòng thử lại.', 500);
  }
}
