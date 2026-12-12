// The editor, saved project and print exporter all use millimetres.
export const TN_PAGE = { width: 110, height: 210 };
export const PAPER_COLORS = ['#ffffff', '#f5f4ef', '#e8e9e6', '#f3f292'];

const legacyPageDecorations = new Set();
const legacyPageNumberPositions = new Set();
const decorationKey = ({ content }) => String(content ?? '').normalize('NFKC').toUpperCase().trim().replace(/\s+/g, ' ').replace(/\d+/g, '#');

function withoutPageDecorations(template, positions = []) {
  return {
    ...template,
    texts: (template.texts ?? []).filter(([x, y, , , content], index) => {
      if (!positions.includes(index)) return true;
      legacyPageDecorations.add(decorationKey({ content }));
      if (/^\d+$/.test(content.trim())) legacyPageNumberPositions.add(JSON.stringify([x, y]));
      return false;
    }),
  };
}

export const JOURNAL_TEMPLATES = [
  { id: 'blank', name: '自由空白', note: '自由放置', group: 'loose', frames: [] },
  { id: 'story', name: '照片与独白', note: '上方图像，下方大字独白', frames: [[22, 10, 80, 65]], texts: [[8, 82, 90, 30, 'Somewhere\nalong the way', 6.4, 'sans', 600], [8, 176, 80, 8, 'The moments we stopped for.', 2.1, 'sans', 400, '#7a7a7a'], [7, 198, 92, 5, 'FIELD NOTES                                      01', 1.8, 'mono']] },
  { id: 'contact', name: '六格底片', note: '窄间距与整齐的边缘', frames: [[8, 25, 46, 48], [56, 25, 46, 48], [8, 75, 46, 48], [56, 75, 46, 48], [8, 125, 46, 48], [56, 125, 46, 48]], texts: [[8, 8, 94, 10, 'CONTACT SHEET / 001', 2.3, 'mono'], [8, 183, 94, 8, 'Contact sheet, in no particular order.', 2, 'sans', 400, '#7a7a7a']] },
  { id: 'hero', hidden: true, name: '纵向主图', note: '细长主图与页边注记', frames: [[12, 10, 78, 185]], texts: [[94, 17, 12, 35, 'FIG.\n01\n\nON\nTHE\nROAD', 1.8, 'mono'], [12, 199, 80, 5, 'A PLACE TO REMEMBER.', 1.8, 'mono']] },
  { id: 'duo', name: '双图对话', note: '两张横图，保留底部留白', frames: [[8, 17, 94, 65], [8, 86, 94, 65]], texts: [[8, 158, 62, 12, 'Same place,\nanother light.', 2.6, 'sans', 600], [8, 199, 94, 5, 'OBSERVATIONS / 002', 1.8, 'mono']] },
  { id: 'strip', name: '连续四帧', note: '像一段缓慢的镜头', frames: [[8, 31, 94, 35], [8, 69, 94, 35], [8, 107, 94, 35], [8, 145, 94, 35]], texts: [[8, 10, 94, 10, 'In between', 4.4, 'sans', 600], [8, 191, 94, 8, '01 — 04 / THE WAY THERE', 1.9, 'mono']] },
  { id: 'mosaic', name: '错落四图', note: '大图定调，细节接续', frames: [[7, 10, 96, 82], [7, 96, 43, 58], [54, 96, 49, 87], [7, 158, 43, 32]], texts: [[54, 188, 49, 8, 'Things I noticed.', 2, 'sans', 400, '#7a7a7a']] },
  { id: 'overlap', name: '错位留白', note: '两条对齐线，大片空白', frames: [[7, 12, 64, 86], [35, 107, 68, 77]], texts: [[75, 15, 28, 14, 'Notes from\nelsewhere', 2.3, 'sans', 600], [7, 176, 24, 8, 'Slowly.', 2.1, 'sans', 400, '#7a7a7a'], [7, 199, 96, 5, 'TWO MOMENTS / ONE PLACE', 1.7, 'mono']] },
  { id: 'nine', name: '九格档案', note: '密集照片，小型档案', frames: Array.from({ length: 9 }, (_, i) => [7 + (i % 3) * 32.5, 23 + Math.floor(i / 3) * 49, 31, 47]), texts: [[7, 8, 96, 10, 'THE COLLECTED MOMENTS', 2.4, 'mono'], [7, 180, 96, 21, '01 / 09\nSome things are worth keeping.', 2.2, 'mono']] },
  { id: 'horizon', name: '下半场', note: '上方留白，下方横向图像', frames: [[0, 104, 110, 102]], texts: [[7, 10, 60, 10, 'On the way', 5, 'sans', 600], [65, 10, 38, 20, 'LOCATION / —\nFRAME / 001\nFIELD NOTES', 1.8, 'mono'], [7, 92, 96, 8, 'Sometimes one frame is enough.', 2, 'sans', 400, '#7a7a7a']] },
  { id: 'inset', name: '散页札记', note: '小图、边注与开放的空白', frames: [[23, 48, 61, 74]], texts: [[7, 19, 94, 19, 'Fragments\nof a journey', 5, 'sans', 600], [7, 135, 44, 14, 'Sounds, smells,\nand how it felt.', 2.1, 'sans', 400, '#7a7a7a'], [67, 151, 35, 30, 'COLLECTED\nON THE ROAD.\n\nVOL. 01', 2, 'mono'], [7, 199, 94, 5, 'PERSONAL ARCHIVE', 1.8, 'mono']] },
  { id: 'six-full', name: '6 寸大图', note: '一整张 6 寸，下方写字', frames: [[4, 8, 102, 152]], texts: [[8, 168, 94, 9, 'Day one', 4, 'sans', 600], [8, 181, 80, 8, 'What I want to remember.', 2.1, 'sans', 400, '#7a7a7a']] },
  { id: 'six-halves', name: '两张半幅', note: '两张横向 6 寸 1/2', frames: [[4, 10, 102, 76], [4, 90, 102, 76]], texts: [[8, 174, 90, 8, 'Two moments, one day.', 2.1, 'sans', 400, '#7a7a7a']] },
  { id: 'six-half-note', name: '半幅配文', note: '竖向 6 寸 1/2 与边注', frames: [[8, 16, 76, 102]], texts: [[88, 18, 18, 14, 'Day\ntwo', 3, 'sans', 600], [8, 128, 90, 14, 'The route, the weather,\nwhat we ate.', 2.1, 'sans', 400, '#7a7a7a']] },
  { id: 'six-quarters', name: '四张小图', note: '四张 6 寸 1/4，一张纸刚好', frames: [[3, 10, 51, 76], [56, 10, 51, 76], [3, 90, 51, 76], [56, 90, 51, 76]], texts: [[6, 174, 96, 8, 'Small pieces.', 2.1, 'sans', 400, '#7a7a7a']] },
  { id: 'six-thirds', name: '三条横幅', note: '三张 6 寸 1/3，像连续镜头', frames: [[4, 12, 102, 50], [4, 65, 102, 50], [4, 118, 102, 50]], texts: [[8, 176, 90, 8, 'Morning to night.', 2.1, 'sans', 400, '#7a7a7a']] },
  { id: 'six-mix', name: '半幅加小图', note: '一张 1/2 横图，两张 1/4', frames: [[4, 10, 102, 76], [4, 90, 51, 76], [55, 90, 51, 76]], texts: [[8, 174, 90, 8, 'One wide, two close.', 2.1, 'sans', 400, '#7a7a7a']] },
  { id: 'bleed', name: '全幅出血', note: '照片铺满整页，白字压在图上', frames: [[0, 0, 110, 210]], texts: [[8, 190, 94, 8, 'Somewhere north.', 2.2, 'sans', 400, '#ffffff']] },
  { id: 'bleed-title', name: '大字封面', note: '满版照片，左上大标题', frames: [[0, 0, 110, 210]], texts: [[8, 12, 94, 40, 'North\nbound', 10, 'sans', 600, '#ffffff'], [8, 192, 70, 6, 'First stop', 2, 'sans', 400, '#ffffff']] },
  { id: 'bleed-inset', name: '满版叠图', note: '大图打底，叠一张小图', frames: [[0, 0, 110, 210], [16, 34, 50, 68]], texts: [[16, 105, 60, 6, 'The trail to the sea.', 1.9, 'sans', 400, '#ffffff'], [60, 180, 42, 8, 'Where the road ended.', 2.1, 'sans', 400, '#ffffff']] },
  { id: 'bleed-top', name: '上图下文', note: '上半页出血，下方写字', frames: [[0, 0, 110, 128]], texts: [[8, 140, 94, 10, 'Day three', 4.4, 'sans', 600], [8, 155, 76, 14, 'The route, the weather,\nand the small things.', 2.1, 'sans', 400, '#7a7a7a']] },
  { id: 'column', name: '大图配小图', note: '左侧出血长图，右侧细节一列', frames: [[0, 0, 64, 210], [70, 24, 33, 44], [70, 72, 33, 44], [70, 120, 33, 44]], texts: [[70, 172, 33, 12, 'Details,\nset aside.', 2, 'sans', 400, '#7a7a7a']] },
  { id: 'scatter', name: '散落小图', note: '大小不一，像摊在桌上的相片', frames: [[10, 14, 42, 54], [62, 24, 38, 30], [58, 62, 42, 28], [12, 86, 30, 24], [64, 104, 26, 32], [10, 128, 44, 30], [72, 150, 28, 22]], texts: [[10, 180, 90, 8, 'Houses, churches, small harbours.', 2, 'sans', 400, '#7a7a7a']] },
].map(template => withoutPageDecorations(template, {
  story: [2], contact: [0], hero: [0, 1], duo: [1], strip: [1],
  overlap: [2], nine: [0, 1], horizon: [1], inset: [2, 3],
}[template.id]));

export const JOURNAL_SPREADS = [
  { id: 'editorial', name: '图像与独白', note: '大字独白与双图叙事', pages: ['story', 'duo'] },
  { id: 'panorama', name: '一张图，跨两页', note: '中间横跨书脊，四周留白', custom: [
    { frames: [[28, 61, 164, 82, 0, true]], texts: [[8, 8, 94, 10, 'A MOMENT / A PLACE', 2, 'mono'], [8, 192, 94, 8, 'Between two pages.', 2.1, 'sans', 400, '#7a7a7a']] },
    { frames: [], texts: [[65, 8, 38, 10, 'FIELD NOTES', 1.8, 'mono'], [17, 151, 72, 8, 'The story behind the picture.', 2.1, 'sans', 400, '#7a7a7a'], [7, 198, 96, 5, 'TRAVEL ARCHIVE', 1.8, 'mono']] },
  ] },
  { id: 'portrait-detail', name: '主图与细节', note: '左边纵向主图，右边两个细节', custom: [
    { frames: [[9, 8, 91, 193]], texts: [[2, 42, 5, 32, 'F\nI\nG\n.\n0\n1', 1.5, 'mono']] },
    { frames: [[8, 30, 76, 64], [8, 100, 76, 65]], texts: [[89, 31, 17, 32, 'DETAIL\n01\n\nLOOK\nCLOSER.', 1.6, 'mono'], [89, 101, 17, 28, 'DETAIL\n02', 1.6, 'mono'], [8, 180, 92, 8, 'The whole, and the small things.', 2.1, 'sans', 400, '#7a7a7a']] },
  ] },
  { id: 'offset-pair', name: '不对称的两页', note: '高低错落，留白相互呼应', custom: [
    { frames: [[8, 10, 64, 102]], texts: [[8, 117, 38, 10, 'FIG. 01', 2, 'mono'], [83, 119, 20, 12, '01', 5, 'sans'], [8, 197, 94, 5, 'A FEW THINGS I REMEMBER.', 1.7, 'mono']] },
    { frames: [[27, 31, 75, 160]], texts: [[7, 8, 95, 9, 'PERSONAL ARCHIVE / 002', 1.7, 'mono'], [7, 33, 15, 12, '02', 5, 'sans'], [27, 196, 75, 7, 'FIG. 02 / ANOTHER MOMENT', 1.7, 'mono']] },
  ] },
  { id: 'six-spread', name: '6 寸对页', note: '左页一张 6 寸，右页两张 1/2', pages: ['six-full', 'six-halves'] },
  { id: 'six-quarter-spread', name: '小图对页', note: '左页四张 1/4，右页三条 1/3', pages: ['six-quarters', 'six-thirds'] },
  { id: 'bleed-spread', name: '全幅跨页', note: '一张照片铺满两页', custom: [
    { frames: [[0, 0, 220, 210, 0, true]], texts: [[8, 12, 70, 22, 'Day two\nKalsoy', 5.2, 'sans', 600, '#ffffff']] },
    { frames: [], texts: [[60, 180, 42, 12, 'Ferry over,\nthen on foot to the light.', 2.1, 'sans', 400, '#ffffff']] },
  ] },
  { id: 'bleed-spread-inset', name: '跨页叠图', note: '全幅风景上叠一张竖图', custom: [
    { frames: [[0, 0, 220, 210, 0, true], [18, 30, 46, 68]], texts: [[18, 101, 60, 6, 'A closer look.', 1.9, 'sans', 400, '#ffffff']] },
    { frames: [], texts: [[62, 180, 40, 8, 'The story behind it.', 2.1, 'sans', 400, '#ffffff']] },
  ] },
  { id: 'text-bleed', name: '左文右图', note: '左页文字与小图，右页满版', custom: [
    { frames: [[8, 112, 52, 70]], texts: [[8, 18, 94, 12, 'Arrival', 5, 'sans', 600], [8, 34, 80, 14, 'How we got here,\nwhat we saw, how it felt.', 2.1, 'sans', 400, '#7a7a7a']] },
    { frames: [[0, 0, 110, 210]], texts: [] },
  ] },
  { id: 'bleed-strip', name: '主图与胶片', note: '左页满版，右页一列横条', custom: [
    { frames: [[0, 0, 110, 210]], texts: [[8, 14, 70, 12, 'Outside', 5, 'sans', 600, '#ffffff']] },
    { frames: [[14, 26, 82, 34], [14, 64, 82, 34], [14, 102, 82, 34], [14, 140, 82, 34]], texts: [[14, 184, 82, 12, 'No photos inside.\nThis is the light outside.', 2.1, 'sans', 400, '#7a7a7a']] },
  ] },
].map(spread => spread.custom ? {
  ...spread,
  custom: spread.custom.map((page, index) => withoutPageDecorations(page, {
    panorama: [[0], [0, 2]],
    'portrait-detail': [[0], [0, 1]],
    'offset-pair': [[0, 1, 2], [0, 1, 2]],
  }[spread.id]?.[index])),
} : spread);

export function spreadFrameSizes(spread) {
  return spread.pages
    ? spread.pages.flatMap(id => JOURNAL_TEMPLATES.find(template => template.id === id)?.frames ?? []).map(([, , width, height]) => [width, height])
    : spread.custom.flatMap(page => page.frames).map(([, , width, height]) => [width, height]);
}

export function journalPageTexts(page) {
  return (page.texts ?? []).filter(text => {
    if (text.role === 'body') return true;
    if (['header', 'footer', 'page-number'].includes(text.role)) return false;
    const key = decorationKey(text);
    if (key === '#') return !legacyPageNumberPositions.has(JSON.stringify([text.x, text.y]));
    return !legacyPageDecorations.has(key);
  });
}

// Always inspect legacy copy, including projects marked by the earlier migration.
// New body text has an explicit role so user-written content stays editable.
export function stripJournalPageDecorations(project) {
  let changed = project.decorationVersion !== 2;
  const pages = project.pages.map(page => {
    const texts = journalPageTexts(page);
    if (texts.length === (page.texts ?? []).length && texts.every(text => text.role === 'body')) return page;
    changed = true;
    return { ...page, texts: texts.map(text => text.role === 'body' ? text : { ...text, role: 'body' }) };
  });
  if (!changed) return project;
  return {
    ...project, decorationVersion: 2, pages,
  };
}

export const uid = () => globalThis.crypto?.randomUUID?.() ?? `j-${Date.now()}-${Math.random().toString(36).slice(2)}`;
export const overhangsSpine = frame => !frame.span && (frame.x < 0 || frame.x + frame.width > TN_PAGE.width);
export const roundMm = value => Math.round(value * 10) / 10;
export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/**
 * Keep a frame on its page. With `side` (0 = left page, 1 = right page, given only
 * when the facing page exists) a photo may straddle the spine: it stays on the page
 * that holds its centre (the larger share) and never passes the book's outer edge.
 */
export function fitFrame(frame, side) {
  const rotation = clamp(Number(frame.rotation) || 0, -180, 180);
  const angle = rotation * Math.PI / 180;
  const pageWidth = frame.span ? TN_PAGE.width * 2 : TN_PAGE.width;
  // With a facing page a photo may grow across the spine, up to the full spread.
  const maxWidth = side === undefined ? pageWidth : TN_PAGE.width * 2;
  let width = clamp(Number(frame.width) || 5, 5, maxWidth);
  let height = clamp(Number(frame.height) || 5, 5, TN_PAGE.height);
  const bounds = () => ({ width: Math.abs(width * Math.cos(angle)) + Math.abs(height * Math.sin(angle)), height: Math.abs(width * Math.sin(angle)) + Math.abs(height * Math.cos(angle)) });
  const initial = bounds();
  const scale = Math.min(1, maxWidth / initial.width, TN_PAGE.height / initial.height);
  width *= scale;
  height *= scale;
  const box = bounds();
  const insetX = (box.width - width) / 2;
  const insetY = (box.height - height) / 2;
  return {
    ...frame, rotation, width: roundMm(width), height: roundMm(height),
    x: roundMm(clamp(Number(frame.x) || 0,
      side === 1 && !frame.span ? -box.width / 2 + insetX : insetX,
      side === 0 && !frame.span ? pageWidth - box.width / 2 - insetX : pageWidth - width - insetX)),
    y: roundMm(clamp(Number(frame.y) || 0, insetY, TN_PAGE.height - height - insetY)),
  };
}

export function createFrame(values = {}) {
  return fitFrame({ id: uid(), x: 31, y: 72, width: 48, height: 64, rotation: 0, assetId: null, zoom: 1, offsetX: 0, offsetY: 0, ...values });
}

export function createText(values = {}) {
  return { ...createFrame({ x: 8, y: 20, width: 90, height: 30 }), role: 'body', content: 'A few words.', fontSize: 4, fontFamily: 'sans', fontWeight: 400, color: '#141414', ...values };
}

function templateContent(template, photos = []) {
  return {
    frames: template.frames.map(([x, y, width, height, rotation = 0, span = false], index) => createFrame({ x, y, width, height, rotation, span, assetId: photos[index]?.assetId ?? null })),
    texts: (template.texts ?? []).map(([x, y, width, height, content, fontSize, fontFamily = 'sans', fontWeight = 400, color]) => createText({ x, y, width, height, content, fontSize, fontFamily, fontWeight, ...(color ? { color } : {}) })),
  };
}

export function applyTemplate(page, templateId) {
  const template = JOURNAL_TEMPLATES.find(item => item.id === templateId) ?? JOURNAL_TEMPLATES[0];
  const photos = page.frames.filter(frame => frame.assetId);
  return {
    ...page, templateId: template.id,
    ...templateContent(template, photos),
  };
}

export function createPage(templateId = 'blank') {
  return applyTemplate({ id: uid(), paper: PAPER_COLORS[0], frames: [] }, templateId);
}

export function createSpread(spreadId) {
  const template = JOURNAL_SPREADS.find(spread => spread.id === spreadId) ?? JOURNAL_SPREADS[0];
  if (template.pages) return template.pages.map(id => ({ ...createPage(id), spreadId }));
  return template.custom.map(content => ({ id: uid(), paper: PAPER_COLORS[0], templateId: 'custom', spreadId, ...templateContent(content) }));
}

export function createJournal(tripId) {
  return {
    version: 1, decorationVersion: 2, tripId, title: '旅途中的一些片刻', savedAt: null,
    pages: [createPage(), createPage()],
    assets: [],
  };
}

export function stripJournalDemoAssets(project) {
  const demoIds = new Set(project.assets.filter(asset => asset.demo && !asset.src).map(asset => asset.id));
  if (!demoIds.size) return project;
  return {
    ...project,
    assets: project.assets.filter(asset => !demoIds.has(asset.id)),
    pages: project.pages.map(page => ({
      ...page,
      frames: page.frames.map(frame => demoIds.has(frame.assetId) ? { ...frame, assetId: null } : frame),
    })),
  };
}

// Offsets are normalized to [-1, 1] so the crop remains valid at every frame size.
export function photoCrop(asset, frame) {
  const ratio = frame.width / frame.height;
  const zoom = clamp(Number(frame.zoom) || 1, 1, 4);
  let width = asset.width;
  let height = width / ratio;
  if (height > asset.height) { height = asset.height; width = height * ratio; }
  width /= zoom;
  height /= zoom;
  return {
    x: (asset.width - width) * (clamp(frame.offsetX || 0, -1, 1) + 1) / 2,
    y: (asset.height - height) * (clamp(frame.offsetY || 0, -1, 1) + 1) / 2,
    width, height,
  };
}

export function printItems(project) {
  return project.pages.flatMap((page, pageIndex) => page.frames.map(frame => ({ ...frame, pageIndex, number: 0, paper: page.paper })) ).map((frame, index) => ({ ...frame, number: index + 1 }));
}

// Whole notebook pages as print items, so they can be packed onto paper like photos.
export function pageItems(project) {
  return project.pages.map((page, pageIndex) => ({ id: page.id, kind: 'page', pageIndex, number: pageIndex + 1, width: TN_PAGE.width, height: TN_PAGE.height }));
}

export function printSheetItems(project, mode = 'photos') {
  return mode === 'pages' ? pageItems(project) : printItems(project);
}

export function composePageFrames(project, pageIndex) {
  const start = Math.floor(pageIndex / 2) * 2;
  return project.pages.slice(start, start + 2).flatMap((page, offset) => page.frames
    .map(frame => ({ ...frame, x: frame.x + (start + offset - pageIndex) * TN_PAGE.width })))
    .filter(frame => frame.x + frame.width > 0 && frame.x < TN_PAGE.width);
}

// Common paper the photos can be printed on. Office sizes keep a 3 mm margin that
// home printers cannot reach; photo paper sizes are usually printed borderless.
export const PRINT_PAPERS = [
  { id: 'a4', name: 'A4', size: '210×297', width: 210, height: 297, margin: 3 },
  { id: 'a5', name: 'A5', size: '148×210', width: 148, height: 210, margin: 3 },
  { id: 'letter', name: 'Letter', size: '216×279', width: 216, height: 279, margin: 3 },
  { id: '4r', name: '6 寸', size: '102×152', width: 102, height: 152, margin: 0 },
  { id: '5r', name: '7 寸', size: '127×178', width: 127, height: 178, margin: 0 },
  { id: '6r', name: '8 寸', size: '152×203', width: 152, height: 203, margin: 0 },
];

// Photo sizes that come straight off a 6-inch printer: the full sheet and the pieces
// it cuts into without waste. A frame matching one of these shows its name.
export const PHOTO_SIZES = [
  { id: '6', name: '6 寸', short: '6 寸', width: 102, height: 152 },
  { id: '5', name: '5 寸', short: '5 寸', width: 89, height: 127 },
  { id: '6-2', name: '6 寸 1/2', short: '1/2', width: 76, height: 102 },
  { id: '6-3', name: '6 寸 1/3', short: '1/3', width: 50, height: 102 },
  { id: '6-4', name: '6 寸 1/4', short: '1/4', width: 51, height: 76 },
];

const SIX_INCH = { width: 102, height: 152 };

export function photoSize(width, height) {
  return PHOTO_SIZES.find(size => [[size.width, size.height], [size.height, size.width]].some(([w, h]) => Math.abs(w - width) < .6 && Math.abs(h - height) < .6)) ?? null;
}

export function fitsSixInch(width, height) {
  return (width <= SIX_INCH.width + .01 && height <= SIX_INCH.height + .01) || (width <= SIX_INCH.height + .01 && height <= SIX_INCH.width + .01);
}

// One short line for a template card, e.g. "6 寸 + 1/2 ×2" or "超 6 寸 ×1".
export function templateSizeSummary(sizes) {
  if (!sizes.length) return { text: '自由放置', over: false };
  const over = sizes.filter(([width, height]) => !fitsSixInch(width, height)).length;
  if (over) return { text: `超 6 寸 ×${over}`, over: true };
  const counts = new Map();
  for (const [width, height] of sizes) {
    const label = photoSize(width, height)?.short ?? '6 寸内';
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  return { text: [...counts].map(([label, count]) => count > 1 && label !== '6 寸内' ? `${label} ×${count}` : label).join(' + '), over: false };
}

export function printPaper(id) {
  return PRINT_PAPERS.find(paper => paper.id === id) ?? PRINT_PAPERS[0];
}

const EPSILON = 1e-6;

// MaxRects packing (best short side fit) with no gaps between photos. A photo may
// be turned 90° on the sheet to fill space; it keeps its exact size from the book.
export function packPrintSheets(items, paper = PRINT_PAPERS[0]) {
  const area = { x: paper.margin, y: paper.margin, width: paper.width - paper.margin * 2, height: paper.height - paper.margin * 2 };
  const sheets = [];
  const sorted = [...items].sort((a, b) => Math.max(b.width, b.height) - Math.max(a.width, a.height) || b.width * b.height - a.width * a.height || a.number - b.number);
  const orientations = item => item.width === item.height ? [[item.width, item.height, false]] : [[item.width, item.height, false], [item.height, item.width, true]];
  const overflowArea = (width, height) => width * height - Math.min(width, area.width) * Math.min(height, area.height);
  const fits = item => orientations(item).some(([width, height]) => width <= area.width + EPSILON && height <= area.height + EPSILON);
  for (const item of sorted.flatMap(item => fits(item) ? [item] : splitAtSpine(item))) {
    if (!Number.isFinite(item.width + item.height) || item.width <= 0 || item.height <= 0) throw new Error('照片尺寸无效，请检查宽高。');
    if (!fits(item)) {
      // Too big for this paper: it gets a sheet of its own, centred, and reports how
      // much falls outside so the person can decide whether that crop is acceptable.
      const [width, height, rotated] = orientations(item).sort(([aw, ah], [bw, bh]) => overflowArea(aw, ah) - overflowArea(bw, bh))[0];
      const overflow = { width: roundMm(Math.max(0, width - area.width)), height: roundMm(Math.max(0, height - area.height)) };
      sheets.push({ items: [{ ...item, printX: area.x + (area.width - width) / 2, printY: area.y + (area.height - height) / 2, printWidth: width, printHeight: height, rotated, overflow }], free: [] });
      continue;
    }
    let best;
    for (const sheet of sheets) for (const rect of sheet.free) for (const [width, height, rotated] of orientations(item)) {
      if (rect.width + EPSILON < width || rect.height + EPSILON < height) continue;
      const score = [Math.min(rect.width - width, rect.height - height), Math.max(rect.width - width, rect.height - height), rect.y, rect.x];
      const better = !best || (() => { for (const [index, value] of score.entries()) if (Math.abs(value - best.score[index]) > EPSILON) return value < best.score[index]; return false; })();
      if (better) best = { sheet, rect, width, height, rotated, score };
    }
    if (!best) {
      const sheet = { items: [], free: [{ ...area }] };
      sheets.push(sheet);
      const [width, height, rotated] = orientations(item).find(([width, height]) => width <= area.width + EPSILON && height <= area.height + EPSILON);
      best = { sheet, rect: sheet.free[0], width, height, rotated };
    }
    const { sheet, rect, width, height, rotated } = best;
    const occupied = { x: rect.x, y: rect.y, width, height };
    const next = [];
    for (const free of sheet.free) {
      if (occupied.x >= free.x + free.width - EPSILON || occupied.x + width <= free.x + EPSILON || occupied.y >= free.y + free.height - EPSILON || occupied.y + height <= free.y + EPSILON) { next.push(free); continue; }
      if (occupied.x > free.x + EPSILON) next.push({ ...free, width: occupied.x - free.x });
      if (occupied.x + width < free.x + free.width - EPSILON) next.push({ ...free, x: occupied.x + width, width: free.x + free.width - occupied.x - width });
      if (occupied.y > free.y + EPSILON) next.push({ ...free, height: occupied.y - free.y });
      if (occupied.y + height < free.y + free.height - EPSILON) next.push({ ...free, y: occupied.y + height, height: free.y + free.height - occupied.y - height });
    }
    const contains = (outer, inner) => outer.x <= inner.x + EPSILON && outer.y <= inner.y + EPSILON && outer.x + outer.width + EPSILON >= inner.x + inner.width && outer.y + outer.height + EPSILON >= inner.y + inner.height;
    sheet.free = next.filter((candidate, index) => !next.some((other, otherIndex) => otherIndex !== index && contains(other, candidate) && (!contains(candidate, other) || otherIndex < index)));
    sheet.items.push({ ...item, printX: occupied.x, printY: occupied.y, printWidth: width, printHeight: height, rotated });
  }
  return sheets.map(({ items: sheetItems }) => ({ items: sheetItems.sort((a, b) => a.number - b.number || String(a.id).localeCompare(String(b.id))) }));
}

// A spread photo too large for the paper prints as its left and right page halves,
// which is also how it gets glued into the notebook.
function splitAtSpine(item) {
  const cut = TN_PAGE.width - item.x;
  if (!item.span || cut <= 0 || cut >= item.width) return [item];
  return [[0, cut, 'L'], [cut, item.width, 'R']].map(([from, to, side]) => ({
    ...item, id: `${item.id}:${side}`, width: roundMm(to - from), cropFrame: item, part: [from / item.width, to / item.width],
  }));
}

// The source rectangle for a print item, narrowed to its half when split at the spine.
export function printCrop(asset, item) {
  const crop = photoCrop(asset, item.cropFrame ?? item);
  if (!item.part) return crop;
  return { ...crop, x: crop.x + crop.width * item.part[0], width: crop.width * (item.part[1] - item.part[0]) };
}
