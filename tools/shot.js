const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1300,height:800}});p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log('C:',m.text())});p.on('pageerror',e=>console.log('PE:',e.message));
await p.goto(process.argv[2]);await p.waitForTimeout(+process.argv[4]||15000);await p.screenshot({path:process.argv[3]});await b.close();})();
