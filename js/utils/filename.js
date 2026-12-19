/**
 * 导出文件名生成
 * （原先在 export.js 和 image-uploader.js 各写了一份）
 * 格式：rsdld-cover-YYYYMMDD-xxxxx.扩展名
 */

export function generateFilename(extension) {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const dateStr = `${year}${month}${day}`;

    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    let randomStr = '';
    for (let i = 0; i < 5; i++) {
        randomStr += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    return `rsdld-cover-${dateStr}-${randomStr}.${extension}`;
}