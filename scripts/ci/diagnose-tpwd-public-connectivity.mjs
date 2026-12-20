import { Resolver } from 'node:dns/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { pathToFileURL } from 'node:url';

const execCurl = promisify(execFile);
const publicTargets = [
  ['tpwd','tpwd.texas.gov','https://tpwd.texas.gov/fishboat/fish/recreational/lakes/tawakoni/'],
  ['github','api.github.com','https://api.github.com/repos/keeptxred/TexasDefined'],
];
const plannerSources = [
  ['tpwd-cedar-cleburne','tpwd.texas.gov','https://tpwd.texas.gov/state-parks/cleburne/trails-info'],
  ['tpwd-fort-parker','tpwd.texas.gov','https://tpwd.texas.gov/state-parks/fort-parker/trails-info'],
  ['tpwd-lake-tyler','tpwd.texas.gov','https://tpwd.texas.gov/huntwild/wildlife/wildlife-trails/ppwe/lake-tyler-loop'],
];
const proxyKeys=['HTTP_PROXY','HTTPS_PROXY','ALL_PROXY','NO_PROXY','http_proxy','https_proxy','all_proxy','no_proxy'];
const dnsCodes = new Set(['ENODATA','ENOTFOUND','ETIMEOUT','ESERVFAIL','EREFUSED','ECANCELLED','EAI_AGAIN','ECONNREFUSED','ENETUNREACH','EHOSTUNREACH']);
const curlClasses = new Map([[5,'proxy-dns'],[6,'dns'],[7,'connect'],[28,'timeout'],[35,'tls'],[52,'empty-response'],[55,'send'],[56,'receive'],[60,'tls']]);
export async function diagnose({env=process.env, resolver=new Resolver({timeout:1500,tries:1}), curl=execCurl, planner=false}={}) {
  const dns = async (host,family) => {
    try {return {status:'ok',count:(await resolver[family](host)).length};}
    catch (err) {return {status:dnsCodes.has(err?.code)?err.code:'unknown',count:0};}
  };
  const get = async url => {
    try {
      const {stdout}=await curl('curl',['--disable','--silent','--show-error','--proto','=https','--max-redirs','0','--max-time','6','--output','/dev/null','--write-out','%{http_code}','--url',url],
      {timeout:6500,maxBuffer:16384,encoding:'utf8'});
      return /^[1-5][0-9]{2}$/.test(stdout) ? {http:Number(stdout),curl:'ok'} : {http:null,curl:'invalid-status'};
    } catch (err) {
      const code=Number.isInteger(err?.code)&&err.code>=1&&err.code<=99?err.code:null;
      return {http:null,curl:curlClasses.get(code)??(err?.code==='ENOENT'?'missing-curl':err?.killed?'deadline':'other'),exit:code};
    }
  };
  const cases=planner ? [...plannerSources, ...publicTargets] : publicTargets;
  const targets=await Promise.all(cases.map(async ([label,host,url])=>{
    const [A,AAAA,https]=await Promise.all([dns(host,'resolve4'),dns(host,'resolve6'),get(url)]);
    return {label,A,AAAA,https};
  }));
  return {proxyEnvironment:Object.fromEntries(proxyKeys.map(key=>[key,Boolean(env[key])])),targets};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) console.log(JSON.stringify(await diagnose({planner:process.argv.includes('--planner')})));
