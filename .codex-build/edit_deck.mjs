import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { FileBlob, PresentationFile } from 'file:///C:/Users/kisho/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs';

const source = 'C:/Users/kisho/Downloads/Final ppt version 1.pptx';
const workspaceDir = 'C:/Users/kisho/ml_assignment_evaluator';
const buildDir = path.join(workspaceDir, '.codex-build');
const stagingDir = path.join(buildDir, 'staging');
const outputPath = path.join(workspaceDir, 'outputs', 'Final ppt version 1_updated.pptx');
await fs.mkdir(stagingDir, { recursive: true });
await fs.mkdir(path.dirname(outputPath), { recursive: true });

const presentation = await PresentationFile.importPptx(await FileBlob.load(source));
const text = (id, value, style) => {
  const shape = presentation.resolve(id);
  shape.text = value;
  if (style) shape.text.style = style;
  return shape;
};
const bodyStyle = { fontSize: 20, typeface: 'Times New Roman', color: '#202124', alignment: 'left' };

// Slide 8 — objectives, now including feedback and reviewer-count comparison.
text('sh/t83elon6', [
  'Build a structured, ML-specific rubric for assignment evaluation.',
  'Configure the framework to assess assignments against the rubric.',
  'Compare AI scores with human grades and measure accuracy and consistency.',
  'Identify rubric-specific errors and systematic evaluation gaps.',
  'Generate criterion-linked feedback explaining scores and next steps.',
  'Compare single-reviewer and multi-reviewer configurations (1–4 reviewers).',
].join('\n'), { ...bodyStyle, fontSize: 20 });

// Slide 13 — explicit gap in single- versus multi-reviewer evidence.
text('sh/o72hwr6p', [
  'Limited validation of agentic AI on ML assignments',
  'Few domain-specific, section-wise rubrics',
  'Limited comparison of AI scores with human grades',
  'Little analysis of scoring consistency and error types',
  'No systematic comparison of single- and multi-reviewer evaluation',
  'Limited evidence on feedback quality and usefulness',
  'Lack of ML-specific reliability benchmarks',
].join('\n'), { ...bodyStyle, fontSize: 21 });

// Slide 15 — add feedback generation and the 1–4 reviewer comparison to the solution.
text('sh/onad43qp', [
  'Rubric-based assessment using defined criteria for ML assignments',
  'Feedback that explains scores, missing work, and a next step',
  'Compare 1, 2, 3, and 4 independent reviews of the same submission',
  'Combine multi-review scores by per-criterion majority; ties go lower',
  'Compare AI scores with human marks when verified pairs are available',
  'Analyze errors, rubric gaps, and reviewer consistency',
].join('\n'), { ...bodyStyle, fontSize: 18.5 });
text('sh/pojux87a', 'Input: ML assignment + rubric\nOutput: AI scores + criterion-linked feedback + reviewer-count comparison', { ...bodyStyle, fontSize: 18.5, bold: true });

// Slide 17 — distinguish shared preprocessing from independent full reviews.
const tasks = presentation.slides.items[16].tables.items[0];
const taskRows = [
  ['Tasks', 'Single Agent', '2 Agents', '3 Agents', '4 Agents'],
  ['Data preprocessing', 'Shared input', 'Shared input', 'Shared input', 'Shared input'],
  ['Model evaluation', '1 full review', '2 full reviews', '3 full reviews', '4 full reviews'],
];
for (let r = 0; r < taskRows.length; r++) for (let c = 0; c < taskRows[r].length; c++) tasks.getCell(r, c).value = taskRows[r][c];
const slide17 = presentation.slides.items[16];
const taskTitle = text('sh/lw3qh8ny', 'Task Distribution by Agent Configuration', { fontSize: 34, typeface: 'Georgia', color: '#A4123F', alignment: 'left' });
taskTitle.position.left = 100;
taskTitle.position.width = 835;
const taskNote = slide17.shapes.add({
  geometry: 'textbox',
  position: { left: 100, top: 428, width: 760, height: 40 },
  fill: 'none', line: { style: 'solid', fill: 'none', width: 0 },
});
taskNote.text = 'All reviewers use the same model and rubric. Scores are combined per criterion by majority; ties resolve to the lower score.';
taskNote.text.style = { fontSize: 16, typeface: 'Times New Roman', color: '#7F7F7F', alignment: 'left' };

// Slide 30 — explain what changes as the number of independent reviews increases.
text('sh/hwja14zu', [
  'Reviewer configuration',
  'Single reviewer — one full rubric assessment',
  '2 reviewers — two independent assessments',
  '3 reviewers — three independent assessments',
  '4 reviewers — four independent assessments',
  '',
  'Each reviewer uses the same model and rubric. Multi-review scores use per-criterion majority; ties resolve downward. A human must verify the final scores.',
].join('\n'), { fontSize: 18.67, typeface: 'Georgia', color: '#7F7F7F', alignment: 'left' });

// Slides 31–33 — compact, editable tables preserve the supplied score sample.
const sampleRows = [
  ['Student', 'Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Score Correct', 'Score Wrong', 'Feedback Correct', 'Feedback Wrong'],
  ['Student 1', '2', '2', '2', '1', '0', '3', '2', 'N/A', 'N/A'],
  ['Student 2', '2', '2', '2', '2', '2', '5', '0', 'N/A', 'N/A'],
  ['Student 3', '2', '2', '2', '1', '2', '4', '1', 'N/A', 'N/A'],
  ['Student 4', '2', '2', '2', '2', '1', '4', '1', 'N/A', 'N/A'],
  ['Student 5', '2', '2', '2', '2', '2', '5', '0', 'N/A', 'N/A'],
  ['Student 6', '2', '2', '2', '1', '2', '4', '1', 'N/A', 'N/A'],
  ['Student 7', '2', '2', '2', '2', '2', '5', '0', 'N/A', 'N/A'],
  ['Student 8', '2', '2', '2', '2', '1', '4', '1', 'N/A', 'N/A'],
];
function replaceWithTable(slide, oldId, values, config) {
  presentation.delete(oldId);
  const table = slide.tables.add({
    rows: values.length, columns: values[0].length,
    left: config.left, top: config.top, width: config.width, height: config.height,
    columnWidths: config.columnWidths, values,
  });
  table.borders.assign({ style: 'solid', fill: '#B7B7B7', width: 0.75 });
  for (let r = 0; r < values.length; r++) {
    table.rows[r].height = config.rowHeights[r] ?? config.rowHeights.at(-1);
    for (let c = 0; c < values[r].length; c++) {
      const cell = table.getCell(r, c);
      cell.fill = '#FFFFFF';
      cell.text.style = { fontSize: r === 0 ? config.headerFont : config.bodyFont, typeface: 'Times New Roman', color: '#202124', alignment: c === 0 ? 'left' : 'center', bold: r === 0 };
    }
  }
  if (config.highlightColumns) {
    for (let r = 0; r < values.length; r++) {
      for (const [col, color] of config.highlightColumns) table.getCell(r, col).fill = color;
    }
  }
  return table;
}
for (const [slideIndex, oldId] of [[30, 'tb/ja10fadc'], [31, 'tb/4zqp8fud'], [32, 'tb/v6543atk']]) {
  replaceWithTable(presentation.slides.items[slideIndex], oldId, sampleRows, {
    left: 43.64, top: 179, width: 872.71, height: 270,
    columnWidths: [115, 53, 53, 53, 53, 53, 95, 85, 140, 172],
    rowHeights: [36, 29], headerFont: 14, bodyFont: 14,
    highlightColumns: [[6, '#B6D7A8'], [7, '#E6A0A0'], [8, '#E6A0A0'], [9, '#E6A0A0']],
  });
}
// Slide 34 — show the known evaluation counts and mark human-comparison metrics unavailable.
const comparisonRows = [
  ['Metric', 'Single Agent', '2 Agents', '3 Agents', '4 Agents'],
  ['Evaluations', '40', '40', '40', '40'],
  ['Correct matches', 'N/A', 'N/A', 'N/A', 'N/A'],
  ['Incorrect matches', 'N/A', 'N/A', 'N/A', 'N/A'],
  ['Agreement', 'N/A', 'N/A', 'N/A', 'N/A'],
  ['MAE', 'N/A', 'N/A', 'N/A', 'N/A'],
  ['Covariance', 'N/A', 'N/A', 'N/A', 'N/A'],
  ['Pearson r', 'N/A', 'N/A', 'N/A', 'N/A'],
];
replaceWithTable(presentation.slides.items[33], 'tb/up07yl0b', comparisonRows, {
  left: 41.47, top: 176, width: 884.84, height: 240,
  columnWidths: [185, 175, 175, 175, 175],
  rowHeights: [32, 29], headerFont: 16, bodyFont: 16,
});
text('sh/gjypc3il', 'AI–Human Comparison Results (human marks pending)');
const slide34 = presentation.slides.items[33];
const comparisonNote = slide34.shapes.add({
  geometry: 'textbox',
  position: { left: 85.55, top: 425, width: 800, height: 34 },
  fill: 'none', line: { style: 'solid', fill: 'none', width: 0 },
});
comparisonNote.text = '40 evaluations per configuration. Agreement, MAE, covariance, and correlation need paired human scores, which were not supplied.';
comparisonNote.text.style = { fontSize: 13.5, typeface: 'Times New Roman', color: '#7F7F7F', alignment: 'left' };
// Render the changed slides for visual inspection before finalization.
for (const n of [8, 13, 15, 17, 30, 31, 32, 33, 34]) {
  const png = await presentation.export({ slide: presentation.slides.items[n - 1], format: 'png', scale: 1 });
  await fs.writeFile(path.join(buildDir, `final-slide-${n}.png`), new Uint8Array(await png.arrayBuffer()));
}
const draftPath = path.join(stagingDir, 'edited-draft.pptx');
await (await PresentationFile.exportPptx(presentation)).save(draftPath);

const { finalizePresentation } = await import(pathToFileURL(path.join(
  'C:/Users/kisho/.codex/plugins/cache/openai-primary-runtime/presentations/26.1020.11127/skills/Presentations/container_tools/artifact_tool_utils.mjs',
)).href);
const result = await finalizePresentation({
  explicitTotalSlideCount: 44,
  requiredNativeTableOwnerSlides: [17, 31, 32, 33, 34],
  sourceTemplatePath: source,
  requiredTemplateReferenceSlides: [1, 8, 13, 15, 17, 30, 31, 32, 33, 34],
  expectedSlideSizeEmu: '9144000,5143500',
  workspaceDir,
  candidatePath: draftPath,
  finalPath: outputPath,
  pythonExecutable: 'C:/Users/kisho/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe',
  integrityValidatorPath: 'C:/Users/kisho/.codex/plugins/cache/openai-primary-runtime/presentations/26.1020.11127/skills/Presentations/container_tools/inspect_presentation_package_integrity.py',
  layoutValidatorPath: 'C:/Users/kisho/.codex/plugins/cache/openai-primary-runtime/presentations/26.1020.11127/skills/Presentations/container_tools/inspect_presentation_layout_geometry.py',
  layoutArgs: ['--expected-slide-size-emu', '9144000,5143500', '--validate-bullet-geometry', '--validate-heading-fit', ...[17,31,32,33,34].flatMap(n => ['--require-native-table-slide', String(n)])],
  fontPolicy: { basis: 'reference', families: ['Times New Roman', 'Georgia', 'Garamond', 'Calibri'], referencePath: source, referenceSha256: '771c4096d3f5fbdc2b6305a361608486c7557d57a116b38c0a0270ac376032eb' },
  verifyArtifactToolImport: true,
  receiptPath: path.join(stagingDir, 'Final ppt version 1_completed.validation.json'),
});
