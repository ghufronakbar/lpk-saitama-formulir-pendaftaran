/**
 * Utilitas validasi & kompresi berkas di browser sebelum dikirim bersama formulir.
 * Validasi keamanan tetap ditegakkan ulang di server (DocumentStorage).
 */

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export const MAX_TERMS_PDF_BYTES = 10 * 1024 * 1024;

const MAX_SIDE = 2000;
const JPEG_QUALITY = 0.82;
const IMAGE_TYPES = ['image/jpeg', 'image/png'];
const IMAGE_AND_PDF_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];
const IMAGE_EXTENSIONS = /\.(jpe?g|png)$/i;
const IMAGE_AND_PDF_EXTENSIONS = /\.(jpe?g|png|pdf)$/i;

export function isAcceptedFile(file: File, allowsPdf: boolean): boolean {
    const types = allowsPdf ? IMAGE_AND_PDF_TYPES : IMAGE_TYPES;
    const ext = allowsPdf ? IMAGE_AND_PDF_EXTENSIONS : IMAGE_EXTENSIONS;

    return file.type ? types.includes(file.type) : ext.test(file.name);
}

export function isPdf(mimeOrFile: string | File): boolean {
    const mime = typeof mimeOrFile === 'string' ? mimeOrFile : mimeOrFile.type;

    return (
        mime === 'application/pdf' ||
        (typeof mimeOrFile !== 'string' && /\.pdf$/i.test(mimeOrFile.name))
    );
}

/** 1536000 → "1,5 MB" */
export function formatSize(bytes: number): string {
    if (bytes < 1024 * 1024) {
        return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    }

    return `${(bytes / 1024 / 1024).toLocaleString('id-ID', { maximumFractionDigits: 1 })} MB`;
}

/**
 * Perkecil foto (sisi terpanjang maks. 2000 px, JPEG) supaya upload lebih ringan.
 */
export async function compressImage(file: File): Promise<File> {
    if (isPdf(file)) {
        return file;
    }

    try {
        const bitmap = await createImageBitmap(file, {
            imageOrientation: 'from-image',
        });
        const scale = Math.min(
            1,
            MAX_SIDE / Math.max(bitmap.width, bitmap.height),
        );
        const width = Math.round(bitmap.width * scale);
        const height = Math.round(bitmap.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext('2d');

        if (!context) {
            bitmap.close();

            return file;
        }

        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, width, height);
        context.drawImage(bitmap, 0, 0, width, height);
        bitmap.close();

        const blob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob(resolve, 'image/jpeg', JPEG_QUALITY),
        );

        if (!blob || (scale === 1 && blob.size >= file.size)) {
            return file;
        }

        return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', {
            type: 'image/jpeg',
        });
    } catch {
        return file;
    }
}
