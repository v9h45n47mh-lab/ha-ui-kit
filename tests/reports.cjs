const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 try{
  const page=await browser.newPage({locale:'de-DE'}),source=fs.readFileSync(path.join(__dirname,'../dist/family-ui.js'),'utf8');
  fs.mkdirSync(path.join(__dirname,'../test-results'),{recursive:true});
  for(const width of [320,375,430,1100])for(const dark of [false,true]){
   await page.setViewportSize({width,height:1100});
   await page.setContent('<style>body{margin:12px}#card{max-width:760px;margin:auto}</style><div id="card"></div>');
   await page.addScriptTag({type:'module',content:source+';window.kit={UI_CSS,datePickerNavigation,comparisonTable};'});
   await page.evaluate(dark=>{
    const host=document.querySelector('#card'),r=host.attachShadow({mode:'open'});host.style.colorScheme=dark?'dark':'light';
    Object.entries(dark?{'--ha-card-background':'#1c1c1c','--primary-text-color':'#eee','--secondary-text-color':'#aaa','--divider-color':'#444','--secondary-background-color':'#222'}:{}).forEach(([k,v])=>host.style.setProperty(k,v));
    const {UI_CSS,datePickerNavigation,comparisonTable}=kit;
    r.innerHTML='<style>'+UI_CSS+'</style><ha-card><main><h3>THG · Änderungsbericht</h3>'+datePickerNavigation({id:'date',value:'2026-11-27'})+'<article class="subpanel">'+comparisonTable({rows:[{label:'Datum',before:'03.12.2026',after:'03.12.2026'},{label:'Klasse',before:'8b',after:'8b'},{label:'Stunde',before:'6.',after:'6.'},{label:'Uhrzeit',before:'12:25–13:10',after:'12:25–13:10'},{label:'Eintrag',before:'06. Std. · Mathematik · Von Fr, 04.12., 1. Stunde verschoben',after:'06. Std. · Mathematik · Von Fr, 11.12., 1. Stunde verschoben'},{label:'Lehrer',before:'Lehrkraft A (Vertretung: B)',after:'Lehrkraft A (Vertretung: B)'},{label:'Info',before:'Von Fr, 04.12., 1. Stunde verschoben',after:'Von Fr, 11.12., 1. Stunde verschoben'},{label:'Quelle',before:'THG Schul-App – Alle Vertretungen',after:'THG Schul-App – Alle Vertretungen'}]})+'</article></main></ha-card>';
   },dark);
   const result=await page.locator('#card').evaluate(host=>{
    const r=host.shadowRoot,rect=el=>{const a=el.getBoundingClientRect();return {x:a.x,y:a.y,width:a.width,height:a.height,centre:a.y+a.height/2,right:a.right};};
    const input=r.querySelector('input'),buttons=[...r.querySelectorAll('.fui-date-navigation button')],labels=[...r.querySelectorAll('tbody th')];
    return {input:rect(input),buttons:buttons.map(rect),hiddenLabel:getComputedStyle(r.querySelector('label span')).position==='absolute',labels:labels.map(el=>({text:el.textContent,...rect(el),font:parseFloat(getComputedStyle(el).fontSize),textHeight:(()=>{const range=document.createRange();range.selectNodeContents(el);return range.getBoundingClientRect().height;})()})),pageOverflow:document.documentElement.scrollWidth>innerWidth,cardOverflow:host.scrollWidth>host.clientWidth,tableOverflow:r.querySelector('table').scrollWidth>r.querySelector('.fui-comparison').clientWidth,rows:[...r.querySelectorAll('tbody tr')].map(tr=>[...tr.children].map(rect)),afterColor:getComputedStyle(r.querySelector('.fui-comparison-after')).color,background:getComputedStyle(r.querySelector('ha-card')).backgroundColor};
   });
   assert.equal(result.hiddenLabel,true);assert.equal(result.pageOverflow,false);assert.equal(result.cardOverflow,false);assert.equal(result.tableOverflow,false);
   result.buttons.forEach(b=>assert.ok(Math.abs(b.centre-result.input.centre)<1,'Date and arrows have the same centre'));
   result.labels.forEach(l=>assert.ok(l.textHeight<l.font*2,'Field labels stay on one line'));
   result.rows.forEach(([label,before,after])=>{assert.ok(after.x>=before.right-1,'Alt/Neu do not overlap');assert.ok(Math.abs(before.y-after.y)<1,'Values share a row');if(width<600)assert.ok(label.y<before.y,'Mobile labels occupy their own line');});
   assert.equal(result.afterColor,dark?'rgb(238, 238, 238)':'rgb(33, 33, 33)');
   assert.equal(result.background,dark?'rgb(28, 28, 28)':'rgb(255, 255, 255)');
   await page.screenshot({path:path.join(__dirname,`../test-results/reports-${width}-${dark?'dark':'light'}.png`),fullPage:true});
  }
  console.log('Report controls: aligned date/arrows, hidden label, legible field labels and aligned Alt/Neu at 320/375/430/1100 px in both themes passed.');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1)});
