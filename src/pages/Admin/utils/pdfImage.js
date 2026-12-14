/**
 * pdfImage.js
 * Shared image loader for the admin PDF builders.
 *
 * Images are embedded at their rendered size (not their natural resolution)
 * and re-encoded as JPEG, which keeps the generated PDFs small: a 12 mm
 * thumbnail needs ~128 px at print resolution, not the ~1000 px of the
 * source photo. The brand banner is capped at ~200 DPI for full bleed.
 */

const DEFAULT_MAX_SIZE = 128;
const DEFAULT_QUALITY = 0.78;

// One entry per unique src + encoding options. Concurrent calls share the
// same promise; failures are not cached so a transient error can retry.
const imageCache = new Map();

const buildCacheKey = (src, options) =>
    [
        src,
        options.maxWidth ?? DEFAULT_MAX_SIZE,
        options.maxHeight ?? DEFAULT_MAX_SIZE,
        options.mimeType ?? 'image/jpeg',
        options.quality ?? DEFAULT_QUALITY,
    ].join('|');

const loadImage = (src, options) =>
    new Promise((resolve) => {
        const {
            maxWidth = DEFAULT_MAX_SIZE,
            maxHeight = DEFAULT_MAX_SIZE,
            mimeType = 'image/jpeg',
            quality = DEFAULT_QUALITY,
        } = options;

        const img = new Image();
        img.crossOrigin = 'anonymous';

        img.onload = () => {
            try {
                const scale = Math.min(
                    1,
                    maxWidth / img.naturalWidth,
                    maxHeight / img.naturalHeight
                );
                const width = Math.max(1, Math.round(img.naturalWidth * scale));
                const height = Math.max(1, Math.round(img.naturalHeight * scale));

                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;

                const ctx = canvas.getContext('2d');
                if (mimeType === 'image/jpeg') {
                    // JPEG has no alpha channel: fill white so transparent
                    // sources don't come out with a black background.
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, width, height);
                }
                ctx.drawImage(img, 0, 0, width, height);

                resolve(canvas.toDataURL(mimeType, quality));
            } catch {
                // CORS-tainted image or canvas failure: skip it instead of
                // hanging the PDF.
                resolve(null);
            }
        };

        img.onerror = () => resolve(null);
        img.src = src;
    });

/**
 * Load an image and return a downscaled, compressed data URL.
 *
 * @param {string} src - Image URL or bundled asset URL.
 * @param {{ maxWidth?: number, maxHeight?: number, mimeType?: string, quality?: number }} [options]
 * @returns {Promise<string|null>} Data URL, or null when the image cannot load.
 */
export const loadImageAsDataUrl = (src, options = {}) => {
    const key = buildCacheKey(src, options);
    const cached = imageCache.get(key);
    if (cached) return cached;

    const promise = loadImage(src, options).then((dataUrl) => {
        if (!dataUrl) imageCache.delete(key);
        return dataUrl;
    });

    imageCache.set(key, promise);
    return promise;
};
