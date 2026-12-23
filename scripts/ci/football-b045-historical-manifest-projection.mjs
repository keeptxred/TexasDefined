import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const old='23b64dbdc2787f597a9a8bf3d0a15354f66081a7';
const current='32f88377aecb637eda76323869aab5f061bce5e0';
function blob(text){const b=Buffer.from(text);return createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');}
/** Historical evidence only. Accept the original bytes or the exact governed alias-only successor; never promote a current URL. */
export function historicalManifestBeforeB045(text){
 if(blob(text)===old)return text;
 assert.equal(blob(text),current,'Unexpected manifest drift; do not falsify historic evidence');
 const m=JSON.parse(text);
 assert.ok(!m.teamIndexableSlugs.includes('san-antonio-legacy')&&m.teamIndexableSlugs.includes('southwest-legacy'));
 const prior=JSON.stringify({...m,teamIndexableSlugs:[...m.teamIndexableSlugs,'san-antonio-legacy'].sort()},null,2)+'\n';
 assert.equal(blob(prior),old,'Exact inverse of alias-only suppression must reproduce historical bytes');
 return prior;
}
