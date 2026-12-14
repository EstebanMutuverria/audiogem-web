/**
 * budgetPdf.js
 * Premium PDF budget builder using jsPDF.
 * Renders a professionally-designed document with:
 *  – Dark header band with company logo
 *  – Styled metadata section
 *  – Table with alternating row colors
 *  – Summary / totals block
 *  – Footer with branding
 *
 * Receives only public fields (name, price, quantity, subtotal, image);
 * `base_price` is never part of this interface.
 */

import { jsPDF } from 'jspdf';
import { formatPrice } from '../../../utils/price';
import { loadImageAsDataUrl } from './pdfImage';
import bannerSrc from '../../../assets/imagenes-audiogem/pdf-banner.png';

/* ─── Layout constants ────────────────────────────────────────── */
const MARGIN = 14;
const PAGE_WIDTH = 210; // A4 mm
const PAGE_HEIGHT = 297; // A4 mm
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;
// Cropped brand banner (pdf-banner.png, logo band only): 2048x351 px
const BANNER_ASPECT = 2048 / 351;
const HEADER_BAND_H = PAGE_WIDTH / BANNER_ASPECT;

/* ─── Image embedding constants ───────────────────────────────── */
// Images are embedded downscaled and JPEG-compressed so the PDF stays
// light: ~200 DPI for the full-bleed banner and ~270 DPI for 12 mm
// thumbnails, which is indistinguishable in print.
const BANNER_MAX_WIDTH = 1600;
const BANNER_QUALITY = 0.8;
const THUMB_MAX_SIZE = 128;
const THUMB_QUALITY = 0.78;

/* ─── Color palette ───────────────────────────────────────────── */
const COLORS = {
    headerBg: [18, 18, 24],        // Near-black
    headerText: [255, 255, 255],    // White
    accent: [0, 150, 255],          // Electric blue
    accentDark: [0, 120, 210],      // Darker blue for contrast
    textPrimary: [30, 30, 40],      // Dark charcoal
    textSecondary: [100, 100, 115], // Muted gray
    tableHeaderBg: [10, 10, 14],    // Near-black, matches the banner band
    tableHeaderText: [255, 255, 255],
    tableRowEven: [245, 247, 252],  // Very light blue-gray
    tableRowOdd: [255, 255, 255],   // White
    tableBorder: [220, 225, 235],   // Subtle border
    totalBg: [10, 10, 14],          // Near-black total block
    divider: [200, 205, 215],       // Soft divider
    footerBg: [245, 247, 252],
    footerText: [120, 125, 135],
};

/* ─── Table column definitions ────────────────────────────────── */
const COL_IMG_W = 16;
const COL_PRODUCT_W = 66;
const COL_QTY_W = 22;
const COL_PRICE_W = 40;
const COL_SUBTOTAL_W =
    CONTENT_WIDTH - COL_IMG_W - COL_PRODUCT_W - COL_QTY_W - COL_PRICE_W;

const COLUMNS = [
    { label: '', x: MARGIN, width: COL_IMG_W, align: 'center' },
    { label: 'Producto', x: MARGIN + COL_IMG_W, width: COL_PRODUCT_W, align: 'left' },
    { label: 'Cant.', x: MARGIN + COL_IMG_W + COL_PRODUCT_W, width: COL_QTY_W, align: 'center' },
    { label: 'Precio Unit.', x: MARGIN + COL_IMG_W + COL_PRODUCT_W + COL_QTY_W, width: COL_PRICE_W, align: 'right' },
    { label: 'Subtotal', x: MARGIN + COL_IMG_W + COL_PRODUCT_W + COL_QTY_W + COL_PRICE_W, width: COL_SUBTOTAL_W, align: 'right' },
];

const TABLE_HEADER_HEIGHT = 10;
const ROW_PADDING = 2;
const ROW_MIN_HEIGHT = 9;
const IMG_SIZE = 12;
// Approx line height (mm) for 9.5pt Helvetica: 9.5 * 1.15 * (25.4 / 72) ≈ 3.85
const LINE_HEIGHT = 3.9;
// Rows must end above this y so the TOTAL block and the footer (y=275) fit.
const TABLE_BOTTOM_LIMIT = PAGE_HEIGHT - 45;
const PAGE_TOP = MARGIN;

/* ─── Helpers ─────────────────────────────────────────────────── */

/**
 * Sanitize client name for safe filenames.
 */
export const sanitizeFilename = (name) => {
    if (!name) return '';
    return name
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/\s+/g, '_')
        .replace(/[^a-zA-Z0-9_-]/g, '');
};

/**
 * Draw rounded rectangle.
 */
const roundedRect = (doc, x, y, w, h, r, style = 'F') => {
    doc.roundedRect(x, y, w, h, r, r, style);
};

/* ─── Section renderers ───────────────────────────────────────── */

/**
 * Draw the brand banner image full-bleed across the top of the page,
 * then the document title and date below it (right side).
 * Returns the Y coordinate after the header.
 */
const drawHeader = (doc, header, bannerData) => {
    if (bannerData) {
        doc.addImage(bannerData, 'JPEG', 0, 0, PAGE_WIDTH, HEADER_BAND_H);
    } else {
        // Fallback dark band if the banner image fails to load
        doc.setFillColor(...COLORS.headerBg);
        doc.rect(0, 0, PAGE_WIDTH, HEADER_BAND_H, 'F');
        doc.setFillColor(...COLORS.accent);
        doc.rect(0, HEADER_BAND_H, PAGE_WIDTH, 1.2, 'F');
    }

    // Title below the banner (right side)
    const titleY = HEADER_BAND_H + 11;
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(15);
    doc.setTextColor(...COLORS.textPrimary);
    doc.text('PRESUPUESTO', PAGE_WIDTH - MARGIN, titleY, { align: 'right' });

    // Date below title
    if (header.date) {
        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(9.5);
        doc.setTextColor(...COLORS.textSecondary);
        doc.text(header.date, PAGE_WIDTH - MARGIN, titleY + 6, { align: 'right' });
    }

    return HEADER_BAND_H + 21;
};

/**
 * Draw the metadata cards (client, vehicle, validity).
 */
const drawMetadata = (doc, header, startY) => {
    let y = startY + 10;

    const fields = [
        { label: 'Cliente', value: header.clientName },
        { label: 'Vehículo', value: header.vehicle },
        { label: 'Validez', value: header.validity },
    ].filter((f) => f.value);

    if (fields.length === 0) return y;

    // Info card background
    const cardHeight = fields.length * 8 + 10;
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(...COLORS.tableBorder);
    doc.setLineWidth(0.3);
    roundedRect(doc, MARGIN, y, CONTENT_WIDTH, cardHeight, 3, 'FD');

    // Accent left border
    doc.setFillColor(...COLORS.accent);
    roundedRect(doc, MARGIN, y, 2.5, cardHeight, 1.2, 'F');

    y += 7;

    fields.forEach((field) => {
        // Label
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(...COLORS.textSecondary);
        doc.text(`${field.label}:`, MARGIN + 8, y);

        // Value
        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(...COLORS.textPrimary);
        doc.text(String(field.value), MARGIN + 35, y);

        y += 8;
    });

    return y + 6;
};

/**
 * Draw the table header band. Returns the y where data rows start.
 */
const drawTableHeader = (doc, y) => {
    doc.setFillColor(...COLORS.tableHeaderBg);
    roundedRect(doc, MARGIN, y, CONTENT_WIDTH, TABLE_HEADER_HEIGHT, 2, 'F');

    // Accent line along the bottom edge of the header band
    doc.setFillColor(...COLORS.accent);
    doc.rect(MARGIN + 3, y + TABLE_HEADER_HEIGHT - 1, CONTENT_WIDTH - 6, 1, 'F');

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...COLORS.tableHeaderText);

    const headerTextY = y + 7;
    COLUMNS.forEach((col) => {
        if (!col.label) return;
        const textX =
            col.align === 'right'
                ? col.x + col.width - 3
                : col.align === 'center'
                    ? col.x + col.width / 2
                    : col.x + 3;
        doc.text(col.label, textX, headerTextY, { align: col.align });
    });

    // Move y past the header — rows start cleanly below
    return y + TABLE_HEADER_HEIGHT + 1;
};

/**
 * Draw the items table with styled header and alternating rows.
 * Each row grows with its wrapped product name (and at least fits the
 * thumbnail), so multi-line names never overlap the following row.
 */
const drawTable = (doc, items, startY) => {
    let y = drawTableHeader(doc, startY);

    const imgCol = COLUMNS[0];
    const nameCol = COLUMNS[1];
    const nameWidth = nameCol.width - 6;

    // ─ Data rows ─
    items.forEach((item, idx) => {
        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(9.5);
        const nameLines = doc.splitTextToSize(String(item.name), nameWidth);
        const minHeight = item.imageData
            ? IMG_SIZE + ROW_PADDING * 2
            : ROW_MIN_HEIGHT;
        const rowHeight = Math.max(
            minHeight,
            nameLines.length * LINE_HEIGHT + ROW_PADDING * 2
        );

        // Page break: new page and repeated header when the row doesn't fit
        if (y + rowHeight > TABLE_BOTTOM_LIMIT) {
            doc.addPage();
            y = drawTableHeader(doc, PAGE_TOP);
        }

        const isEven = idx % 2 === 0;

        // Row background (drawn FROM y, covering rowHeight downward)
        doc.setFillColor(...(isEven ? COLORS.tableRowEven : COLORS.tableRowOdd));
        doc.rect(MARGIN, y, CONTENT_WIDTH, rowHeight, 'F');

        // Bottom border
        doc.setDrawColor(...COLORS.tableBorder);
        doc.setLineWidth(0.2);
        doc.line(MARGIN, y + rowHeight, MARGIN + CONTENT_WIDTH, y + rowHeight);

        // Thumbnail, centered in its column and row
        if (item.imageData) {
            doc.addImage(
                item.imageData,
                'JPEG',
                imgCol.x + (imgCol.width - IMG_SIZE) / 2,
                y + (rowHeight - IMG_SIZE) / 2,
                IMG_SIZE,
                IMG_SIZE
            );
        }

        // Text baseline — vertically centered inside the row
        const textY = y + rowHeight / 2 + 1.2;

        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(9.5);
        doc.setTextColor(...COLORS.textPrimary);

        // Product name (may wrap multiple lines; the row grew to fit them)
        doc.text(nameLines, nameCol.x + 3, y + ROW_PADDING + LINE_HEIGHT * 0.85);

        // Quantity (centered)
        doc.setFont('Helvetica', 'bold');
        doc.text(String(item.quantity), COLUMNS[2].x + COLUMNS[2].width / 2, textY, {
            align: 'center',
        });

        // Unit price (right-aligned)
        doc.setFont('Helvetica', 'normal');
        doc.setTextColor(...COLORS.textSecondary);
        doc.text(formatPrice(item.price), COLUMNS[3].x + COLUMNS[3].width - 3, textY, {
            align: 'right',
        });

        // Subtotal (right-aligned, bold)
        doc.setFont('Helvetica', 'bold');
        doc.setTextColor(...COLORS.textPrimary);
        doc.text(formatPrice(item.subtotal), COLUMNS[4].x + COLUMNS[4].width - 3, textY, {
            align: 'right',
        });

        y += rowHeight;
    });

    return y;
};

/**
 * Draw the total summary block.
 */
const drawTotal = (doc, total, afterTableY) => {
    const y = afterTableY + 4;
    const totalBoxW = 80;
    const totalBoxH = 14;
    const totalBoxX = MARGIN + CONTENT_WIDTH - totalBoxW;

    // Total background
    doc.setFillColor(...COLORS.totalBg);
    roundedRect(doc, totalBoxX, y, totalBoxW, totalBoxH, 3, 'F');

    // "TOTAL" label
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(255, 255, 255);
    doc.text('TOTAL', totalBoxX + 6, y + 9.5);

    // Total value
    doc.setTextColor(...COLORS.accent);
    doc.setFontSize(13);
    doc.text(formatPrice(total), totalBoxX + totalBoxW - 6, y + 9.5, { align: 'right' });

    return y + totalBoxH + 6;
};

/**
 * Draw a subtle footer with branding.
 */
const drawFooter = (doc) => {
    const footerY = 275;

    // Divider line
    doc.setDrawColor(...COLORS.accent);
    doc.setLineWidth(0.5);
    doc.line(MARGIN, footerY, MARGIN + CONTENT_WIDTH, footerY);

    // Brand text (left)
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...COLORS.textPrimary);
    doc.text('Audio Gem — Calidad · Potencia · Estilo', MARGIN, footerY + 6);

    doc.setFontSize(7.5);
    doc.setTextColor(160, 165, 175);
    doc.text(
        'Los precios están sujetos a cambios sin previo aviso. Presupuesto válido según la fecha indicada.',
        PAGE_WIDTH / 2,
        footerY + 11,
        { align: 'center' }
    );

    // Page indicator
    doc.setFontSize(7);
    doc.setTextColor(180, 185, 195);
    doc.text('Página 1 de 1', PAGE_WIDTH - MARGIN, footerY + 17, { align: 'right' });
};

/* ─── Main export ─────────────────────────────────────────────── */

/**
 * Build and save the budget PDF document.
 * @param {{ header: { company: string, date: string, clientName?: string, vehicle?: string, validity?: string }, items: Array<{ name: string, price: number, quantity: number, subtotal: number, image?: string|null }> }} payload
 */
export const buildBudgetPdf = async (payload) => {
    const { header, items } = payload;
    const doc = new jsPDF({ compress: true });

    // Load the header banner image (downscaled + JPEG to keep the PDF light)
    const bannerData = await loadImageAsDataUrl(bannerSrc, {
        maxWidth: BANNER_MAX_WIDTH,
        maxHeight: BANNER_MAX_WIDTH,
        quality: BANNER_QUALITY,
    });

    // Load product thumbnails in parallel; a failed image resolves to null
    // and leaves its cell empty instead of breaking the document. The shared
    // cache reuses data URLs when a product repeats across budgets.
    const itemsWithImages = await Promise.all(
        items.map(async (item) => ({
            ...item,
            imageData: item.image
                ? await loadImageAsDataUrl(item.image, {
                      maxWidth: THUMB_MAX_SIZE,
                      maxHeight: THUMB_MAX_SIZE,
                      quality: THUMB_QUALITY,
                  })
                : null,
        }))
    );

    // 1. Header banner image
    const afterHeaderY = drawHeader(doc, header, bannerData);

    // 2. Client / vehicle / validity metadata
    const afterMetaY = drawMetadata(doc, header, afterHeaderY);

    // 3. Items table
    const afterTableY = drawTable(doc, itemsWithImages, afterMetaY);

    // 4. Total
    const total = items.reduce((acc, item) => acc + (item.subtotal || 0), 0);
    drawTotal(doc, total, afterTableY);

    // 5. Footer
    drawFooter(doc);

    // Save
    const filename = header.clientName
        ? `presupuesto-${sanitizeFilename(header.clientName)}.pdf`
        : 'presupuesto.pdf';

    doc.save(filename);
};

export default buildBudgetPdf;
