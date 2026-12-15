const {chromium}=require('playwright-core');
(async()=>{const [url,out,cam]=process.argv.slice(2);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1300,height:800}});p.on('pageerror',e=>console.log('PE:',e.message));p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('404'))console.log('C:',m.text())});
const t0=Date.now();await p.goto(url);await p.waitForFunction(()=>window.__dbg,null,{timeout:90000});console.log('ready ms',Date.now()-t0);
await p.waitForTimeout(3000);
if(cam){const c=JSON.parse(cam);await p.evaluate(c=>{const D=window.__dbg;D.controls.maxPolarAngle=Math.PI;D.state.free=true;D.controls.target.set(...c.t);D.camera.position.set(...c.p);D.controls.update();for(const e of document.body.children)if(e.tagName!=='CANVAS'&&!e.querySelector('canvas')&&e.tagName!=='SCRIPT')e.style.display='none';},c);}
await p.waitForTimeout(2500);
console.log('fps-ish',await p.evaluate(()=>new Promise(r=>{let n=0;const t=performance.now();const f=()=>{n++;if(performance.now()-t<2000)requestAnimationFrame(f);else r(n/2)};f();})));
await p.screenshot({path:out});await b.close();})();
