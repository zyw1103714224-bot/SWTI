const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.resolve(__dirname,'..');process.chdir(root);
const data=fs.readFileSync('data.js','utf8'),app=fs.readFileSync('app.js','utf8'),cases=JSON.parse(fs.readFileSync('result-cases.json','utf8'));
const ctx={window:{}};vm.createContext(ctx);vm.runInContext(data,ctx);vm.runInContext(app,ctx);
const mapping={};for(const group of ['singles','pairs'])cases[group].forEach(([name,answers],i)=>{const actual=ctx.window.SWTI_ENGINE.evaluate(answers.split('')).rows.map(r=>r.name).join('|');if(actual!==name)throw Error(`测试答案已变化：${name} -> ${actual}；请先更新 result-cases.json`);mapping[name]=`posters/${group==='singles'?'single':'pair'}-${String(i+1).padStart(2,'0')}.png`});
fs.writeFileSync('poster-manifest.js','window.SWTI_POSTERS = '+JSON.stringify(mapping,null,2)+';\n');
let marker='  landing();\n})();';if(!app.includes(marker))throw Error('渲染入口不存在');
const build=app.replace(marker,`  window.SWTI_BUILD_POSTER = async (answers) => {\n    const result=evaluate(answers.split(''));document.body.className='result-page';\n    root.innerHTML=\`<section class="results"><div id="result-capture">\${result.rows.map(card).join('')}</div><div class="poster-view" hidden><img class="poster-image"></div></section>\`;\n    fitResultHeadlines();const capture=document.querySelector('#result-capture');\n    const url=await makePoster(capture);if(!url)throw new Error('render failed');return url;\n  };\n})();`);
fs.writeFileSync('app-build-temp.js',build);fs.mkdirSync('posters',{recursive:true});console.log('准备完成。请运行 python tools/poster-server.py，然后打开 http://127.0.0.1:4182/tools/poster-builder.html');
