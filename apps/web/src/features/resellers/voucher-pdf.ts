import type { jsPDF } from "jspdf";
import { voucherBarcodeGeometry } from "./voucher-barcode";
import {
  DEFAULT_VOUCHER_LOGO,
  formatVoucherDisplay,
  voucherLifecycle,
  voucherPresentation,
  VOUCHER_LIFECYCLE_LABELS,
  type VoucherGroup,
  type VoucherRow,
} from "./voucher-shared";

const INK = "#142c4f";
const MUTED = "#47617e";
const BLUE = "#0756ae";

// Eight slips per A4 page, with margins and gutters for trimming.
const WIDTH = 93;
const HEIGHT = 63;
const COLUMNS = 2;
const PER_PAGE = 8;
const GUTTER = 5;

async function loadLogo(url: string) {
  const response = await fetch(url, { signal: AbortSignal.timeout(4000) });
  if (!response.ok) throw new Error("Unable to load voucher logo");

  const source = URL.createObjectURL(await response.blob());
  try {
    const image = new Image();
    image.src = source;
    await image.decode();

    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 384 / Math.max(image.naturalWidth, image.naturalHeight));
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Unable to render voucher logo");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return { data: canvas.toDataURL("image/png"), width: canvas.width, height: canvas.height };
  } finally {
    URL.revokeObjectURL(source);
  }
}

// Keep ordinary names selectable and paint names outside the built-in PDF font
// with the browser's font fallback so locally configured names keep their script.
function createHeading(pdf: jsPDF, value: string, size: number, width: number) {
  if (/^[\x20-\x7e\xa0-\xff]+$/.test(value)) {
    return (x: number, y: number) => {
      pdf.setFont("helvetica", "bold").setFontSize(size);
      const fontSize = Math.min(size, size * width / pdf.getTextWidth(value));
      pdf.setFontSize(fontSize).setTextColor(INK).text(value, x, y);
    };
  }

  const pixelsPerMm = 8;
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width * pixelsPerMm);
  canvas.height = Math.ceil(size * 0.65 * pixelsPerMm);
  const context = canvas.getContext("2d")!;
  const baseline = Math.ceil(size * 0.43 * pixelsPerMm);
  context.font = `bold ${size * 0.353 * pixelsPerMm}px system-ui, sans-serif`;
  context.fillStyle = INK;
  context.fillText(value, 0, baseline, canvas.width);
  const data = canvas.toDataURL("image/png");
  return (x: number, y: number) => {
    pdf.addImage(data, "PNG", x, y - baseline / pixelsPerMm, width, canvas.height / pixelsPerMm);
  };
}

export async function downloadVoucherPdf(group: VoucherGroup, vouchers: VoucherRow[]) {
  const printable = vouchers.filter((voucher) => voucherLifecycle(voucher) !== "void");
  if (printable.length === 0) throw new Error("There are no vouchers to download in this batch.");

  const details = voucherPresentation(group);
  const [{ jsPDF }, logo] = await Promise.all([
    import("jspdf"),
    loadLogo(details.logoUrl).catch((error: unknown) => {
      if (details.logoUrl === DEFAULT_VOUCHER_LOGO) throw error;
      return loadLogo(DEFAULT_VOUCHER_LOGO);
    }),
  ]);
  const pdf = new jsPDF({ format: "a4", unit: "mm", compress: true });
  pdf.setProperties({ title: `${group.name} - Wi-Fi vouchers` });

  const logoScale = Math.min(13 / logo.width, 10 / logo.height);
  const logoWidth = logo.width * logoScale;
  const logoHeight = logo.height * logoScale;
  const drawBrand = createHeading(pdf, details.brand, 12, WIDTH - 26);
  const drawPackage = createHeading(pdf, details.packageName, 11, WIDTH - 14);

  printable.forEach((voucher, index) => {
    const slot = index % PER_PAGE;
    if (slot === 0 && index > 0) pdf.addPage();
    const x = 9.5 + (slot % COLUMNS) * (WIDTH + GUTTER);
    const y = 15 + Math.floor(slot / COLUMNS) * (HEIGHT + GUTTER);
    const center = x + WIDTH / 2;
    const life = voucherLifecycle(voucher);

    pdf.setFillColor("#ffffff").setDrawColor("#a7bbd1").setLineWidth(0.23);
    pdf.roundedRect(x, y, WIDTH, HEIGHT, 3, 3, "FD");
    pdf.setFillColor("#dceafe").roundedRect(x + 5, y + 3, 15, 11, 2, 2, "F");
    pdf.setFillColor("#ffffff").roundedRect(x + 5.5, y + 3.5, 14, 10, 1.6, 1.6, "F");
    pdf.addImage(logo.data, "PNG", x + 12.5 - logoWidth / 2, y + 8.5 - logoHeight / 2, logoWidth, logoHeight, "brand");
    drawBrand(x + 23, y + 8);
    pdf.setFont("helvetica", "bold").setFontSize(7).setTextColor(BLUE);
    pdf.text("WI-FI VOUCHER", x + 23, y + 12);
    pdf.setDrawColor("#dce7f3").line(x + 5, y + 16, x + WIDTH - 5, y + 16);

    drawPackage(x + 7, y + 22);
    pdf.setFont("helvetica", "normal").setFontSize(9).setTextColor(MUTED);
    pdf.text(`${details.duration}  ·  ${details.price}`, x + 7, y + 27);
    pdf.setFillColor("#edf5ff").roundedRect(x + 5, y + 30, WIDTH - 10, 11.5, 2, 2, "F");
    pdf.setFont("courier", "bold").setFontSize(23).setTextColor(INK);
    const code = formatVoucherDisplay(voucher.code);
    pdf.setFontSize(Math.min(23, 23 * (WIDTH - 16) / pdf.getTextWidth(code)));
    pdf.text(code, center, y + 38.4, { align: "center" });

    const barcode = voucherBarcodeGeometry(voucher.code);
    const barcodeWidth = 57;
    const barcodeScale = barcodeWidth / barcode.width;
    pdf.setFillColor(INK);
    for (const bar of barcode.bars) {
      pdf.rect(center - barcodeWidth / 2 + bar.x * barcodeScale, y + 43, bar.width * barcodeScale, 6, "F");
    }

    pdf.setDrawColor("#a7bbd1").setLineDashPattern([1, 1], 0);
    pdf.line(x, y + 51.5, x + WIDTH, y + 51.5);
    pdf.setLineDashPattern([], 0);
    pdf.setFont("helvetica", "normal").setFontSize(8).setTextColor(MUTED);
    pdf.text([details.devices, details.data].filter(Boolean).join("  ·  "), x + 7, y + 56);
    if (life !== "unused") {
      pdf.setFont("helvetica", "bold").setTextColor(INK);
      pdf.text(VOUCHER_LIFECYCLE_LABELS[life], x + WIDTH - 7, y + 56, { align: "right" });
    }
  });

  const filename = group.name.trim().replace(/[<>:"/\\|?*\x00-\x1f]+/g, "-").slice(0, 100);
  const url = URL.createObjectURL(pdf.output("blob"));
  const link = document.createElement("a");
  link.href = url;
  link.download = `vouchers-${filename || group.id}.pdf`;
  document.body.append(link);
  try {
    link.click();
  } finally {
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }
}
