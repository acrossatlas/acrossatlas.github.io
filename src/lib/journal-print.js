import { composePageFrames, journalPageTexts, packPrintSheets, photoCrop, printCrop, printItems, printPaper, printSheetItems, TN_PAGE } from './journal.js';

const DPI = 300;

const imageCache = new Map();
async function loadImage(src) {
  if (!imageCache.has(src)) imageCache.set(src, (async () => {
    const image = new Image();
    image.src = src;
    await image.decode();
    return image;
  })());
  return imageCache.get(src);
}

async function croppedPhoto(asset, frame) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(frame.width / 25.4 * 300));
  canvas.height = Math.max(1, Math.round(frame.height / 25.4 * 300));
  const context = canvas.getContext('2d');
  const crop = frame.part ? printCrop(asset, frame) : photoCrop(asset, frame);
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(await loadImage(asset.src), crop.x, crop.y, crop.width, crop.height, 0, 0, canvas.width, canvas.height);
  return canvas;
}

// A photo or whole page as it sits on the print sheet, turned 90° when the packer rotated it.
async function printedSource(project, item) {
  const asset = project.assets.find(candidate => candidate.id === item.assetId);
  const photo = item.kind === 'page' ? await renderJournalPage(project, item.pageIndex) : await croppedPhoto(asset, item);
  if (!item.rotated) return photo;
  const canvas = document.createElement('canvas');
  canvas.width = photo.height;
  canvas.height = photo.width;
  const context = canvas.getContext('2d');
  context.translate(canvas.width / 2, canvas.height / 2);
  context.rotate(Math.PI / 2);
  context.drawImage(photo, -photo.width / 2, -photo.height / 2);
  return canvas;
}

// One print sheet as a 300 dpi canvas: photos or whole pages sit edge to edge,
// turned 90° where the packer rotated them, with no labels or marks.
export async function renderPrintSheet(project, sheet, paperId) {
  const paper = printPaper(paperId);
  const assets = new Map(project.assets.map(asset => [asset.id, asset]));
  const scale = DPI / 25.4;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(paper.width * scale);
  canvas.height = Math.round(paper.height * scale);
  const context = canvas.getContext('2d');
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.scale(scale, scale);
  for (const item of sheet.items) {
    const asset = assets.get(item.assetId);
    context.save();
    context.translate(item.printX + item.printWidth / 2, item.printY + item.printHeight / 2);
    if (item.rotated) context.rotate(Math.PI / 2);
    if (item.kind === 'page') context.drawImage(await renderJournalPage(project, item.pageIndex), -item.width / 2, -item.height / 2, item.width, item.height);
    else if (asset?.src) context.drawImage(await croppedPhoto(asset, item), -item.width / 2, -item.height / 2, item.width, item.height);
    context.restore();
  }
  return canvas;
}

// One notebook page at 300 dpi, with the spread photo from the facing page included.
async function renderJournalPage(project, pageIndex) {
  const page = project.pages[pageIndex];
  const assets = new Map(project.assets.map(asset => [asset.id, asset]));
  const scale = DPI / 25.4;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(TN_PAGE.width * scale);
  canvas.height = Math.round(TN_PAGE.height * scale);
  const context = canvas.getContext('2d');
  context.scale(scale, scale);
  context.fillStyle = page.paper;
  context.fillRect(0, 0, TN_PAGE.width, TN_PAGE.height);
  for (const frame of composePageFrames(project, pageIndex)) {
    const asset = assets.get(frame.assetId);
    context.save();
    context.translate(frame.x + frame.width / 2, frame.y + frame.height / 2);
    context.rotate(frame.rotation * Math.PI / 180);
    // Empty frames print as nothing, so the page (or coloured paper) shows through.
    if (asset?.src) context.drawImage(await croppedPhoto(asset, frame), -frame.width / 2, -frame.height / 2, frame.width, frame.height);
    context.restore();
  }
  for (const text of journalPageTexts(page)) drawText(context, text);
  return canvas;
}

function drawText(context, text) {
  context.save();
  context.beginPath();
  context.rect(text.x, text.y, text.width, text.height);
  context.clip();
  context.font = `${text.fontWeight || 400} ${text.fontSize}px ${text.fontFamily === 'mono' ? '"SF Mono", Menlo, "Courier New", "PingFang SC", monospace' : 'system-ui, -apple-system, "PingFang SC", "Noto Sans SC", sans-serif'}`;
  context.fillStyle = text.color || '#242424';
  context.textBaseline = 'top';
  let y = text.y;
  for (const paragraph of text.content.split('\n')) {
    let line = '';
    for (const character of paragraph) {
      if (context.measureText(line + character).width > text.width && line) {
        context.fillText(line, text.x, y);
        y += text.fontSize * 1.12;
        line = character;
      } else line += character;
    }
    context.fillText(line, text.x, y);
    y += text.fontSize * 1.12;
  }
  context.restore();
}

export async function buildJournalPdf(project, { mode = 'photos', paper: paperId = 'a4' } = {}) {
  const { jsPDF } = await import('jspdf');
  const paper = printPaper(paperId);
  const assets = new Map(project.assets.map(asset => [asset.id, asset]));
  const items = printSheetItems(project, mode);
  const format = [paper.width, paper.height];
  const pdf = new jsPDF({ unit: 'mm', format, orientation: 'portrait', compress: true, floatPrecision: 6 });
  pdf.setProperties({ title: project.title, creator: 'across / travel zine' });
  pdf.setDisplayMode('fullwidth');
  pdf.viewerPreferences({ PrintScaling: 'None' });
  try {
    {
      const sheets = packPrintSheets(items, paper);
      for (const [sheetIndex, sheet] of sheets.entries()) {
        if (sheetIndex) pdf.addPage(format, 'portrait');
        for (const item of sheet.items) {
          const asset = assets.get(item.assetId);
          // Empty frames print as nothing; only the preview shows them striped.
          if (item.kind === 'page' || asset?.src) pdf.addImage(await printedSource(project, item), 'JPEG', item.printX, item.printY, item.printWidth, item.printHeight, undefined, 'MEDIUM');
        }
      }
    }
    return pdf;
  } finally { imageCache.clear(); }
}

function saveBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportJournalPdf(project, options) {
  const pdf = await buildJournalPdf(project, options);
  const paper = printPaper(options.paper);
  pdf.save(`${project.title || 'across'}-${options.mode === 'pages' ? '手帐整页' : '照片拼版'}-${paper.name.replace(' ', '')}.pdf`);
}

// Saves every packed sheet as a full-resolution JPEG, ready for a photo print shop.
export async function exportSheetImages(project, paperId, mode = 'photos') {
  const paper = printPaper(paperId);
  const sheets = packPrintSheets(printSheetItems(project, mode), paper);
  try {
    for (const [index, sheet] of sheets.entries()) {
      const canvas = await renderPrintSheet(project, sheet, paper.id);
      const blob = await new Promise((resolve, reject) => canvas.toBlob(result => result ? resolve(result) : reject(new Error('图片生成失败')), 'image/jpeg', 0.95));
      saveBlob(blob, `${project.title || 'across'}-${mode === 'pages' ? '手帐整页' : '照片拼版'}-${paper.name.replace(' ', '')}-${String(index + 1).padStart(2, '0')}.jpg`);
      if (index < sheets.length - 1) await new Promise(resolve => setTimeout(resolve, 400));
    }
  } finally { imageCache.clear(); }
  return sheets.length;
}
