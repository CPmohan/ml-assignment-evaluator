import fs from 'node:fs/promises';
import { FileBlob, PresentationFile } from 'file:///C:/Users/kisho/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs';
const p=await PresentationFile.importPptx(await FileBlob.load('C:/Users/kisho/Downloads/Final ppt version 1.pptx'));
for(const id of ['tb/jyxojqd8','tb/ja10fadc','tb/4zqp8fud','tb/v6543atk','tb/up07yl0b']) { const x=await p.inspect({target:{id,beforeLines:0,afterLines:100},kind:'table',maxChars:50000}); console.log('\nTABLE',id,'\n',x.ndjson); }
