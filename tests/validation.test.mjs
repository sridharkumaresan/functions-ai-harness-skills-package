import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { validate } from '../plugin/hooks/validation.mjs';
test('static JSON validation is silent on success and never echoes invalid content', () => {
 const cwd=fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'validation-')));
 try {
 const file=path.join(cwd,'data.json');const event={hook_event_name:'PostToolUse',tool_name:'Write',cwd,tool_input:{file_path:file}};
 fs.writeFileSync(file,'{}'); assert.equal(validate(event),null);
 fs.writeFileSync(file,'SENSITIVE invalid');const result=validate(event);assert.match(JSON.stringify(result),/failed strict JSON/);assert.doesNotMatch(JSON.stringify(result),/SENSITIVE/);
 fs.renameSync(file,path.join(cwd,'.env.json'));assert.equal(validate({...event,tool_input:{file_path:path.join(cwd,'.env.json')}}),null);
 fs.symlinkSync(path.join(cwd,'.env.json'),file);assert.equal(validate(event),null);
 }finally{fs.rmSync(cwd,{recursive:true,force:true});}
});
test('compact resume reminder is bounded and no transcript is read',()=>{
 const result=validate({hook_event_name:'SessionStart',source:'compact',transcript_path:'/not/read'});
 assert.match(result.hookSpecificOutput.additionalContext,/Revalidate/);
 assert.equal(validate({hook_event_name:'SessionStart',source:'startup'}),null);
});
