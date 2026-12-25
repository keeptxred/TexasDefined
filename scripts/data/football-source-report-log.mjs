import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const PREFIX='TD_FOOTBALL_SOURCE_REPORT_V1';
const LIMIT=65536, WIDTH=768;
const hash=b=>createHash('sha256').update(b).digest('hex');
export function encodeReport(bytes) {
 assert.ok(Buffer.isBuffer(bytes)&&bytes.length>0&&bytes.length<=LIMIT,'Report exceeds bounded evidence size');
 const report=JSON.parse(bytes.toString('utf8'));
 assert.ok(report&&Number.isInteger(report.checkedSourceCount)&&report.checkedSourceCount>=1&&report.checkedSourceCount<=25);
 const data=bytes.toString('base64');
 const chunks=data.match(new RegExp('.{1,'+WIDTH+'}','g'));
 return [PREFIX+' BEGIN '+bytes.length+' '+chunks.length+' '+hash(bytes),
 ...chunks.map((chunk,i)=>PREFIX+' '+(i+1)+' '+chunk),PREFIX+' END'].join('\n')+'\n';
}
export function decodeReport(log) {
 // GitHub raw log timestamps precede lines; require one complete evidence frame.
 const lines=log.split(/\r?\n/).filter(l=>l.includes(PREFIX+' ')).map(l=>l.slice(l.indexOf(PREFIX+' ')));
 const header=new RegExp('^'+PREFIX+' BEGIN ([1-9]\\d*) ([1-9]\\d*) ([0-9a-f]{64})$').exec(lines[0]||'');
 assert.ok(header,'Missing exact evidence header');
 const [,length,count,digest]=header;
 assert.ok(Number(length)<=LIMIT&&Number(count)<=Math.ceil(Math.ceil(LIMIT/3)*4/WIDTH));
 assert.equal(lines.length,Number(count)+2,'Missing or duplicate evidence frame');
 assert.equal(lines.at(-1),PREFIX+' END');
 const data=lines.slice(1,-1).map((line,i)=>{
 const m=new RegExp('^'+PREFIX+' '+(i+1)+' ([A-Za-z0-9+/=]{1,'+WIDTH+'})$').exec(line);
 assert.ok(m,'Missing, reordered, truncated, or redacted evidence chunk');
 if(i<Number(count)-1)assert.equal(m[1].length,WIDTH);
 return m[1];
 }).join('');
 const bytes=Buffer.from(data,'base64');
 assert.equal(bytes.toString('base64'),data,'Noncanonical or damaged Base64');
 assert.equal(bytes.length,Number(length));assert.equal(hash(bytes),digest,'Exact report SHA mismatch');
 assert.ok(encodeReport(bytes)===lines.join('\n')+'\n','Malformed or noncanonical frame');
 return bytes;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const [mode,path]=process.argv.slice(2);
 if(mode==='encode'){const bytes=readFileSync(path);const frame=encodeReport(bytes);assert.ok(decodeReport(frame).equals(bytes));process.stdout.write(frame);}
 else if(mode==='decode')process.stdout.write(decodeReport(readFileSync(path,'utf8')));
 else throw Error('Use encode <public report> or decode <raw job log>');
}
