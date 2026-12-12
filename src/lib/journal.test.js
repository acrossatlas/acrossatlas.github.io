import test from 'node:test';
import assert from 'node:assert/strict';
import { applyTemplate, composePageFrames, createFrame, createJournal, createSpread, fitFrame, JOURNAL_SPREADS, JOURNAL_TEMPLATES, packPrintSheets, photoCrop, photoSize, printCrop, PRINT_PAPERS, templateSizeSummary, printItems, stripJournalDemoAssets } from './journal.js';
import { buildJournalPdf } from './journal-print.js';

test('new journals have no demo photos and legacy cleanup preserves uploaded photos and layout', () => {
  const project = createJournal('test');
  assert.deepEqual(project.assets, []);
  assert.ok(project.pages.length === 2 && project.pages.every(page => page.templateId === 'blank'));
  project.pages = createSpread('editorial');
  const photo = { id: 'upload-1', src: 'data:image/png;base64,photo', width: 1000, height: 1500 };
  project.assets = [{ id: 'demo-1', demo: true }, photo];
  project.pages[0].frames[0].assetId = 'demo-1';
  project.pages[1].frames[0].assetId = photo.id;
  const cleaned = stripJournalDemoAssets(project);
  assert.deepEqual(cleaned.assets, [photo]);
  assert.deepEqual(cleaned.pages[0].frames[0], { ...project.pages[0].frames[0], assetId: null });
  assert.deepEqual(cleaned.pages[1], project.pages[1]);
  assert.equal(project.pages[0].frames[0].assetId, 'demo-1');
  assert.equal(stripJournalDemoAssets(cleaned), cleaned);
});

test('templates and spread photos stay inside their physical notebook bounds', () => {
  const pages = [...JOURNAL_TEMPLATES.map(template => applyTemplate({ frames: [] }, template.id)), ...JOURNAL_SPREADS.flatMap(template => createSpread(template.id))];
  for (const page of pages) for (const frame of page.frames) {
    assert.ok(frame.x >= -.1 && frame.y >= -.1);
    assert.ok(frame.x + frame.width <= (frame.span ? 220 : 110) + .1);
    assert.ok(frame.y + frame.height <= 210.1);
  }
  const rotated = fitFrame(createFrame({ x: -50, y: 200, width: 90, height: 190, rotation: 35 }));
  const angle = rotated.rotation * Math.PI / 180;
  const width = Math.abs(rotated.width * Math.cos(angle)) + Math.abs(rotated.height * Math.sin(angle));
  const height = Math.abs(rotated.width * Math.sin(angle)) + Math.abs(rotated.height * Math.cos(angle));
  assert.ok(rotated.x + rotated.width / 2 - width / 2 >= -.1);
  assert.ok(rotated.y + rotated.height / 2 + height / 2 <= 210.1);
});

test('packing fits every paper edge to edge, keeps exact photo sizes and never overlaps', () => {
  const project = createJournal('test');
  project.pages = JOURNAL_SPREADS.flatMap(spread => createSpread(spread.id));
  project.pages.push(...JOURNAL_TEMPLATES.map(template => applyTemplate({ frames: [] }, template.id)));
  const input = printItems(project);
  for (const paper of PRINT_PAPERS) {
    const sheets = packPrintSheets(input, paper);
    const output = sheets.flatMap(sheet => sheet.items);
    assert.equal(new Set(output.map(item => item.cropFrame?.id ?? item.id)).size, input.length);
    assert.equal(new Set(output.map(item => item.id)).size, output.length);
    for (const sheet of sheets) for (const item of sheet.items) {
      const original = input.find(frame => frame.id === (item.cropFrame?.id ?? item.id));
      assert.ok(Math.abs(item.width - (item.part ? original.width * (item.part[1] - item.part[0]) : original.width)) < .051);
      assert.equal(item.height, original.height);
      assert.deepEqual([item.printWidth, item.printHeight], item.rotated ? [item.height, item.width] : [item.width, item.height]);
      if (item.overflow) {
        assert.equal(sheet.items.length, 1);
        assert.ok(item.overflow.width > 0 || item.overflow.height > 0);
        continue;
      }
      assert.ok(item.printX >= paper.margin - 1e-6 && item.printX + item.printWidth <= paper.width - paper.margin + 1e-6);
      assert.ok(item.printY >= paper.margin - 1e-6 && item.printY + item.printHeight <= paper.height - paper.margin + 1e-6);
      for (const other of sheet.items) {
        if (item === other) continue;
        assert.ok(item.printX + item.printWidth <= other.printX + 1e-6 || other.printX + other.printWidth <= item.printX + 1e-6 || item.printY + item.printHeight <= other.printY + 1e-6 || other.printY + other.printHeight <= item.printY + 1e-6, `${paper.id}: ${item.number} overlaps ${other.number}`);
      }
    }
  }
  const a4 = packPrintSheets(input, PRINT_PAPERS[0]);
  const used = a4.flatMap(sheet => sheet.items).reduce((sum, item) => sum + item.width * item.height, 0);
  assert.ok(used / (a4.length * 204 * 291) > .6, 'A4 sheets should be tightly filled');
  assert.deepEqual(packPrintSheets([]), []);
});

test('6-inch templates use exact presets and every one fits a 6-inch sheet', () => {
  assert.equal(photoSize(76, 102)?.name, '6 寸 1/2');
  assert.equal(photoSize(102, 76)?.name, '6 寸 1/2');
  assert.equal(photoSize(80, 100), null);
  for (const template of JOURNAL_TEMPLATES.filter(template => template.id.startsWith('six-'))) {
    for (const [, , width, height] of template.frames) assert.ok(photoSize(width, height), `${template.id} ${width}×${height}`);
    assert.equal(templateSizeSummary(template.frames.map(([, , width, height]) => [width, height])).over, false);
    const project = { assets: [], pages: [applyTemplate({ frames: [] }, template.id)] };
    for (const sheet of packPrintSheets(printItems(project), PRINT_PAPERS.find(paper => paper.id === '4r'))) for (const item of sheet.items) assert.equal(item.overflow, undefined);
  }
  assert.deepEqual(templateSizeSummary([[110, 210]]), { text: '超 6 寸 ×1', over: true });
});

test('a photo larger than the paper still prints, centred, with its overflow reported', () => {
  const paper = PRINT_PAPERS.find(candidate => candidate.id === '4r');
  const [sheet] = packPrintSheets([{ id: 'big', number: 1, width: 110, height: 210 }], paper);
  const [item] = sheet.items;
  assert.deepEqual(item.overflow, { width: 8, height: 58 });
  assert.ok(Math.abs(item.printX - (102 - 110) / 2) < 1e-6);
});

test('a full-bleed spread prints as two page halves that cover the whole photo', () => {
  const project = { assets: [], pages: createSpread('bleed-spread') };
  const [frame] = printItems(project);
  assert.equal(frame.width, 220);
  const halves = packPrintSheets([frame]).flatMap(sheet => sheet.items);
  assert.deepEqual(halves.map(item => item.width).sort(), [110, 110]);
  const asset = { width: 4400, height: 4200 };
  const [left, right] = halves.sort((a, b) => a.part[0] - b.part[0]).map(item => printCrop(asset, item));
  assert.ok(Math.abs(left.x + left.width - right.x) < 1e-6);
  assert.ok(Math.abs(left.width + right.width - photoCrop(asset, frame).width) < 1e-6);
});

test('spread photos sit under the text on both pages in the exported page order', () => {
  const project = { assets: [], pages: createSpread('bleed-spread-inset') };
  const left = composePageFrames(project, 0);
  assert.equal(left[0].span, true);
  assert.equal(left[1].width, 46);
  assert.equal(composePageFrames(project, 1)[0].x, -110);
  assert.equal(project.pages[0].texts[0].color, '#ffffff');
});

test('a cross-gutter photo prints once and has continuous page crops', () => {
  const project = { assets: [], pages: createSpread('panorama') };
  assert.equal(printItems(project).length, 1);
  const [left] = composePageFrames(project, 0);
  const [right] = composePageFrames(project, 1);
  assert.equal(left.id, right.id);
  assert.equal(left.x - right.x, 110);
  assert.equal(left.width, 164);
  assert.equal(right.width, 164);
});

test('crop coordinates stay within the source and match the target aspect ratio', () => {
  for (const asset of [{ width: 2400, height: 1600 }, { width: 1000, height: 2000 }]) {
    for (const zoom of [1, 1.7, 4]) for (const offsetX of [-1, 0, 1]) for (const offsetY of [-1, 1]) {
      const frame = { width: 43, height: 57, zoom, offsetX, offsetY };
      const crop = photoCrop(asset, frame);
      assert.ok(crop.x >= 0 && crop.y >= 0);
      assert.ok(crop.x + crop.width <= asset.width + .001 && crop.y + crop.height <= asset.height + .001);
      assert.ok(Math.abs(crop.width / crop.height - 43 / 57) < 1e-9);
    }
  }
});

test('changing a template retains assigned photos in order and leaves the source page intact', () => {
  const original = applyTemplate({ frames: [] }, 'contact');
  original.frames[0].assetId = 'one';
  original.frames[2].assetId = 'two';
  const next = applyTemplate(original, 'duo');
  assert.deepEqual(next.frames.map(frame => frame.assetId), ['one', 'two']);
  assert.equal(original.frames.length, 6);
  assert.notEqual(next.frames[0].id, original.frames[0].id);
});

test('the photo PDF uses A4 at actual size and exports the expected sheet count', async () => {
  const project = createJournal('test');
  project.pages = createSpread('panorama');
  const pdf = await buildJournalPdf(project);
  assert.equal(pdf.getNumberOfPages(), packPrintSheets(printItems(project)).length);
  assert.ok(Math.abs(pdf.internal.pageSize.getWidth() - 210) < .01);
  assert.ok(Math.abs(pdf.internal.pageSize.getHeight() - 297) < .01);
  const output = pdf.output();
  assert.match(output, /\/PrintScaling \/None/);
  assert.ok(output.startsWith('%PDF-'));
});

test('with a facing page a photo can be resized across the spread', () => {
  const left = fitFrame({ x: 0, y: 0, width: 200, height: 100, rotation: 0 }, 0);
  assert.equal(left.width, 200);
  assert.ok(left.x >= 0 && left.x + left.width <= 220 && left.x + left.width / 2 <= 110);
  const right = fitFrame({ x: -50, y: 0, width: 200, height: 100, rotation: 0 }, 1);
  assert.equal(right.width, 200);
  assert.ok(right.x >= -110 && right.x + right.width <= 110 && right.x + right.width / 2 >= 0);
  assert.equal(fitFrame({ x: 0, y: 0, width: 200, height: 100, rotation: 0 }).width, 110);
});
