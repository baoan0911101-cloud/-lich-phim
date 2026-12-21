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

    const fileBuffer = Buffer.from(await file.arrayBuffer());
    const extension = file.type === 'image/jpeg' ? 'jpg'
      : file.type === 'image/png' ? 'png'
      : file.type === 'image/webp' ? 'webp'
      : file.type === 'image/gif' ? 'gif'
      : file.type === 'image/avif' ? 'avif'
      : 'img';

    // Hash nội dung thực tế của ảnh (sau bước tối ưu ở trình duyệt).
    // Cùng một nội dung ảnh sẽ luôn có cùng tên trong thư mục /posters.
    const contentHash = require('node:crypto')
      .createHash('sha256')
      .update(fileBuffer)
      .digest('hex');
    const fileName = `${contentHash}.${extension}`;

    const imageKitForm = new FormData();
    imageKitForm.append(
      'file',
      new Blob([fileBuffer], { type: file.type }),
      fileName
    );
    imageKitForm.append('fileName', fileName);
    imageKitForm.append('folder', folder);
    // Không tạo hậu tố ngẫu nhiên và không cho phép ghi đè file trùng tên.
    imageKitForm.append('useUniqueFileName', 'false');
    imageKitForm.append('overwriteFile', 'false');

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

      // ImageKit từ chối file cùng tên khi overwriteFile=false.
      // Tên file được tạo từ SHA-256 nên trường hợp này là nội dung trùng.
      if (
        uploadResponse.status === 409 ||
        /already exists|file exists|duplicate/i.test(String(providerMessage))
      ) {
        return jsonError(
          'Ảnh này đã tồn tại trên ImageKit nên hệ thống không tải lên lần nữa. Hãy dùng URL ảnh đã có hoặc chọn ảnh khác.',
          409
        );
      }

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
