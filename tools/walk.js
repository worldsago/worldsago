const {chromium}=require('playwright-core');
(async()=>{const [url,mode,yaw,n,gap,out]=process.argv.slice(2);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:900,height:560}});p.on('pageerror',e=>console.log('PE:',e.message));p.on('console',m=>{if(m.type()==='error')console.log('C:',m.text())});
await p.goto(url);await p.waitForFunction(()=>window.__dbg,null,{timeout:60000});await p.waitForTimeout(4000);
await p.evaluate(m=>window.__walk(m),mode);await p.waitForTimeout(mode==='rest'?9000:5000);
for(let i=0;i<+n;i++){await p.evaluate(y=>window.__cam(+y,13,1.6),yaw);await p.waitForTimeout(+gap);await p.screenshot({path:`${out}${i}.png`,type:'png'});}
console.log('ph',await p.evaluate(()=>[window.__d.gph,window.__d.speed]));await b.close();})();
