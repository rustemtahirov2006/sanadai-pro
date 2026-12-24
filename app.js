/* core */
var $=function(s){return document.querySelector(s)||document.createElement('div')};
var LB={};
function lib(u){return LB[u]||(LB[u]=new Promise(function(r,j){var e=document.createElement('script');e.src=u;e.onload=r;e.onerror=function(){delete LB[u];j(new Error('load'))};document.head.appendChild(e)}))}
function save(b,n){var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;document.body.appendChild(a);a.click();a.remove()}
function kb(n){return n>1048576?(n/1048576).toFixed(2)+' MB':Math.max(1,Math.round(n/1024))+' KB'}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function f2(n){return isFinite(n)?n.toLocaleString(undefined,{maximumFractionDigits:2}):'-'}
function isPdf(f){return /pdf/i.test(f.type)||/\.pdf$/i.test(f.name)}
function PG(id){var w=$('#'+id);return{set:function(p,t){if(!w.querySelector)return;w.hidden=false;w.classList.toggle('ind',p<0);w.querySelector('i').style.width=(p<0?34:p)+'%';var b=w.querySelector('b');if(!b){b=document.createElement('b');w.appendChild(b)}b.textContent=p<0?'':Math.round(p)+'%';w.querySelector('span').textContent=t||''},hide:function(){w.hidden=true}}}
function pick(i,b){var e=$(i);e.addEventListener('change',function(){var n=e.files?e.files.length:0;if(b)$(b).disabled=!n;var s=$(i+'n');if(n)s.textContent=Array.from(e.files).map(function(f){return f.name}).join(', ')})}
document.querySelectorAll('.drop').forEach(function(d){['dragover','drop'].forEach(function(e){d.addEventListener(e,function(ev){ev.preventDefault();if(e==='drop'){var i=d.querySelector('input');i.files=ev.dataTransfer.files;i.dispatchEvent(new Event('change'))}})})});
function canv(b,s,nobg){var c=document.createElement('canvas');c.width=Math.max(1,Math.round(b.width*s));c.height=Math.max(1,Math.round(b.height*s));var x=c.getContext('2d');if(!nobg){x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height)}x.drawImage(b,0,0,c.width,c.height);return c}
function blob(c,t,q){return new Promise(function(r){c.toBlob(r,t||'image/jpeg',q)})}
function jpg(c,q){return blob(c,'image/jpeg',q||.92)}
var HEIC='https://cdnjs.cloudflare.com/ajax/libs/heic2any/0.0.4/heic2any.min.js',PDFJS='/vendor/pdf.min.js',PDFW='/vendor/pdf.worker.min.js',JSZ='/vendor/jszip.min.js',FK='/vendor/fontkit.umd.min.js',NOTO='https://cdn.jsdelivr.net/gh/notofonts/notofonts.github.io/fonts/NotoSans/hinted/ttf/';
async function bmp(f){try{return await createImageBitmap(f)}catch(e){if(/hei[cf]/i.test(f.type+f.name)){await lib(HEIC);var r=await heic2any({blob:f,toType:'image/jpeg',quality:.95});return createImageBitmap(Array.isArray(r)?r[0]:r)}throw e}}
var PJ;
function pdfjs(){return PJ||(PJ=import(PDFJS).then(function(m){m.GlobalWorkerOptions.workerSrc=PDFW;return{getDocument:function(o){o.isEvalSupported=false;return m.getDocument(o)}}}).catch(function(e){PJ=null;throw e}))}
function tick(){return new Promise(function(r){setTimeout(r,0)})}
/* canvas for one PDF page, kept below the size that phones can handle */
async function pageCanvas(pg,scale){var b=pg.getViewport({scale:1}),sc=Math.min(scale,Math.sqrt(16e6/(b.width*b.height))),vp=pg.getViewport({scale:sc}),c=document.createElement('canvas');c.width=Math.floor(vp.width);c.height=Math.floor(vp.height);var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:x,viewport:vp}).promise;return c}
function free(c){c.width=c.height=0}
function locked(e){return /encrypt|password/i.test((e&&(e.name+' '+e.message))||'')}
/* Scripts the embedded font cannot draw (Arabic, Hebrew, CJK ...) are drawn by the browser */
var CPLX=/[^\u0000-\u052F\u1E00-\u1EFF\u2000-\u206F\u20A0-\u20CF\u2100-\u214F\u2190-\u22FF]/,RTL=/[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;
function textImg(t,z,bold,css){var k=4,c=document.createElement('canvas'),x=c.getContext('2d'),font=(bold?'700 ':'400 ')+(z*k)+'px "Noto Sans Arabic","Noto Naskh Arabic",Tahoma,Arial,sans-serif';x.font=font;var w=Math.ceil(x.measureText(t).width)+2*k,h=Math.ceil(z*k*1.6),base=Math.ceil(z*k*1.15);c.width=Math.max(1,w);c.height=h;x=c.getContext('2d');x.font=font;x.fillStyle=css;x.direction=RTL.test(t)?'rtl':'ltr';x.textAlign='left';x.fillText(t,k,base);return{url:c.toDataURL('image/png'),w:w/k,h:h/k,pad:1,drop:(h-base)/k}}
function textWidth(t,z,bold){var x=document.createElement('canvas').getContext('2d');x.font=(bold?'700 ':'400 ')+'100px "Noto Sans Arabic","Noto Naskh Arabic",Tahoma,Arial,sans-serif';return x.measureText(t).width*z/100}
async function zip(fl){await lib(JSZ);var z=new JSZip();fl.forEach(function(f){z.file(f.n,f.b)});return z.generateAsync({type:'blob'})}
async function enc(c,kbT,type){type=type||'image/jpeg';if(!kbT)return blob(c,type,.95);var lo=.3,hi=.95,best=null;for(var i=0;i<7;i++){var q=(lo+hi)/2,b=await blob(c,type,q);if(b.size<=kbT*1024){best=b;lo=q}else hi=q}return best||blob(c,type,.3)}
function lat(t){return String(t).replace(/\u0259/g,'e').replace(/\u018f/g,'E').replace(/\u011f/g,'g').replace(/\u011e/g,'G').replace(/\u015f/g,'s').replace(/\u015e/g,'S').replace(/\u0131/g,'i').replace(/\u0130/g,'I').replace(/[^\x20-\x7E\u00C0-\u00FF]/g,'')}
var FB={};
function fbytes(n){return FB[n]||(FB[n]=fetch(NOTO+n+'.ttf').then(function(r){if(!r.ok)throw new Error('font');return r.arrayBuffer()}))}
async function pdfFonts(d){try{await lib(FK);d.registerFontkit(fontkit);var r=await d.embedFont(await fbytes('NotoSans-Regular'),{subset:true}),b=await d.embedFont(await fbytes('NotoSans-Bold'),{subset:true});return{r:r,b:b,u:true}}
catch(e){return{r:await d.embedFont(PDFLib.StandardFonts.Helvetica),b:await d.embedFont(PDFLib.StandardFonts.HelveticaBold),u:false}}}
function rgbOf(h){var n=parseInt(h.slice(1),16);return PDFLib.rgb((n>>16&255)/255,(n>>8&255)/255,(n&255)/255)}
var COL={green:[.07,.5,.36],blue:[.18,.43,.87],coral:[.83,.25,.18],purple:[.48,.3,.85],dark:[.1,.14,.13]};
function accent(k){var c=COL[k]||COL.green;return PDFLib.rgb(c[0],c[1],c[2])}
async function newDoc(){var d=await PDFLib.PDFDocument.create(),F=await pdfFonts(d),o={d:d,F:F,r:F.r,b:F.b,x0:48,wd:499,hook:null};
o.q=[];o.s=function(s){return F.u||CPLX.test(s)?String(s):lat(s)};o.width=function(s,z,b){return CPLX.test(s)?textWidth(s,z,b):(b?o.b:o.r).widthOfTextAtSize(s,z)};o.flush=async function(){for(var i=0;i<o.q.length;i++){var j=o.q[i],im=await d.embedPng(j.m.url);j.pg.drawImage(im,{x:j.x-j.m.pad,y:j.y-j.m.drop,width:j.m.w,height:j.m.h})}o.q=[]};
o.add=function(){o.pg=d.addPage([595,842]);o.y=794;if(o.hook)o.hook(o.pg)};o.add();
o.t=function(s,x,z,b,c,pg){var t=o.s(s),col=c||PDFLib.rgb(.1,.13,.12),p=pg||o.pg;if(CPLX.test(t)){o.q.push({pg:p,x:x,y:o.y,m:textImg(t,z,b,'rgb('+[col.red,col.green,col.blue].map(function(v){return Math.round(v*255)}).join(',')+')')});return}p.drawText(t,{x:x,y:o.y,size:z,font:b?o.b:o.r,color:col})};
o.tr=function(s,xr,z,b,c){s=o.s(s);o.t(s,xr-o.width(s,z,b),z,b,c)};
o.wrap=function(s,z,w,b){var out=[];o.s(s).split('\n').forEach(function(ln){var c='';ln.split(' ').forEach(function(wd){var t=c?c+' '+wd:wd;if(c&&o.width(t,z,b)>w){out.push(c);c=wd}else c=t});out.push(c)});return out};
o.need=function(h){if(o.y-h<56)o.add()};return o}
function listUI(arr,sel,cb){var ul=$(sel);ul.innerHTML='';arr.forEach(function(f,i){var li=document.createElement('li');
li.innerHTML='<span>'+esc(f.name||'Page '+(i+1))+(f.size?' <span class="sz">'+kb(f.size)+(f.info?' \u00b7 '+f.info:'')+'</span>':'')+'</span><span class="ac"><button class="alt" type="button" data-a="u" aria-label="Move up">\u2191</button><button class="alt" type="button" data-a="d" aria-label="Move down">\u2193</button><button class="alt" type="button" data-a="x" aria-label="Remove">\u00d7</button></span>';
li.onclick=function(e){var a=e.target.dataset&&e.target.dataset.a;if(!a)return;if(a==='u'&&i>0)arr.splice(i-1,0,arr.splice(i,1)[0]);if(a==='d'&&i<arr.length-1)arr.splice(i+1,0,arr.splice(i,1)[0]);if(a==='x')arr.splice(i,1);listUI(arr,sel,cb);if(cb)cb()};ul.appendChild(li)});if(cb)cb()}

/* UI */
(function(){var b=document.body,m=$('#menu'),s=$('#sheet');
function cl(){s.hidden=true;m.setAttribute('aria-expanded','false')}
if(m.id){m.addEventListener('click',function(){var o=s.hidden;s.hidden=!o;m.setAttribute('aria-expanded',String(o))});
document.addEventListener('click',function(e){if(!s.hidden&&!s.contains(e.target)&&!m.contains(e.target))cl()});document.addEventListener('keydown',function(e){if(e.key==='Escape')cl()})}
var q=$('#nq');if(q.id)q.addEventListener('input',function(){var v=q.value.toLowerCase().trim();
document.querySelectorAll('.tool').forEach(function(a){a.style.display=!v||a.textContent.toLowerCase().indexOf(v)>-1?'':'none'});
document.querySelectorAll('.grp').forEach(function(g){g.style.display=g.querySelector('.tool:not([style*="none"])')?'':'none'})});
document.querySelectorAll('.drop').forEach(function(d){['dragenter','dragover'].forEach(function(e){d.addEventListener(e,function(){d.classList.add('over')})});['dragleave','drop'].forEach(function(e){d.addEventListener(e,function(){d.classList.remove('over')})})});
try{if(!localStorage.getItem('ck')){var c=document.createElement('div');c.className='ck';c.innerHTML='<p>We use cookies for basic site features. <a href="/cookies">Learn more</a></p><button>Got it</button>';b.appendChild(c);c.querySelector('button').onclick=function(){try{localStorage.setItem('ck','1')}catch(e){}c.remove()}}}catch(e){}
})();

/* Swipe pager */
(function(){var p=$('#pager');if(!p.id)return;var cs=document.querySelectorAll('#cats button'),sl=p.querySelectorAll('.slide'),r=$('#results'),q=$('#nq'),ct=$('#cats'),pl=document.createElement('span'),cur=-1,raf=0;
pl.className='pl';ct.insertBefore(pl,ct.firstChild);
function pos(i){return sl[i].offsetLeft-(innerWidth>=760?0:16)}
function upd(){raf=0;var st=sl.length>1?pos(1)-pos(0):1,f=Math.max(0,Math.min(sl.length-1,p.scrollLeft/st)),i=Math.floor(f),j=Math.min(i+1,sl.length-1),t=f-i,a=cs[i],b=cs[j];
pl.style.transform='translateX('+(a.offsetLeft+(b.offsetLeft-a.offsetLeft)*t)+'px)';pl.style.width=(a.offsetWidth+(b.offsetWidth-a.offsetWidth)*t)+'px';
var k=Math.round(f);if(k!==cur){cur=k;cs.forEach(function(c,n){c.classList.toggle('on',n===k)});pl.className='pl '+cs[k].className.split(' ')[0];
sl.forEach(function(s,n){s.classList.toggle('act',n===k)});if(ct.scrollTo)ct.scrollTo({left:cs[k].offsetLeft-12,behavior:'smooth'})}}
cs.forEach(function(c,i){c.addEventListener('click',function(){p.scrollTo({left:pos(i),behavior:'smooth'})})});
p.addEventListener('scroll',function(){if(!raf)raf=requestAnimationFrame(upd)},{passive:true});addEventListener('resize',upd);upd();
q.addEventListener('input',function(){var v=q.value.toLowerCase().trim();if(!v){r.hidden=true;p.hidden=false;ct.hidden=false;upd();return}
var h='';p.querySelectorAll('.tool').forEach(function(a){if(a.textContent.toLowerCase().indexOf(v)>-1)h+=a.outerHTML});
r.innerHTML=h||'<p class="note">No tools found.</p>';r.hidden=false;p.hidden=true;ct.hidden=true})})();

/* Merge */
(function(){if(!$('#mgin').id)return;var fs=[];function upd(){$('#mggo').disabled=fs.length<2}
$('#mgin').addEventListener('change',async function(e){var n=Array.from(e.target.files);e.target.value='';for(var f of n){if(isPdf(f)){try{f.info=(await PDFLib.PDFDocument.load(await f.arrayBuffer())).getPageCount()+' pages'}catch(x){$('#mgmsg').textContent='"'+f.name+'" is password-protected or damaged, so it was not added.';continue}}else f.info='image';fs.push(f)}listUI(fs,'#mglist',upd)});
$('#mggo').addEventListener('click',async function(){var pr=PG('mgprog'),m=$('#mgmsg');$('#mggo').disabled=true;
try{var o=await PDFLib.PDFDocument.create();
for(var i=0;i<fs.length;i++){var f=fs[i];pr.set(Math.round(i/fs.length*100),'Adding '+(i+1)+' of '+fs.length);await tick();
if(isPdf(f)){var d=await PDFLib.PDFDocument.load(await f.arrayBuffer());(await o.copyPages(d,d.getPageIndices())).forEach(function(p){o.addPage(p)})}
else{var b=await bmp(f),c=canv(b,Math.min(1,2000/Math.max(b.width,b.height))),im=await o.embedJpg(await (await jpg(c)).arrayBuffer()),L=c.width>c.height,W=L?842:595,H=L?595:842,s=Math.min((W-40)/c.width,(H-40)/c.height),w=c.width*s,h=c.height*s;o.addPage([W,H]).drawImage(im,{x:(W-w)/2,y:(H-h)/2,width:w,height:h})}}
pr.set(100,'Saving...');save(new Blob([await o.save()],{type:'application/pdf'}),'merged.pdf');pr.hide();m.textContent='Done. Your merged PDF was downloaded.'}
catch(x){pr.hide();m.textContent='Could not merge. A file may be damaged or password-protected.'}upd()})})();
/* Split */
(function(){if(!$('#spin').id)return;var buf=null,n=0;
function mode(){var v=$('#spmode').value;$('#sprow').hidden=v!=='range';$('#spnrow').hidden=v!=='every'}
$('#spmode').addEventListener('change',mode);mode();
$('#spin').addEventListener('change',async function(e){var f=e.target.files[0];if(!f)return;try{buf=await f.arrayBuffer();n=(await PDFLib.PDFDocument.load(buf)).getPageCount();$('#spinfo').textContent=f.name+': '+n+' pages';$('#spgo').disabled=false}catch(x){$('#spmsg').textContent='Could not read this PDF.';$('#spgo').disabled=true}});
$('#spgo').addEventListener('click',async function(){var m=$('#spmsg'),pr=PG('spprog'),v=$('#spmode').value;
try{var d=await PDFLib.PDFDocument.load(buf);async function mk(ix){var o=await PDFLib.PDFDocument.create();(await o.copyPages(d,ix)).forEach(function(p){o.addPage(p)});return new Blob([await o.save()],{type:'application/pdf'})}
if(v==='range'){var ix=[];$('#sprange').value.split(',').forEach(function(p){var q=p.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);if(!q)return;for(var i=+q[1];i<=+(q[2]||q[1]);i++)if(i>=1&&i<=n)ix.push(i-1)});if(!ix.length){m.textContent='Enter pages like 1-3, 5. This file has '+n+' pages.';return}save(await mk(ix),'split.pdf');m.textContent='Done. Kept '+ix.length+' of '+n+' pages.';return}
var step=v==='single'?1:Math.max(1,+$('#spn').value||1),fl=[];for(var s=0;s<n;s+=step){pr.set(Math.round(s/n*100),'Splitting...');var ix2=[];for(var j=s;j<Math.min(n,s+step);j++)ix2.push(j);fl.push({n:'part-'+(fl.length+1)+'.pdf',b:await mk(ix2)})}
pr.set(-1,'Creating ZIP...');save(await zip(fl),'split.zip');pr.hide();m.textContent='Done. '+fl.length+' files in the ZIP.'}catch(x){pr.hide();m.textContent='Could not split this PDF.'}})})();
/* Organize */
(function(){if(!$('#ogin').id)return;var og=[],buf=null;
function draw(){var g=$('#oggrid');g.innerHTML='';og.forEach(function(p,k){var d=document.createElement('div');d.className='pg'+(p.d?' del':'');var w=document.createElement('div');w.className='th2';p.c.style.transform='rotate('+p.r+'deg)';w.appendChild(p.c);d.appendChild(w);
var l=document.createElement('div');l.className='pn';l.textContent=k+1;d.appendChild(l);var b=document.createElement('div');b.className='pb';
[['\u2039','l','Move earlier'],['\u21bb','r','Rotate'],['\u00d7','d','Delete'],['\u203a','n','Move later']].forEach(function(x){var e=document.createElement('button');e.type='button';e.className='alt';e.textContent=x[0];e.setAttribute('aria-label',x[2]);
e.onclick=function(){if(x[1]==='l'&&k>0)og.splice(k-1,0,og.splice(k,1)[0]);if(x[1]==='n'&&k<og.length-1)og.splice(k+1,0,og.splice(k,1)[0]);if(x[1]==='r')p.r=(p.r+90)%360;if(x[1]==='d')p.d=!p.d;draw()};b.appendChild(e)});d.appendChild(b);g.appendChild(d)})}
$('#ogrev').addEventListener('click',function(){og.reverse();draw()});$('#ogrot').addEventListener('click',function(){og.forEach(function(p){p.r=(p.r+90)%360});draw()});
$('#ogin').addEventListener('change',async function(e){var f=e.target.files[0],m=$('#ogmsg'),pr=PG('ogprog');if(!f)return;og=[];$('#oggrid').innerHTML='';$('#oggo').disabled=true;pr.set(-1,'Loading pages...');
try{var P=await pdfjs();buf=await f.arrayBuffer();var pdf=await P.getDocument({data:buf.slice(0)}).promise,n=pdf.numPages;if(n>120){pr.hide();m.textContent='This PDF has '+n+' pages. The limit is 120.';return}
for(var i=1;i<=n;i++){pr.set(Math.round(i/n*100),'Page '+i+' of '+n);var pg=await pdf.getPage(i),vp=pg.getViewport({scale:.35}),c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;og.push({i:i-1,r:0,d:false,c:c})}
pr.hide();$('#oggo').disabled=false;m.textContent=n+' pages. Rearrange, rotate or delete, then save.';draw()}catch(x){pr.hide();m.textContent='Could not read this PDF. It may be damaged or password-protected.'}});
$('#oggo').addEventListener('click',async function(){var m=$('#ogmsg'),keep=og.filter(function(x){return!x.d});if(!keep.length){m.textContent='Keep at least one page.';return}
try{var d=await PDFLib.PDFDocument.load(buf),o=await PDFLib.PDFDocument.create(),ps=await o.copyPages(d,keep.map(function(x){return x.i}));ps.forEach(function(p,k){p.setRotation(PDFLib.degrees((p.getRotation().angle+keep[k].r)%360));o.addPage(p)});
save(new Blob([await o.save()],{type:'application/pdf'}),'organized.pdf');m.textContent='Done. Your PDF was downloaded.'}catch(x){m.textContent='Could not save the PDF.'}})})();
/* PDF to images */
(function(){if(!$('#p2in').id)return;pick('#p2in','#p2go');
$('#p2go').addEventListener('click',async function(){var m=$('#p2msg'),pr=PG('p2prog'),ul=$('#p2list');ul.innerHTML='';$('#p2zw').innerHTML='';$('#p2go').disabled=true;
try{var P=await pdfjs(),f=$('#p2in').files[0],pdf=await P.getDocument({data:await f.arrayBuffer()}).promise,n=pdf.numPages,png=$('#p2fmt').value==='png',sc=+$('#p2sc').value,fl=[],base=f.name.replace(/\.pdf$/i,'');
if(n>300){pr.hide();m.textContent='This PDF has '+n+' pages. The limit is 300. Split it first.';$('#p2go').disabled=false;return}
for(var i=1;i<=n;i++){pr.set(Math.round((i-1)/n*100),'Page '+i+' of '+n);var pg=await pdf.getPage(i),c=await pageCanvas(pg,sc*1.33);
var b=await blob(c,png?'image/png':'image/jpeg',.92),nm=base+'-page-'+i+(png?'.png':'.jpg');fl.push({n:nm,b:b});var li=document.createElement('li'),a=document.createElement('a');li.innerHTML='<span>Page '+i+' <span class="sz">'+kb(b.size)+'</span></span>';a.className='btn';a.textContent='Download';a.href=URL.createObjectURL(b);a.download=nm;li.appendChild(a);ul.appendChild(li);free(c)}
pr.hide();m.textContent='Done.';if(fl.length>1){var z=document.createElement('button');z.type='button';z.textContent='Download all (ZIP)';z.onclick=async function(){save(await zip(fl),base+'-images.zip')};$('#p2zw').appendChild(z)}}
catch(e){pr.hide();m.textContent='Could not convert this PDF. It may be damaged or password-protected.'}$('#p2go').disabled=false})})();
/* Images to PDF */
(function(){if(!$('#i2in').id)return;var fs=[];function upd(){$('#i2go').disabled=!fs.length}
$('#i2in').addEventListener('change',function(e){Array.from(e.target.files).forEach(function(f){fs.push(f)});e.target.value='';listUI(fs,'#i2list',upd)});
$('#i2go').addEventListener('click',async function(){var m=$('#i2msg'),pr=PG('i2prog'),sz=$('#i2size').value,mg=+$('#i2mar').value,q=+$('#i2q').value;$('#i2go').disabled=true;
try{var o=await PDFLib.PDFDocument.create();for(var i=0;i<fs.length;i++){pr.set(Math.round(i/fs.length*100),'Image '+(i+1)+' of '+fs.length);var b=await bmp(fs[i]),c=canv(b,Math.min(1,2400/Math.max(b.width,b.height))),im=await o.embedJpg(await (await jpg(c,q)).arrayBuffer()),W,H;
if(sz==='fit'){var k=842/Math.max(c.width,c.height);W=c.width*k;H=c.height*k}else{var l=c.width>c.height,a=sz==='a4'?[595,842]:[612,792];W=l?a[1]:a[0];H=l?a[0]:a[1]}
var s=Math.min((W-2*mg)/c.width,(H-2*mg)/c.height),w=c.width*s,h=c.height*s;o.addPage([W,H]).drawImage(im,{x:(W-w)/2,y:(H-h)/2,width:w,height:h})}
save(new Blob([await o.save()],{type:'application/pdf'}),'images.pdf');pr.hide();m.textContent='Done. Your PDF was downloaded.'}catch(e){pr.hide();m.textContent='Could not create the PDF. Make sure every file is a normal image.'}upd()})})();
/* Compress PDF */
/* EXIF orientation of a JPEG (1 = none). Rotated files are left untouched. */
function jpegTurn(b){var i=2;while(i+4<b.length&&b[i]===255){var mk=b[i+1],len=b[i+2]*256+b[i+3];if(mk===225&&b[i+4]===69&&b[i+5]===120){var t=i+10,le=b[t]===73,u16=function(o){return le?b[o]+b[o+1]*256:b[o]*256+b[o+1]},ifd=t+(le?b[t+4]+b[t+5]*256:b[t+6]*256+b[t+7]),n=u16(ifd);for(var k=0;k<n;k++){var e=ifd+2+k*12;if(u16(e)===274)return u16(e+8)}return 1}if(mk===218)break;i+=2+len}return 1}
/* Re-encode the photos inside a PDF. Text, links and vector drawings stay as they are. */
async function shrinkImages(doc,max,q,step){var L=PDFLib,N=function(n){return L.PDFName.of(n)},ctx=doc.context,
list=ctx.enumerateIndirectObjects().filter(function(e){return e[1] instanceof L.PDFRawStream&&e[1].dict.get(N('Subtype'))===N('Image')});
for(var i=0;i<list.length;i++){if(step)step(i,list.length);var ref=list[i][0],o=list[i][1],d=o.dict;
try{var f=d.lookup(N('Filter'));if(f instanceof L.PDFArray){if(f.size()!==1)continue;f=f.lookup(0)}if(f!==N('DCTDecode'))continue;
var cs=d.lookup(N('ColorSpace'));if(cs instanceof L.PDFArray&&cs.lookup(0)===N('ICCBased')){var nc=cs.lookup(1).dict.lookup(N('N')).asNumber();if(nc!==1&&nc!==3)continue}else if(cs!==N('DeviceRGB')&&cs!==N('DeviceGray'))continue;
if(d.get(N('Decode'))||d.get(N('Mask'))||d.get(N('DecodeParms')))continue;
var old=o.contents;if(old.length<20000||jpegTurn(old)!==1)continue;
var bm=await createImageBitmap(new Blob([old],{type:'image/jpeg'})),c=canv(bm,Math.min(1,max/Math.max(bm.width,bm.height))),nb=new Uint8Array(await (await jpg(c,q)).arrayBuffer());
if(nb.length<old.length*.9){d.set(N('Width'),ctx.obj(c.width));d.set(N('Height'),ctx.obj(c.height));d.set(N('ColorSpace'),N('DeviceRGB'));d.set(N('BitsPerComponent'),ctx.obj(8));d.set(N('Filter'),N('DCTDecode'));d.set(N('Length'),ctx.obj(nb.length));ctx.assign(ref,L.PDFRawStream.of(d,nb))}
free(c);if(bm.close)bm.close()}catch(e){}}}
(function(){if(!$('#cpin').id)return;pick('#cpin','#cpgo');
var LIGHT={'130|0.7':[1600,.7],'100|0.55':[1100,.55],'170|0.8':[2400,.82]};
$('#cpgo').addEventListener('click',async function(){var m=$('#cpmsg'),pr=PG('cpprog'),o=$('#cpout'),f=$('#cpin').files[0],target=+$('#cpt').value*1024;o.innerHTML='';$('#cpgo').disabled=true;
try{var buf=await f.arrayBuffer(),kept=true,out=null;
async function light(k){pr.set(-1,'Optimizing...');var d=await PDFLib.PDFDocument.load(buf);await shrinkImages(d,LIGHT[k][0],LIGHT[k][1],function(i,n){pr.set(Math.round(i/n*100),'Image '+(i+1)+' of '+n)});return new Blob([await d.save({useObjectStreams:true})],{type:'application/pdf'})}
var PJD=null;
async function strong(dpi,q){var P=await pdfjs(),pdf=PJD||(PJD=await P.getDocument({data:buf.slice(0)}).promise),n=pdf.numPages;if(n>300)throw new Error('pages');var d2=await PDFLib.PDFDocument.create();
for(var i=1;i<=n;i++){pr.set(Math.round((i-1)/n*100),'Page '+i+' of '+n);var pg=await pdf.getPage(i),b=pg.getViewport({scale:1}),c=await pageCanvas(pg,dpi/72),im=await d2.embedJpg(await (await jpg(c,q)).arrayBuffer());d2.addPage([b.width,b.height]).drawImage(im,{x:0,y:0,width:b.width,height:b.height});free(c)}
return new Blob([await d2.save({useObjectStreams:true})],{type:'application/pdf'})}
var lv=$('#cplv').value;
if(target){if(f.size<=target){pr.hide();m.textContent='This file is already smaller than the target size.';$('#cpgo').disabled=false;return}
out=await light('130|0.7');if(out.size>target)out=await light('100|0.55');
var ladder=[[130,.7],[100,.55],[85,.45],[72,.35],[55,.3]];
for(var s=0;s<ladder.length&&out.size>target;s++){var r=await strong(ladder[s][0],ladder[s][1]);if(r.size<out.size){out=r;kept=false}}}
else if($('#cpm').value==='keep')out=await light(lv);
else{var v=lv.split('|');out=await strong(+v[0],+v[1]);kept=false}
pr.hide();var pc=Math.round((1-out.size/f.size)*100),u=URL.createObjectURL(out);
if(out.size>=f.size){m.textContent=kept?'This PDF could not be made smaller with this method. Try Strong.':'This PDF is already as small as this tool can make it.'}
else{o.innerHTML='<p><b>'+kb(f.size)+'</b> \u2192 <b>'+kb(out.size)+'</b> (\u2212'+pc+'%)</p><p><a class="btn" download="compressed.pdf" href="'+u+'">Download PDF</a></p>';
m.textContent=target&&out.size>target?'The target size could not be reached. This is the smallest result.':kept?'Done. Text and links were kept.':'Done. Pages were saved as images, so text cannot be selected.'}}
catch(e){pr.hide();m.textContent=e.message==='pages'?'Strong mode works with up to 300 pages. Split the PDF first.':locked(e)?'This PDF is password-protected or encrypted.':'Could not compress this PDF. It may be damaged.'}$('#cpgo').disabled=false})})();

/* OCR */
(function(){if(!$('#ocgo').id)return;pick('#ocin','#ocgo');var pdfBytes=null;
$('#ocgo').addEventListener('click',async function(){var m=$('#ocmsg'),pr=PG('ocprog'),fl=Array.from($('#ocin').files),out='',w=null,cut=0;$('#ocgo').disabled=true;$('#octext').value='';$('#ocpdf').hidden=true;pdfBytes=null;
async function worker(){if(w)return w;pr.set(-1,'Loading the reader...');await lib('https://cdnjs.cloudflare.com/ajax/libs/tesseract.js/5.0.5/tesseract.min.js');
w=await Tesseract.createWorker($('#oclang').value,1,{logger:function(x){if(x.progress!=null)pr.set(Math.round(x.progress*100),(x.status==='recognizing text'?'Reading text ':'Loading language data ')+Math.round(x.progress*100)+'%')}});return w}
try{for(var k=0;k<fl.length;k++){var f=fl[k];m.textContent='File '+(k+1)+' of '+fl.length+'...';
if(isPdf(f)){var P=await pdfjs(),pdf=await P.getDocument({data:await f.arrayBuffer()}).promise,n=Math.min(pdf.numPages,100);if(pdf.numPages>n)cut=pdf.numPages;
for(var i=1;i<=n;i++){var pg=await pdf.getPage(i),tc=await pg.getTextContent(),ly=null,px=0,ln='',tx='';
tc.items.forEach(function(it){var y=Math.round(it.transform[5]),x=it.transform[4];if(ly!==null&&Math.abs(y-ly)>3){tx+=ln.trim()+'\n';ln=''}else if(ln&&x-px>1&&it.str&&ln.slice(-1)!==' '&&it.str[0]!==' ')ln+=' ';ln+=it.str;ly=y;px=x+(it.width||0)});tx+=ln.trim();
if(tx.replace(/\s/g,'').length<25){pr.set(-1,'Page '+i+' of '+n+' needs OCR...');var vp=pg.getViewport({scale:2}),c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;var x2=c.getContext('2d');x2.fillStyle='#fff';x2.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:x2,viewport:vp}).promise;var wk=await worker();tx=(await wk.recognize(c)).data.text}
out+=tx.trim()+'\n\n'}}
else{var wk2=await worker(),r=await wk2.recognize(await bmp(f).then(function(b){return canv(b,Math.min(1,3000/Math.max(b.width,b.height)))}),{},fl.length===1?{pdf:true}:{});out+=r.data.text.trim()+'\n\n';if(r.data.pdf){pdfBytes=new Uint8Array(r.data.pdf);$('#ocpdf').hidden=false}}}
$('#octext').value=out.trim();pr.hide();m.textContent=cut?'Only the first 100 of '+cut+' pages were read. Split the PDF to read the rest.':out.trim()?'Done.':'No text found. Try a sharper, larger image or another language.'}
catch(e){pr.hide();m.textContent='Could not read this file. Check your connection and try again.'}
if(w){try{await w.terminate()}catch(e){}}$('#ocgo').disabled=false});
$('#occopy').addEventListener('click',function(){var t=$('#octext');t.select();if(navigator.clipboard)navigator.clipboard.writeText(t.value);$('#occopy').textContent='Copied';setTimeout(function(){$('#occopy').textContent='Copy text'},1500)});
$('#ocdl').addEventListener('click',function(){var v=$('#octext').value;if(v)save(new Blob([v],{type:'text/plain'}),'text.txt')});
$('#ocpdf').addEventListener('click',function(){if(pdfBytes)save(new Blob([pdfBytes],{type:'application/pdf'}),'searchable.pdf')})})();

/* Invoice */
(function(){if(!$('#inrows').id)return;var K='sanad_inv',ids=['intype','innum','indate','induedate','infrom','infromd','into','intod','incur','intax','indisc','innotes','inpay','incolor'],logo=null;
function calc(){var s=0;document.querySelectorAll('.ir').forEach(function(r){s+=(+r.querySelector('.iq').value||0)*(+r.querySelector('.ip').value||0)});var ds=s*(+$('#indisc').value||0)/100,tx=(s-ds)*(+$('#intax').value||0)/100;$('#insub').textContent=f2(s-ds);$('#intaxv').textContent=f2(tx);$('#intot').textContent=f2(s-ds+tx)}
function store(){try{var o={f:{},r:[]};ids.forEach(function(i){o.f[i]=$('#'+i).value});document.querySelectorAll('.ir').forEach(function(r){o.r.push([r.querySelector('.id').value,r.querySelector('.iq').value,r.querySelector('.ip').value])});localStorage.setItem(K,JSON.stringify(o))}catch(e){}}
function row(d,q,p){var r=document.createElement('div');r.className='ir';r.innerHTML='<input type="text" class="id" placeholder="Item" aria-label="Item"><input type="number" class="iq" value="1" min="0" aria-label="Quantity"><input type="number" class="ip" placeholder="Price" min="0" step="0.01" aria-label="Price"><button type="button" class="alt ix" aria-label="Remove">\u00d7</button>';
if(d!=null)r.querySelector('.id').value=d;if(q!=null)r.querySelector('.iq').value=q;if(p!=null)r.querySelector('.ip').value=p;r.querySelector('.ix').onclick=function(){r.remove();calc();store()};$('#inrows').appendChild(r)}
try{var o=JSON.parse(localStorage.getItem(K));if(o){ids.forEach(function(i){if(o.f[i]!=null)$('#'+i).value=o.f[i]});o.r.forEach(function(r){row(r[0],r[1],r[2])})}}catch(e){}
if(!document.querySelector('.ir'))row();if(!$('#indate').value)$('#indate').value=new Date().toISOString().slice(0,10);calc();
document.querySelector('.panel').addEventListener('input',function(){calc();store()});$('#inadd').addEventListener('click',function(){row();store()});
$('#inclr').addEventListener('click',function(){try{localStorage.removeItem(K)}catch(e){}location.reload()});
$('#inlogo').addEventListener('change',async function(e){logo=null;var f=e.target.files[0];if(!f)return;try{var b=await bmp(f);logo=canv(b,Math.min(1,500/b.width),true).toDataURL('image/png')}catch(x){}});
$('#ingo').addEventListener('click',async function(){var m=$('#inmsg'),pr=PG('inprog');pr.set(-1,'Creating PDF...');
try{var o=await newDoc(),A=accent($('#incolor').value),G=PDFLib.rgb(.4,.45,.43),W=PDFLib.rgb(1,1,1),ty=$('#intype').value,cu=$('#incur').value.trim(),lh=0;
if(logo){var im=await o.d.embedPng(await (await fetch(logo)).arrayBuffer()),k=Math.min(120/im.width,50/im.height);o.pg.drawImage(im,{x:547-im.width*k,y:794-im.height*k+10,width:im.width*k,height:im.height*k});lh=im.height*k}
o.t(ty.toUpperCase(),48,26,true,A);var y0=o.y-(lh?lh+4:0);o.y=y0;var me=[['No.',$('#innum').value],['Date',$('#indate').value],['Due',$('#induedate').value]].filter(function(x){return x[1]});
me.forEach(function(x){o.tr(x[0]+': '+x[1],547,10);o.y-=14});o.y=Math.min(y0-(lh?10:0)-30,y0-me.length*14-14);
var L=[$('#infrom').value].concat(o.wrap($('#infromd').value,10,240)),R=[$('#into').value].concat(o.wrap($('#intod').value,10,220));
o.t('FROM',48,9,true,G);o.t('BILL TO',320,9,true,G);o.y-=15;var ys=o.y;L.forEach(function(s,i){o.y=ys-i*13;o.t(s,48,10,i===0)});R.forEach(function(s,i){o.y=ys-i*13;o.t(s,320,10,i===0)});o.y=ys-Math.max(L.length,R.length)*13-18;
function hdr(){o.pg.drawRectangle({x:48,y:o.y-6,width:499,height:22,color:A});o.t('Description',56,10,true,W);o.tr('Qty',360,10,true,W);o.tr('Price',450,10,true,W);o.tr('Amount',539,10,true,W);o.y-=26}
hdr();var sub=0;document.querySelectorAll('.ir').forEach(function(r){var q=+r.querySelector('.iq').value||0,p=+r.querySelector('.ip').value||0,ls=o.wrap(r.querySelector('.id').value||'-',10,270);
if(o.y-ls.length*13<80){o.add();hdr()}sub+=q*p;var y=o.y;ls.forEach(function(l,i){o.y=y-i*13;o.t(l,56,10)});o.y=y;o.tr(String(q),360,10);o.tr(f2(p),450,10);o.tr(f2(q*p),539,10);o.y=y-ls.length*13-4;o.pg.drawLine({start:{x:48,y:o.y},end:{x:547,y:o.y},thickness:.5,color:PDFLib.rgb(.85,.88,.87)});o.y-=14});
var dp=+$('#indisc').value||0,ds=sub*dp/100,tp=+$('#intax').value||0,tx=(sub-ds)*tp/100,mny=function(v){return(cu+' '+f2(v)).trim()};o.need(110);o.y-=6;
o.tr('Subtotal',450,10);o.tr(mny(sub),539,10);o.y-=15;if(ds){o.tr('Discount ('+dp+'%)',450,10);o.tr('-'+mny(ds),539,10);o.y-=15}if(tx){o.tr('Tax ('+tp+'%)',450,10);o.tr(mny(tx),539,10);o.y-=15}
o.tr('Total',450,13,true,A);o.tr(mny(sub-ds+tx),539,13,true,A);o.y-=34;
[['PAYMENT DETAILS',$('#inpay').value],['NOTES',$('#innotes').value]].forEach(function(s){if(!s[1].trim())return;o.need(60);o.t(s[0],48,9,true,G);o.y-=14;o.wrap(s[1],10,499).forEach(function(l){o.need(14);o.t(l,48,10);o.y-=13});o.y-=8});
await o.flush();save(new Blob([await o.d.save()],{type:'application/pdf'}),ty.toLowerCase()+'.pdf');pr.hide();m.textContent='Done. Your PDF was downloaded.'}catch(e){pr.hide();m.textContent='Could not create the PDF. Please check the fields.'}})})();
/* CV */
(function(){if(!$('#cvgo').id)return;var K='sanad_cv',ids=['cvlay','cvc','cvn','cvt','cve','cvp','cvl','cvs','cvx','cvd','cvk','cvg'],ph=null;
try{var o=JSON.parse(localStorage.getItem(K));if(o)ids.forEach(function(i){if(o[i]!=null)$('#'+i).value=o[i]})}catch(e){}
document.querySelector('.panel').addEventListener('input',function(){try{var o={};ids.forEach(function(i){o[i]=$('#'+i).value});localStorage.setItem(K,JSON.stringify(o))}catch(e){}});
$('#cvclr').addEventListener('click',function(){try{localStorage.removeItem(K)}catch(e){}location.reload()});
$('#cvph').addEventListener('change',async function(e){ph=null;var f=e.target.files[0];if(!f)return;try{var b=await bmp(f),s=300,c=document.createElement('canvas');c.width=c.height=s;var x=c.getContext('2d');x.beginPath();x.arc(s/2,s/2,s/2,0,7);x.clip();var r=Math.max(s/b.width,s/b.height);x.drawImage(b,(s-b.width*r)/2,(s-b.height*r)/2,b.width*r,b.height*r);ph=c.toDataURL('image/png')}catch(x2){}});
$('#cvgo').addEventListener('click',async function(){var m=$('#cvmsg'),pr=PG('cvprog');pr.set(-1,'Creating CV...');
try{var o=await newDoc(),W=PDFLib.rgb(1,1,1),A=accent($('#cvc').value),side=$('#cvlay').value==='side',pim=ph?await o.d.embedPng(await (await fetch(ph)).arrayBuffer()):null,pg1=o.pg;
function sec(h,tx,hd){if(!tx.trim())return;o.need(70);o.t(h.toUpperCase(),o.x0,11,true,A);o.y-=6;o.pg.drawLine({start:{x:o.x0,y:o.y},end:{x:o.x0+o.wd,y:o.y},thickness:1,color:A});o.y-=17;
tx.split('\n').forEach(function(ln){ln=ln.trim();if(!ln){o.y-=6;return}var bl=ln.indexOf('- ')===0,s=bl?ln.slice(2):ln;o.wrap(s,10,o.wd-(bl?29:0),!bl&&hd).forEach(function(l,k){o.need(14);if(bl&&k===0)o.pg.drawCircle({x:o.x0+7,y:o.y+3.5,size:1.9,color:A});o.t(l,o.x0+(bl?18:0),10,!bl&&hd);o.y-=13})});o.y-=12}
var name=$('#cvn').value,ttl=$('#cvt').value,ct=[$('#cve').value,$('#cvp').value,$('#cvl').value].filter(Boolean);
if(!side){pg1.drawRectangle({x:0,y:722,width:595,height:120,color:A});if(pim)pg1.drawImage(pim,{x:465,y:736,width:84,height:84});o.y=788;o.t(name,48,28,true,W);o.y=764;o.t(ttl,48,13,false,W);o.y=740;o.t(ct.join('   |   '),48,10,false,W);o.y=690;
sec('Summary',$('#cvs').value,false);sec('Experience',$('#cvx').value,true);sec('Education',$('#cvd').value,true);sec('Skills',$('#cvk').value.replace(/,\s*/g,'\n'),false);sec('Languages',$('#cvg').value,false)}
else{var bar=function(p){p.drawRectangle({x:0,y:0,width:190,height:842,color:A})};bar(pg1);o.hook=bar;o.x0=215;o.wd=332;var sy=790;if(pim){pg1.drawImage(pim,{x:45,y:690,width:100,height:100});sy=670}
function sd(h,lines){if(!lines.length)return;o.y=sy;o.t(h.toUpperCase(),24,10,true,W,pg1);sy-=16;lines.forEach(function(s){o.wrap(s,9.5,142).forEach(function(l){o.y=sy;o.t(l,24,9.5,false,W,pg1);sy-=13})});sy-=14}
sd('Contact',ct);sd('Skills',$('#cvk').value.split(/[,\n]+/).map(function(s){return s.trim()}).filter(Boolean));sd('Languages',$('#cvg').value.split('\n').map(function(s){return s.trim()}).filter(Boolean));
o.y=790;o.wrap(name,24,332,true).forEach(function(l){o.t(l,215,24,true,A);o.y-=28});o.t(ttl,215,13,false);o.y-=30;sec('Summary',$('#cvs').value,false);sec('Experience',$('#cvx').value,true);sec('Education',$('#cvd').value,true)}
await o.flush();save(new Blob([await o.d.save()],{type:'application/pdf'}),'cv.pdf');pr.hide();m.textContent='Done. Your CV was downloaded.'}catch(e){pr.hide();m.textContent='Could not create the CV. Please check the fields.'}})})();

/* PDF viewer: edit, redact, sign */
function textLines(tc,vp){var t=vp.transform,its=[];tc.items.forEach(function(it){if(!it.str)return;var m=it.transform,
a=t[0]*m[0]+t[2]*m[1],b=t[1]*m[0]+t[3]*m[1],c=t[0]*m[2]+t[2]*m[3],d=t[1]*m[2]+t[3]*m[3],x=t[0]*m[4]+t[2]*m[5]+t[4],y=t[1]*m[4]+t[3]*m[5]+t[5],
lx=Math.hypot(a,b)||1,h=Math.hypot(c,d)||it.height||10,dx=a/lx,dy=b/lx;
its.push({str:it.str,fontName:it.fontName,rtl:it.dir==='rtl',x:x,y:y,dx:dx,dy:dy,ux:c/h,uy:d/h,h:h,w:it.width*vp.scale,ang:Math.round(Math.atan2(dy,dx)*180/Math.PI),al:x*dx+y*dy,off:-x*dy+y*dx})});
its.sort(function(p,q){return p.ang-q.ang||p.off-q.off});var rows=[];its.forEach(function(it){var r=rows[rows.length-1];if(r&&r[0].ang===it.ang&&Math.abs(it.off-r[0].off)<r[0].h*.4)r.push(it);else rows.push([it])});
var out=[];rows.forEach(function(r){r.sort(function(p,q){return p.al-q.al});var cur=null,end=0;r.forEach(function(it){var gap=cur?it.al-end:0;if(!cur||gap>it.h*2){cur={text:'',map:[],items:[]};out.push(cur)}else if(gap>it.h*.15&&!/\s$/.test(cur.text)&&!/^\s/.test(it.str)){cur.text+=' ';cur.map.push(null)}
var k=cur.items.push(it)-1;for(var i=0;i<it.str.length;i++){cur.text+=it.str[i];cur.map.push([k,i])}end=it.al+it.w})});return out}
function viewer(p,mode){var g=function(s){return $('#'+p+s)};if(!g('in').id)return;
var st={buf:null,pdf:null,n:0,i:1,it:{}},cv=g('cv'),ov=g('ov'),dr=true,dg=null,cw=1,ch=1,sc=1;
function its(){return st.it[st.i]||(st.it[st.i]=[])}
function tool(){return mode==='redact'?'r':mode==='sign'?'s':{text:'t',hl:'h',wo:'w',pen:'p'}[g('tool').value]}
function col(){return{black:'#10231D',red:'#D43F2D',blue:'#2F6FDE'}[g('col').value]||'#10231D'}
function ta(){var t=tool();ov.style.pointerEvents=dr?'auto':'none';ov.style.touchAction=dr&&'hwrp'.indexOf(t)>-1?'none':'pan-y'}
function sr(){var i=window.SIGIMG;return i?i.height/i.width:.3}
function paint(){var x=ov.getContext('2d'),r=ov.width/cw;x.clearRect(0,0,ov.width,ov.height);
its().concat(dg?[dg]:[]).forEach(function(a){
if(a.k==='t'){x.fillStyle=a.c;x.font=(a.s*sc*r)+'px Helvetica,Arial,sans-serif';x.textBaseline='top';x.fillText(a.v,a.x*cw*r,a.y*ch*r)}
else if(a.k==='p'){x.strokeStyle=a.c;x.lineWidth=2*sc*r;x.lineCap='round';x.lineJoin='round';x.beginPath();a.pts.forEach(function(q,i){var X=q[0]*cw*r,Y=q[1]*ch*r;if(i)x.lineTo(X,Y);else x.moveTo(X,Y)});x.stroke()}
else if(a.k==='s'){var w=a.w*cw*r,h=w*sr();x.drawImage(window.SIGIMG,a.x*cw*r-w/2,a.y*ch*r-h/2,w,h)}
else{x.fillStyle=a.k==='h'?'rgba(255,214,0,.4)':a.k==='w'?'#fff':'#000';x.fillRect(a.x*cw*r,a.y*ch*r,a.w*cw*r,a.h*ch*r);if(a.k==='w'){x.strokeStyle='#aaa';x.strokeRect(a.x*cw*r,a.y*ch*r,a.w*cw*r,a.h*ch*r)}}})}
async function show(){var pg=await st.pdf.getPage(st.i),b=pg.getViewport({scale:1}),w=Math.min(g('stage').clientWidth||320,720);sc=w/b.width;var vp=pg.getViewport({scale:sc*Math.min(devicePixelRatio||1,2)});
cv.width=ov.width=vp.width;cv.height=ov.height=vp.height;cw=w;ch=w*b.height/b.width;await pg.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;g('pg').textContent='Page '+st.i+' of '+st.n;paint();ta()}
function pt(e){var r=ov.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]}
ov.addEventListener('pointerdown',function(e){if(!dr)return;var t=tool();if(t==='t'||t==='s')return;ov.setPointerCapture(e.pointerId);var q=pt(e);dg=t==='p'?{k:'p',pts:[q],c:col()}:{k:t,x:q[0],y:q[1],w:0,h:0,sx:q[0],sy:q[1]};e.preventDefault()});
ov.addEventListener('pointermove',function(e){if(!dg)return;var q=pt(e);if(dg.k==='p')dg.pts.push(q);else{dg.x=Math.min(dg.sx,q[0]);dg.y=Math.min(dg.sy,q[1]);dg.w=Math.abs(q[0]-dg.sx);dg.h=Math.abs(q[1]-dg.sy)}paint()});
ov.addEventListener('pointerup',function(){if(!dg)return;if(dg.k==='p'?dg.pts.length>1:(dg.w>.004&&dg.h>.004))its().push(dg);dg=null;paint()});
ov.addEventListener('click',function(e){if(!dr)return;var t=tool(),q=pt(e);
if(t==='t'){var v=g('text').value;if(!v.trim()){g('msg').textContent='Type the text first, then tap the page.';return}its().push({k:'t',v:v,s:+g('sz').value||14,x:q[0],y:q[1],c:col()});paint()}
if(t==='s'){if(!window.SIGIMG){g('msg').textContent='Create your signature first (step 1).';return}its().push({k:'s',x:q[0],y:q[1],w:(+g('sz').value||25)/100});paint()}});
if(g('tool').id)g('tool').addEventListener('change',ta);
if(g('sz').id&&mode==='sign')g('sz').addEventListener('input',function(e){$('#sgv').textContent=e.target.value});
g('prev').addEventListener('click',function(){if(st.i>1){st.i--;show()}});g('next').addEventListener('click',function(){if(st.i<st.n){st.i++;show()}});
g('undo').addEventListener('click',function(){its().pop();paint()});
g('mode').addEventListener('click',function(){dr=!dr;g('mode').textContent='Mode: '+(dr?'Draw':'Scroll');ta()});
g('in').addEventListener('change',async function(e){var f=e.target.files[0],m=g('msg'),pr=g('prog').id?PG(p+'prog'):null;if(!f)return;m.textContent='Loading...';
try{var P=await pdfjs(),nb=await f.arrayBuffer(),nd=await P.getDocument({data:nb.slice(0)}).promise;if(nd.numPages>100){g('box').hidden=true;st.pdf=null;m.textContent='This PDF has '+nd.numPages+' pages. The limit is 100.';return}st.buf=nb;st.pdf=nd;st.n=nd.numPages;st.i=1;st.it={};g('box').hidden=false;await show();
m.textContent=mode==='redact'?'Drag over the parts you want to hide.':mode==='sign'?'Tap the page to place your signature.':'Pick a tool, then draw or tap on the page.'}
catch(x){m.textContent='Could not read this PDF. It may be damaged or password-protected.'}});
if(mode==='redact')g('fbtn').addEventListener('click',async function(){var m=g('msg'),v=g('pre').value,re;
if(v==='email')re=/[\w.+-]+@[\w-]+\.[\w.-]+/g;else if(v==='phone')re=/\+?\d[\d\s().-]{7,}\d/g;else{var w=g('find').value.split(',').map(function(s){return s.trim()}).filter(Boolean);if(!w.length){m.textContent='Type at least one word.';return}re=new RegExp(w.map(function(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}).join('|'),'gi')}
if(!st.pdf){m.textContent='Open a PDF first.';return}var cnt=0,mc=document.createElement('canvas').getContext('2d');m.textContent='Searching...';
try{for(var i=1;i<=st.n;i++){var pg=await st.pdf.getPage(i),vp=pg.getViewport({scale:1}),tc=await pg.getTextContent();
textLines(tc,vp).forEach(function(ln){re.lastIndex=0;var mm;while((mm=re.exec(ln.text))){if(!mm[0]){re.lastIndex++;continue}
var parts={};for(var p=mm.index;p<mm.index+mm[0].length;p++){var r=ln.map[p];if(!r)continue;var q=parts[r[0]]||(parts[r[0]]=[r[1],r[1]+1]);q[1]=r[1]+1}
Object.keys(parts).forEach(function(k){var it=ln.items[k],a=parts[k];mc.font='100px '+((tc.styles[it.fontName]||{}).fontFamily||'sans-serif');
var all=mc.measureText(it.str).width||1,f0=mc.measureText(it.str.slice(0,a[0])).width/all,f1=mc.measureText(it.str.slice(0,a[1])).width/all;if(it.rtl){var t=f0;f0=1-f1;f1=1-t}
/* a generous margin: covering a little too much is safer than leaving a letter visible */
var pad=it.h*.45,xs=[],ys=[];[f0*it.w-pad,f1*it.w+pad].forEach(function(al){[-.35,1.05].forEach(function(up){xs.push(it.x+it.dx*al+it.ux*up*it.h);ys.push(it.y+it.dy*al+it.uy*up*it.h)})});
var x0=Math.min.apply(null,xs),y0=Math.min.apply(null,ys);(st.it[i]||(st.it[i]=[])).push({k:'r',x:x0/vp.width,y:y0/vp.height,w:(Math.max.apply(null,xs)-x0)/vp.width,h:(Math.max.apply(null,ys)-y0)/vp.height})});cnt++}})}
paint();m.textContent=cnt?'Marked '+cnt+' matches. Review every page, then save.':'No matches found. Scanned pages have no searchable text.'}catch(x){m.textContent='Could not search this PDF.'}});
g('go').addEventListener('click',async function(){var m=g('msg'),pr=PG(p+'prog');pr.set(-1,'Saving...');
try{if(mode==='redact'){var o=await PDFLib.PDFDocument.create();for(var i=1;i<=st.n;i++){pr.set(Math.round((i-1)/st.n*100),'Page '+i+' of '+st.n);var pg=await st.pdf.getPage(i),b=pg.getViewport({scale:1}),vp=pg.getViewport({scale:Math.min(2,1800/b.width)}),c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;var x=c.getContext('2d');
await pg.render({canvasContext:x,viewport:vp}).promise;x.fillStyle='#000';(st.it[i]||[]).forEach(function(a){x.fillRect(a.x*c.width,a.y*c.height,a.w*c.width,a.h*c.height)});
var im=await o.embedJpg(await (await jpg(c)).arrayBuffer());o.addPage([b.width,b.height]).drawImage(im,{x:0,y:0,width:b.width,height:b.height})}
save(new Blob([await o.save()],{type:'application/pdf'}),'redacted.pdf')}
else{var d=await PDFLib.PDFDocument.load(st.buf),pgs=d.getPages(),F=mode==='edit'?await pdfFonts(d):null,T=function(s){return F.u||CPLX.test(s)?s:lat(s)},im2=null;
if(mode==='sign'&&window.SIGURL)im2=await d.embedPng(await (await fetch(window.SIGURL)).arrayBuffer());
/* positions are stored as seen on screen; convert them, so rotated pages work too */
var views=[];for(var n=1;n<=st.n;n++)views.push((await st.pdf.getPage(n)).getViewport({scale:1}));
var at=function(v,x,y){var p=v.convertToPdfPoint(x,y);return{x:p[0],y:p[1]}};
var write=async function(q,v,t,x,y,z,font,bold,css,color,op,ang){var turn=PDFLib.degrees(v.rotation+(ang||0)),o=at(v,x,y);
if(!CPLX.test(t)){q.drawText(t,{x:o.x,y:o.y,size:z,font:font,color:color,opacity:op,rotate:turn});return}
var mi=textImg(t,z,bold,css),r=(v.rotation+(ang||0))*Math.PI/180;q.drawImage(await d.embedPng(mi.url),{x:o.x+mi.drop*Math.sin(r)-mi.pad*Math.cos(r),y:o.y-mi.drop*Math.cos(r)-mi.pad*Math.sin(r),width:mi.w,height:mi.h,rotate:turn,opacity:op})};
for(var k in st.it){var q=pgs[k-1],v=views[k-1],W=v.width,H=v.height,turn=PDFLib.degrees(v.rotation);
for(var z=0;z<st.it[k].length;z++){var a=st.it[k][z];
if(a.k==='t')await write(q,v,T(a.v),a.x*W,a.y*H+a.s*.85,a.s,F.r,false,a.c,rgbOf(a.c),1);
else if(a.k==='p'){for(var j=1;j<a.pts.length;j++)q.drawLine({start:at(v,a.pts[j-1][0]*W,a.pts[j-1][1]*H),end:at(v,a.pts[j][0]*W,a.pts[j][1]*H),thickness:2,color:rgbOf(a.c),lineCap:PDFLib.LineCapStyle.Round})}
else if(a.k==='s'){var w=a.w*W,h=w*sr(),o=at(v,a.x*W-w/2,a.y*H+h/2);q.drawImage(im2,{x:o.x,y:o.y,width:w,height:h,rotate:turn})}
else{var p1=at(v,a.x*W,a.y*H),p2=at(v,(a.x+a.w)*W,(a.y+a.h)*H);q.drawRectangle({x:Math.min(p1.x,p2.x),y:Math.min(p1.y,p2.y),width:Math.abs(p2.x-p1.x),height:Math.abs(p2.y-p1.y),color:a.k==='h'?PDFLib.rgb(1,.84,0):PDFLib.rgb(1,1,1),opacity:a.k==='h'?.4:1})}}}
if(mode==='edit'&&g('wm').checked){var wt=T(g('wmt').value.trim());if(wt)for(var i=0;i<pgs.length;i++){var v=views[i],W=v.width,H=v.height,unit=CPLX.test(wt)?textWidth(wt,100,true):F.b.widthOfTextAtSize(wt,100),sz=Math.min(110,90*Math.min(W,H)/unit),tw=unit*sz/100,c45=.7071;
await write(pgs[i],v,wt,W/2-(tw/2)*c45+sz*.3*c45,H/2+(tw/2)*c45+sz*.3*c45,sz,F.b,true,'rgb(115,115,115)',PDFLib.rgb(.45,.45,.45),.22,45)}}
if(mode==='edit'&&g('pn').checked){pgs.forEach(function(q,i){var v=views[i],t=(i+1)+' / '+pgs.length,w=F.r.widthOfTextAtSize(t,10),o=at(v,(v.width-w)/2,v.height-20);q.drawText(t,{x:o.x,y:o.y,size:10,font:F.r,color:PDFLib.rgb(.3,.3,.3),rotate:PDFLib.degrees(v.rotation)})})}
save(new Blob([await d.save()],{type:'application/pdf'}),mode==='sign'?'signed.pdf':'edited.pdf')}
pr.hide();m.textContent='Done. Your PDF was downloaded.'}catch(x){pr.hide();m.textContent=locked(x)?'This PDF is password-protected or encrypted.':'Could not save the PDF.'}})}
viewer('ed','edit');viewer('rd','redact');viewer('sg','sign');
/* Signature maker */
(function(){if(!$('#sgsrc').id)return;var pad=$('#sgpad'),x=pad.getContext('2d'),dn=false,has=false;x.lineWidth=3.6;x.lineCap='round';x.lineJoin='round';
function pt(e){var r=pad.getBoundingClientRect();return[(e.clientX-r.left)*pad.width/r.width,(e.clientY-r.top)*pad.height/r.height]}
pad.addEventListener('pointerdown',function(e){dn=has=true;pad.setPointerCapture(e.pointerId);x.strokeStyle=$('#sgink').value;var q=pt(e);x.beginPath();x.moveTo(q[0],q[1]);x.lineTo(q[0]+.1,q[1]+.1);x.stroke();e.preventDefault()});
pad.addEventListener('pointermove',function(e){if(!dn)return;var q=pt(e);x.lineTo(q[0],q[1]);x.stroke()});['pointerup','pointercancel'].forEach(function(n){pad.addEventListener(n,function(){dn=false})});
$('#sgclr').addEventListener('click',function(){x.clearRect(0,0,pad.width,pad.height);has=false});
function sw(){var v=$('#sgsrc').value;['draw','type','up'].forEach(function(k){$('#sgg-'+k).hidden=k!==v})}$('#sgsrc').addEventListener('change',sw);sw();
function trim(c){var d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,x0=c.width,y0=c.height,x1=0,y1=0;for(var y=0;y<c.height;y++)for(var q=0;q<c.width;q++)if(d[(y*c.width+q)*4+3]>12){if(q<x0)x0=q;if(q>x1)x1=q;if(y<y0)y0=y;if(y>y1)y1=y}
if(x1<x0)return c;var p=8,o=document.createElement('canvas');o.width=x1-x0+1+2*p;o.height=y1-y0+1+2*p;o.getContext('2d').drawImage(c,x0,y0,x1-x0+1,y1-y0+1,p,p,x1-x0+1,y1-y0+1);return o}
$('#sguse').addEventListener('click',async function(){var m=$('#sgmsg'),v=$('#sgsrc').value,c=document.createElement('canvas'),cx;
try{if(v==='draw'){if(!has){m.textContent='Draw your signature first.';return}c.width=pad.width;c.height=pad.height;c.getContext('2d').drawImage(pad,0,0)}
else if(v==='type'){var t=$('#sgtxt').value.trim(),f=$('#sgfont').value;if(!t){m.textContent='Type your name first.';return}
if(!document.getElementById('sgfonts')){var l=document.createElement('link');l.id='sgfonts';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Dancing+Script:wght@600&family=Caveat:wght@600&family=Great+Vibes&display=swap';document.head.appendChild(l)}
await document.fonts.load('90px "'+f+'"');cx=c.getContext('2d');cx.font='90px "'+f+'"';c.width=Math.ceil(cx.measureText(t).width)+40;c.height=160;cx=c.getContext('2d');cx.font='90px "'+f+'"';cx.fillStyle=$('#sgink').value;cx.textBaseline='middle';cx.fillText(t,20,85)}
else{var fl=$('#sgfile').files[0];if(!fl){m.textContent='Choose an image first.';return}var b=await bmp(fl),s=Math.min(1,700/b.width);c.width=Math.round(b.width*s);c.height=Math.round(b.height*s);cx=c.getContext('2d');cx.drawImage(b,0,0,c.width,c.height);var id=cx.getImageData(0,0,c.width,c.height),d=id.data;
for(var i=0;i<d.length;i+=4){var L=.299*d[i]+.587*d[i+1]+.114*d[i+2];if(L>225)d[i+3]=0;else if(L>170)d[i+3]=Math.round((225-L)/55*255)}cx.putImageData(id,0,0)}
c=trim(c);window.SIGURL=c.toDataURL('image/png');var im=new Image();im.src=window.SIGURL;await im.decode();window.SIGIMG=im;$('#sgprev').innerHTML='<img src="'+window.SIGURL+'" alt="Your signature" style="max-width:240px;background:#fff;border:1px solid #E2E8E5;border-radius:10px;padding:8px">';m.textContent='Signature ready. Open your PDF and tap the page to place it.'}
catch(e){m.textContent='Could not create the signature.'}})})();
/* Scan */
(function(){if(!$('#scin').id)return;var Q=[],qi=0,cur=null,cr=[],pages=[],dg=-1,cvs=$('#sccv'),S=1;
function dist(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1])}
function draw(){var x=cvs.getContext('2d');x.drawImage(cur,0,0,cvs.width,cvs.height);x.fillStyle='rgba(18,128,92,.14)';x.strokeStyle='#12805C';x.lineWidth=3;x.beginPath();cr.forEach(function(p,i){if(i)x.lineTo(p[0],p[1]);else x.moveTo(p[0],p[1])});x.closePath();x.fill();x.stroke();
cr.forEach(function(p){x.beginPath();x.arc(p[0],p[1],15,0,7);x.fillStyle='#fff';x.fill();x.stroke()})}
function auto(){var s=240/Math.max(cur.width,cur.height),c=document.createElement('canvas');c.width=Math.max(8,Math.round(cur.width*s));c.height=Math.max(8,Math.round(cur.height*s));var x=c.getContext('2d');x.drawImage(cur,0,0,c.width,c.height);var fx=cvs.width/c.width,fy=cvs.height/c.height;return scanCorners(x.getImageData(0,0,c.width,c.height).data,c.width,c.height).map(function(p){return[p[0]*fx,p[1]*fy]})}
async function load(){if(qi>=Q.length){$('#scbox').hidden=true;$('#scmsg').textContent=pages.length?'All photos processed. Create your PDF.':'';return}
try{await lib('/scan-worker.js?v=6');cur=await bmp(Q[qi])}catch(e){$('#scmsg').textContent='One photo could not be read and was skipped.';qi++;return load()}S=Math.min(1,900/Math.max(cur.width,cur.height));cvs.width=Math.round(cur.width*S);cvs.height=Math.round(cur.height*S);cr=auto();draw();$('#scbox').hidden=false;$('#scinfo').textContent='Photo '+(qi+1)+' of '+Q.length+'. Drag the corners onto the paper edges.'}
$('#scin').addEventListener('change',function(e){Q=Q.concat(Array.from(e.target.files));e.target.value='';if(Q.length&&qi>=Q.length-e.target.files.length||!cur||$('#scbox').hidden)load()});
function pp(e){var r=cvs.getBoundingClientRect();return[(e.clientX-r.left)*cvs.width/r.width,(e.clientY-r.top)*cvs.height/r.height]}
cvs.addEventListener('pointerdown',function(e){var q=pp(e),b=-1,d=60;cr.forEach(function(p,i){var t=dist(p,q);if(t<d){d=t;b=i}});if(b>-1){dg=b;cvs.setPointerCapture(e.pointerId);e.preventDefault()}});
cvs.addEventListener('pointermove',function(e){if(dg<0)return;var q=pp(e);cr[dg]=[Math.max(0,Math.min(cvs.width,q[0])),Math.max(0,Math.min(cvs.height,q[1]))];draw()});
['pointerup','pointercancel'].forEach(function(n){cvs.addEventListener(n,function(){dg=-1})});
$('#scauto').addEventListener('click',function(){cr=auto();draw()});
var wk=null;
function process(mode,br){var T=cr.map(function(p){return[p[0]/S,p[1]/S]}),w=Math.max(dist(T[0],T[1]),dist(T[3],T[2])),h=Math.max(dist(T[0],T[3]),dist(T[1],T[2])),k=Math.min(1,2000/Math.max(w,h)),W=Math.max(2,Math.round(w*k)),H=Math.max(2,Math.round(h*k)),
d=Math.min(1,3200/Math.max(cur.width,cur.height)),sc=canv(cur,d),id=sc.getContext('2d').getImageData(0,0,sc.width,sc.height),job={s:id.data.buffer,SW:sc.width,SH:sc.height,T:T.map(function(p){return[p[0]*d,p[1]*d]}),W:W,H:H,mode:mode,br:br};free(sc);
function done(px){var out=document.createElement('canvas');out.width=W;out.height=H;out.getContext('2d').putImageData(new ImageData(px,W,H),0,0);return out}
function here(s){return done(scanProcess(s,job.SW,job.SH,job.T,W,H,mode,br))}
return new Promise(function(ok,no){var copy=new Uint8ClampedArray(job.s.slice(0));try{wk=wk||new Worker('/scan-worker.js?v=6')}catch(e){return ok(here(copy))}
wk.onmessage=function(e){if(e.data.err)no(new Error(e.data.err));else ok(done(new Uint8ClampedArray(e.data.o)))};wk.onerror=function(){wk=null;ok(here(copy))};wk.postMessage(job,[job.s])})}
function list(){var a=pages.map(function(p,i){return{name:'Page '+(i+1)+' ('+p.width+' x '+p.height+')'}});listUI(a,'#sclist',null);var ul=$('#sclist');Array.from(ul.children).forEach(function(li,i){li.onclick=function(e){var t=e.target.dataset&&e.target.dataset.a;if(!t)return;if(t==='u'&&i>0)pages.splice(i-1,0,pages.splice(i,1)[0]);if(t==='d'&&i<pages.length-1)pages.splice(i+1,0,pages.splice(i,1)[0]);if(t==='x')pages.splice(i,1);list()}});$('#scgo').disabled=!pages.length}
$('#scadd').addEventListener('click',async function(){var b=$('#scadd'),m=$('#scmsg');if(!cur||b.disabled)return;b.disabled=true;$('#scskip').disabled=true;m.textContent='Processing...';try{pages.push(await process($('#scmode').value,+$('#scbr').value));qi++;list();m.textContent='';await load()}catch(e){m.textContent='Could not process this photo.'}b.disabled=false;$('#scskip').disabled=false});
$('#scskip').addEventListener('click',function(){qi++;load()});
$('#scgo').addEventListener('click',async function(){var m=$('#scmsg'),pr=PG('scprog');$('#scgo').disabled=true;
try{var o=await PDFLib.PDFDocument.create(),a4=$('#scsz').value==='a4';for(var i=0;i<pages.length;i++){pr.set(Math.round(i/pages.length*100),'Page '+(i+1)+' of '+pages.length);var c=pages[i],im=await o.embedJpg(await (await jpg(c,.9)).arrayBuffer());
if(a4){var s=Math.min(595/c.width,842/c.height),w=c.width*s,h=c.height*s;o.addPage([595,842]).drawImage(im,{x:(595-w)/2,y:(842-h)/2,width:w,height:h})}else{var hh=Math.round(595*c.height/c.width);o.addPage([595,hh]).drawImage(im,{x:0,y:0,width:595,height:hh})}}
save(new Blob([await o.save()],{type:'application/pdf'}),'scan.pdf');pr.hide();m.textContent='Done. Your scan was downloaded.'}catch(e){pr.hide();m.textContent='Could not create the PDF.'}$('#scgo').disabled=!pages.length})})();

if(document.fonts&&document.fonts.ready&&$('#pager').id)document.fonts.ready.then(function(){dispatchEvent(new Event('resize'))});

/* i18n */
(function(){var L='en',LD=null,LR=[],root=document.documentElement;try{L=localStorage.getItem('lang')||'en'}catch(e){}
function done(){root.classList.remove('tw')}
function tl(s){if(!LD)return s;var t=s.trim();if(!t)return s;var v=LD[t];if(v!==undefined)return s.replace(t,v);for(var i=0;i<LR.length;i++){var m=t.match(LR[i][0]);if(m)return s.replace(t,LR[i][1].replace(/\{(\d)\}/g,function(_,n){return m[+n+1]||''}))}return s}
var AT=['placeholder','aria-label','title','alt'];
function walk(n){if(n.nodeType===3){var p=n.parentNode;if(p&&/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName))return;var t=tl(n.nodeValue);if(t!==n.nodeValue)n.nodeValue=t}
else if(n.nodeType===1){var nm=n.nodeName.toLowerCase();if(nm==='script'||nm==='style'||nm==='svg')return;AT.forEach(function(a){if(n.hasAttribute&&n.hasAttribute(a)){var v=n.getAttribute(a),t=tl(v);if(t!==v)n.setAttribute(a,t)}});n.childNodes.forEach(walk)}}
var names={en:'English',az:'Az\u0259rbaycanca',tr:'T\u00fcrk\u00e7e',ar:'\u0627\u0644\u0639\u0631\u0628\u064a\u0629',ru:'\u0420\u0443\u0441\u0441\u043a\u0438\u0439'};
var ls=$('#langs'),lb=$('#lang');
if(ls.id){lb.insertAdjacentHTML('beforeend','<b class="lc">'+L.toUpperCase()+'</b>');ls.classList.add('langs');ls.innerHTML=Object.keys(names).map(function(k){return'<button type="button" data-l="'+k+'"'+(k===L?' class="on"':'')+'>'+names[k]+'</button>'}).join('');
ls.addEventListener('click',function(e){var k=e.target.dataset&&e.target.dataset.l;if(!k)return;if(k===L){ls.hidden=true;return}try{localStorage.setItem('lang',k)}catch(x){}location.reload()});
lb.addEventListener('click',function(){var o=ls.hidden;ls.hidden=!o;$('#menu').setAttribute('aria-expanded','false');lb.setAttribute('aria-expanded',String(o));var sh=$('#sheet');if(sh.id)sh.hidden=true});
var shut=function(){ls.hidden=true;lb.setAttribute('aria-expanded','false')};document.addEventListener('click',function(e){if(!ls.hidden&&!ls.contains(e.target)&&!lb.contains(e.target))shut()});document.addEventListener('keydown',function(e){if(e.key==='Escape')shut()});
var mb=$('#menu');if(mb.id)mb.addEventListener('click',function(){ls.hidden=true})}
if(L==='en'){done();return}
root.lang=L;if(L==='ar')root.dir='rtl';
var s=document.createElement('script');s.src='/lang-'+L+'.js?v=2';
s.onload=function(){LD=window.L10N||{};Object.keys(LD).forEach(function(k){if(k.indexOf('{')>-1)LR.push([new RegExp('^'+k.replace(/[.*+?^$()|[\]\\]/g,'\\$&').replace(/\{(\d)\}/g,'(.+?)')+'$'),LD[k]])});
walk(document.body);new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==='childList')m.addedNodes.forEach(walk);else walk(m.target)})}).observe(document.body,{childList:true,subtree:true,characterData:true});done()};
s.onerror=done;document.head.appendChild(s);setTimeout(done,1500)})();
