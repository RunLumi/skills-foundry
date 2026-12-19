// Repository-only CI check. Git mode 120000 is authoritative, even on
// Windows checkouts configured with core.symlinks=false.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {lstatSync,readlinkSync,readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const git=(args)=>execFileSync('git',args,{cwd:root,encoding:'utf8'});
const entries=git(['ls-files','--stage','--','AGENTS.md','CLAUDE.md']).trimEnd().split('\n');
assert.equal(entries.length,2,'Exactly two tracked instruction entries are required');
assert.match(entries.find(s=>s.endsWith('\tAGENTS.md'))??'',/^100644 [0-9a-f]+ 0\tAGENTS\.md$/,'AGENTS.md must be the canonical regular file');
assert.match(entries.find(s=>s.endsWith('\tCLAUDE.md'))??'',/^120000 [0-9a-f]+ 0\tCLAUDE\.md$/,'CLAUDE.md must be a real Git symlink');
assert.equal(git(['show',':CLAUDE.md']),'AGENTS.md','Link target must be the exact relative path, no newline');
const claude=new URL('../CLAUDE.md',import.meta.url),agents=new URL('../AGENTS.md',import.meta.url);
assert.ok(lstatSync(agents).isFile()&&!lstatSync(agents).isSymbolicLink());
if(lstatSync(claude).isSymbolicLink()){
 assert.equal(readlinkSync(claude),'AGENTS.md');
 assert.deepEqual(readFileSync(claude),readFileSync(agents));
}else{
 assert.equal(process.platform,'win32','Expected working-tree symlink on POSIX');
 assert.equal(readFileSync(claude,'utf8'),'AGENTS.md','Windows non-symlink checkout must retain link target bytes');
 console.log('Windows checkout materialized symlink as text; enable Git symlinks for Claude Code to read the canonical instructions.');
}
console.log('AGENTS.md is canonical; CLAUDE.md is a verified Git symlink (mode 120000).');
