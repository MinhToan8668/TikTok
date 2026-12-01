// node chup.cjs → xuất bang-nhan-vat.png từ bang.html
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:2880,height:2500}});
p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+__dirname+'/bang.html');await p.screenshot({path:__dirname+'/bang-nhan-vat.png'});await b.close();})();
