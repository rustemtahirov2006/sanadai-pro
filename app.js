
var $=function(s){return document.querySelector(s)||document.createElement('div')};

function save(blob,name){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove()}
function kb(n){return n>1048576?(n/1048576).toFixed(2)+' MB':Math.max(1,Math.round(n/1024))+' KB'}
document.querySelectorAll('.drop').forEach(function(d){
['dragover','drop'].forEach(function(e){d.addEventListener(e,function(ev){ev.preventDefault();if(e==='drop'){var i=d.querySelector('input');i.files=ev.dataTransfer.files;i.dispatchEvent(new Event('change'))}})})});

/* PDF merge */
var pdfs=[];
function drawPdf(){var ul=$('#pdflist');ul.innerHTML='';
pdfs.forEach(function(f,i){var li=document.createElement('li');
li.innerHTML='<span>'+f.name.replace(/</g,'&lt;')+' <span class="sz">'+kb(f.size)+'</span></span><span><button class="alt" data-u="'+i+'" aria-label="Move up">Up</button> <button class="alt" data-x="'+i+'" aria-label="Remove">Remove</button></span>';ul.appendChild(li)});
$('#pdfgo').disabled=pdfs.length<2}
$('#pdfin').addEventListener('change',function(e){pdfs=pdfs.concat(Array.from(e.target.files));e.target.value='';drawPdf()});
$('#pdflist').addEventListener('click',function(e){var u=e.target.dataset.u,x=e.target.dataset.x;
if(u!==undefined&&u>0){var t=pdfs[u];pdfs[u]=pdfs[u-1];pdfs[u-1]=t}
if(x!==undefined)pdfs.splice(x,1);drawPdf()});
$('#pdfgo').addEventListener('click',async function(){var m=$('#pdfmsg');m.textContent='Merging...';
try{var out=await PDFLib.PDFDocument.create();
for(var f of pdfs){var d=await PDFLib.PDFDocument.load(await f.arrayBuffer());
(await out.copyPages(d,d.getPageIndices())).forEach(function(p){out.addPage(p)})}
save(new Blob([await out.save()],{type:'application/pdf'}),'merged.pdf');m.textContent='Done. Your merged file was downloaded.'}
catch(err){m.textContent='Could not merge. One of the files may be damaged or password-protected.'}});

/* Images */
var imgs=[];
$('#imgin').addEventListener('change',function(e){imgs=Array.from(e.target.files);$('#imggo').disabled=!imgs.length;
$('#imglist').innerHTML=imgs.map(function(f){return '<li><span>'+f.name.replace(/</g,'&lt;')+'</span><span class="sz">'+kb(f.size)+'</span></li>'}).join('')});
$('#imgq').addEventListener('input',function(e){$('#qv').textContent=e.target.value});
$('#imggo').addEventListener('click',async function(){var ul=$('#imglist');ul.innerHTML='';
var type=$('#imgfmt').value,q=$('#imgq').value/100,mw=parseInt($('#imgw').value)||0,ext={'image/jpeg':'jpg','image/webp':'webp','image/png':'png'}[type];
for(var f of imgs){var li=document.createElement('li');
try{var b=await createImageBitmap(f),s=mw&&b.width>mw?mw/b.width:1,c=document.createElement('canvas');
c.width=Math.round(b.width*s);c.height=Math.round(b.height*s);var x=c.getContext('2d');
if(type==='image/jpeg'){x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height)}
x.drawImage(b,0,0,c.width,c.height);
var blob=await new Promise(function(r){c.toBlob(r,type,q)});
var name=f.name.replace(/\.[^.]+$/,'')+'-sanad.'+ext;
li.innerHTML='<span>'+name.replace(/</g,'&lt;')+'<br><span class="sz">'+kb(f.size)+' to '+kb(blob.size)+'</span></span>';
var a=document.createElement('a');a.className='btn';a.textContent='Download';a.href=URL.createObjectURL(blob);a.download=name;li.appendChild(a)}
catch(err){li.textContent=f.name+': could not read this image.'}
ul.appendChild(li)}});

/* QR */
$('#qrgo').addEventListener('click',function(){var t=$('#qrtext').value.trim(),o=$('#qrout');o.innerHTML='';
if(!t){o.textContent='Enter a link or some text first.';return}
new QRCode(o,{text:t,width:256,height:256,correctLevel:QRCode.CorrectLevel.M});
setTimeout(function(){var c=o.querySelector('canvas');if(c){var d=$('#qrdl');d.href=c.toDataURL('image/png');d.hidden=false}},60)});

/* Words */
$('#wtext').addEventListener('input',function(e){var t=e.target.value,w=(t.trim().match(/\S+/g)||[]).length;
$('#w1').textContent=w;$('#w2').textContent=t.length;$('#w3').textContent=t.replace(/\s/g,'').length;
$('#w4').textContent=(t.match(/[^.!?]+[.!?]+/g)||[]).length||(w?1:0);
var m=w/200;$('#w5').textContent=w?(m<1?'<1 min':Math.ceil(m)+' min'):'0 min'});

/* Case */
document.querySelectorAll('[data-c]').forEach(function(b){b.addEventListener('click',function(){var t=$('#ctext'),v=t.value,k=b.dataset.c;
t.value=k==='up'?v.toUpperCase():k==='low'?v.toLowerCase():k==='title'?v.toLowerCase().replace(/(^|\s)(\S)/g,function(m,a,c){return a+c.toUpperCase()}):v.toLowerCase().replace(/(^\s*|[.!?]\s+)(\S)/g,function(m,a,c){return a+c.toUpperCase()})})});
$('#ccopy').addEventListener('click',function(){var t=$('#ctext');t.select();
(navigator.clipboard?navigator.clipboard.writeText(t.value):Promise.resolve(document.execCommand('copy'))).then(function(){$('#ccopy').textContent='Copied';setTimeout(function(){$('#ccopy').textContent='Copy text'},1500)})});

function lib(u){return new Promise(function(r,j){var e=document.createElement('script');e.src=u;e.onload=r;e.onerror=j;document.head.appendChild(e)})}
function pick(id,btn,names){$(id).addEventListener('change',function(e){var n=e.target.files.length;$(btn).disabled=!n;
if($(id+'n'))$(id+'n').textContent=n?Array.from(e.target.files).map(function(f){return f.name}).join(', '):'or drop here'})}
['#spin','#p2in','#i2in','#ocin'].forEach(function(i,k){pick(i,['#spgo','#p2go','#i2go','#ocgo'][k])});
function canv(b,s){var c=document.createElement('canvas');c.width=Math.round(b.width*s);c.height=Math.round(b.height*s);var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(b,0,0,c.width,c.height);return c}
function jpg(c){return new Promise(function(r){c.toBlob(r,'image/jpeg',.92)})}

/* Split PDF */
$('#spgo').addEventListener('click',async function(){var m=$('#spmsg');
try{var d=await PDFLib.PDFDocument.load(await $('#spin').files[0].arrayBuffer()),n=d.getPageCount(),idx=[];
$('#sprange').value.split(',').forEach(function(p){var q=p.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);if(!q)return;for(var i=+q[1];i<=+(q[2]||q[1]);i++)if(i>=1&&i<=n)idx.push(i-1)});
if(!idx.length){m.textContent='Enter pages like 1-3, 5. This file has '+n+' pages.';return}
var o=await PDFLib.PDFDocument.create();(await o.copyPages(d,idx)).forEach(function(p){o.addPage(p)});
save(new Blob([await o.save()],{type:'application/pdf'}),'split.pdf');m.textContent='Done. Kept '+idx.length+' of '+n+' pages.'}
catch(e){m.textContent='Could not read this PDF. It may be damaged or password-protected.'}});

/* PDF to images */
$('#p2go').addEventListener('click',async function(){var m=$('#p2msg'),ul=$('#p2list');ul.innerHTML='';m.textContent='Loading...';
try{await lib('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');
pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
var pdf=await pdfjsLib.getDocument({data:await $('#p2in').files[0].arrayBuffer()}).promise,n=Math.min(pdf.numPages,30);
for(var i=1;i<=n;i++){m.textContent='Page '+i+' of '+n+'...';var pg=await pdf.getPage(i),vp=pg.getViewport({scale:2}),c=document.createElement('canvas');
c.width=vp.width;c.height=vp.height;await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;
var b=await new Promise(function(r){c.toBlob(r,'image/png')}),li=document.createElement('li'),a=document.createElement('a');
li.innerHTML='<span>Page '+i+' <span class="sz">'+kb(b.size)+'</span></span>';a.className='btn';a.textContent='Download';a.href=URL.createObjectURL(b);a.download='page-'+i+'.png';li.appendChild(a);ul.appendChild(li)}
m.textContent='Done.'}catch(e){m.textContent='Could not convert this PDF. It may be damaged, password-protected, or you are offline.'}});

/* Images to PDF */
$('#i2in').addEventListener('change',function(e){$('#i2list').innerHTML=Array.from(e.target.files).map(function(f){return '<li><span>'+f.name.replace(/</g,'&lt;')+'</span><span class="sz">'+kb(f.size)+'</span></li>'}).join('')});
$('#i2go').addEventListener('click',async function(){var m=$('#i2msg');m.textContent='Creating...';
try{var o=await PDFLib.PDFDocument.create();
for(var f of $('#i2in').files){var b=await createImageBitmap(f),c=canv(b,Math.min(1,1600/Math.max(b.width,b.height))),im=await o.embedJpg(await (await jpg(c)).arrayBuffer());
o.addPage([c.width,c.height]).drawImage(im,{x:0,y:0,width:c.width,height:c.height})}
save(new Blob([await o.save()],{type:'application/pdf'}),'images.pdf');m.textContent='Done. Your PDF was downloaded.'}
catch(e){m.textContent='Could not create the PDF. Make sure every file is a normal image (JPG, PNG, WebP).'}});

/* OCR */
$('#ocgo').addEventListener('click',async function(){var m=$('#ocmsg');m.textContent='Loading reader...';
try{await lib('https://cdnjs.cloudflare.com/ajax/libs/tesseract.js/5.0.5/tesseract.min.js');
var r=await Tesseract.recognize($('#ocin').files[0],$('#oclang').value,{logger:function(x){if(x.status==='recognizing text')m.textContent='Reading text... '+Math.round(x.progress*100)+'%'}});
$('#octext').value=r.data.text.trim();m.textContent=r.data.text.trim()?'Done.':'No text found. Try a sharper, larger image.'}
catch(e){m.textContent='Could not read the image. Check your connection and try again.'}});
$('#occopy').addEventListener('click',function(){var t=$('#octext');t.select();if(navigator.clipboard)navigator.clipboard.writeText(t.value);$('#occopy').textContent='Copied';setTimeout(function(){$('#occopy').textContent='Copy text'},1500)});

/* Password */
function pw(){var set=Array.from(document.querySelectorAll('.pwo:checked')).map(function(c){return c.value}).join(''),n=+$('#pwlen').value;$('#pwv').textContent=n;
if(!set){$('#pwout').value='Select at least one option';return}
var a=new Uint32Array(n);crypto.getRandomValues(a);$('#pwout').value=Array.from(a).map(function(x){return set[x%set.length]}).join('')}
$('#pwgo').addEventListener('click',pw);$('#pwlen').addEventListener('input',pw);document.querySelectorAll('.pwo').forEach(function(c){c.addEventListener('change',pw)});pw();
$('#pwcopy').addEventListener('click',function(){if(navigator.clipboard)navigator.clipboard.writeText($('#pwout').value);$('#pwcopy').textContent='Copied';setTimeout(function(){$('#pwcopy').textContent='Copy'},1500)});

/* Calculators */
function f2(n){return isFinite(n)?n.toLocaleString(undefined,{maximumFractionDigits:2}):'-'}
function pc(){var a=+$('#a1').value,b=+$('#a2').value;$('#ar').textContent=$('#a1').value&&$('#a2').value?f2(a/100*b):'-';
a=+$('#b1').value;b=+$('#b2').value;$('#br').textContent=$('#b1').value&&b?f2(a/b*100)+'%':'-';
a=+$('#c1').value;b=+$('#c2').value;$('#cr').textContent=$('#c1').value&&a&&$('#c2').value?f2((b-a)/Math.abs(a)*100)+'%':'-'}
['a1','a2','b1','b2','c1','c2'].forEach(function(i){$('#'+i).addEventListener('input',pc)});
function ln(){var P=+$('#l1').value,r=+$('#l2').value/1200,n=+$('#l3').value*12;if(!(P>0&&n>0)){['1','2','3'].forEach(function(i){$('#lr'+i).textContent='-'});return}
var m=r?P*r/(1-Math.pow(1+r,-n)):P/n;$('#lr1').textContent=f2(m);$('#lr2').textContent=f2(m*n);$('#lr3').textContent=f2(m*n-P)}
['l1','l2','l3'].forEach(function(i){$('#'+i).addEventListener('input',ln)});ln();

(function(){var q=$('#nq'),b=document.body;
q.addEventListener('input',function(){var v=q.value.toLowerCase();document.querySelectorAll('#nav a').forEach(function(a){a.style.display=!v||a.textContent.toLowerCase().indexOf(v)>-1?'':'none'});document.querySelectorAll('#nav .gl').forEach(function(g){g.style.display=v?'none':''})});
function tg(f){b.classList.toggle('open',f)}
$('#menu').addEventListener('click',function(){tg(true)});$('#tabmenu').addEventListener('click',function(){tg(true)});$('#scrim').addEventListener('click',function(){tg(false)});
document.querySelectorAll('.drop').forEach(function(d){['dragenter','dragover'].forEach(function(e){d.addEventListener(e,function(){d.classList.add('over')})});['dragleave','drop'].forEach(function(e){d.addEventListener(e,function(){d.classList.remove('over')})})});
try{if(!localStorage.getItem('ck')){var c=document.createElement('div');c.className='ck';c.innerHTML='<p>We use cookies for ads and basic site features. <a href="/cookies">Learn more</a></p><button>Got it</button>';b.appendChild(c);c.querySelector('button').onclick=function(){try{localStorage.setItem('ck','1')}catch(e){}c.remove()}}}catch(e){}
})();
