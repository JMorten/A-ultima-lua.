const fs=require('node:fs');
const {isApplicationRequest}=require('../../tests/browser/http-origin.cjs');
const rows=[4179,4205,4206,4311].map(port=>{
 const base='http://127.0.0.1:'+port;
 const url=base+'/missing.png';
 return {port,oldCollectorMatched:new URL(url).origin==='http://127.0.0.1:4179',correctedCollectorMatched:isApplicationRequest(url,base)};
});
fs.writeFileSync('QA/Missao_70/coletor-comparativo.json',JSON.stringify(rows,null,2));
