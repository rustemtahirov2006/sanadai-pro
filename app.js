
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


/* Document tools */
[['#scin','#scgo'],['#sgin','#sggo'],['#wmin','#wmgo']].forEach(function(a){pick(a[0],a[1])});
function clean(c,strong){var x=c.getContext('2d'),W=c.width,H=c.height,d=x.getImageData(0,0,W,H),p=d.data,sm=document.createElement('canvas');
sm.width=Math.max(8,Math.round(W/24));sm.height=Math.max(8,Math.round(H/24));var sx=sm.getContext('2d');sx.imageSmoothingQuality='high';sx.drawImage(c,0,0,sm.width,sm.height);
var bg=document.createElement('canvas');bg.width=W;bg.height=H;var bx=bg.getContext('2d');bx.imageSmoothingEnabled=true;bx.drawImage(sm,0,0,W,H);var q=bx.getImageData(0,0,W,H).data;
for(var i=0;i<p.length;i+=4){var g=.299*p[i]+.587*p[i+1]+.114*p[i+2];
if(strong){var b=Math.max(.299*q[i]+.587*q[i+1]+.114*q[i+2],1);g=Math.min(255,g/b*255);g=g>232?255:Math.max(0,(g-105)*255/(232-105))}else{g=Math.max(0,Math.min(255,(g-128)*1.25+128))}
p[i]=p[i+1]=p[i+2]=g}x.putImageData(d,0,0)}
$('#scgo').addEventListener('click',async function(){var m=$('#scmsg');m.textContent='Cleaning pages...';
try{var o=await PDFLib.PDFDocument.create(),mode=$('#scmode').value;
for(var f of $('#scin').files){var b=await createImageBitmap(f),c=canv(b,Math.min(1,2000/Math.max(b.width,b.height)));
if(mode!=='color')clean(c,mode==='clean');
var im=await o.embedJpg(await (await jpg(c)).arrayBuffer()),h=Math.round(595*c.height/c.width);o.addPage([595,h]).drawImage(im,{x:0,y:0,width:595,height:h})}
save(new Blob([await o.save()],{type:'application/pdf'}),'scan.pdf');m.textContent='Done. Your scan was downloaded.'}
catch(e){m.textContent='Could not create the scan. Use normal photos (JPG, PNG, WebP).'}});
(function(){var c=$('#sgpad');if(!c.getContext)return;var x=c.getContext('2d'),dn=false,has=false;x.lineWidth=3.4;x.lineCap='round';x.lineJoin='round';x.strokeStyle='#10224d';
function pt(e){var r=c.getBoundingClientRect();return[(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]}
c.addEventListener('pointerdown',function(e){dn=has=true;c.setPointerCapture(e.pointerId);var p=pt(e);x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(p[0]+.1,p[1]+.1);x.stroke();e.preventDefault()});
c.addEventListener('pointermove',function(e){if(!dn)return;var p=pt(e);x.lineTo(p[0],p[1]);x.stroke()});
['pointerup','pointercancel'].forEach(function(n){c.addEventListener(n,function(){dn=false})});
$('#sgclr').addEventListener('click',function(){x.clearRect(0,0,c.width,c.height);has=false});window.sgHas=function(){return has}})();
$('#sgsz').addEventListener('input',function(e){$('#sgv').textContent=e.target.value});
$('#sggo').addEventListener('click',async function(){var m=$('#sgmsg');if(!window.sgHas||!sgHas()){m.textContent='Draw your signature first.';return}
try{var d=await PDFLib.PDFDocument.load(await $('#sgin').files[0].arrayBuffer()),pad=$('#sgpad'),img=await d.embedPng(await (await fetch(pad.toDataURL('image/png'))).arrayBuffer()),n=d.getPageCount(),w=$('#sgwhere').value,pos=$('#sgpos').value,sz=$('#sgsz').value/100;
d.getPages().forEach(function(p,i){if((w==='first'&&i>0)||(w==='last'&&i<n-1))return;var s=p.getSize(),iw=s.width*sz,ih=iw*pad.height/pad.width,M=36,
x=pos==='bl'?M:(pos==='bc'||pos==='c')?(s.width-iw)/2:s.width-iw-M,y=pos==='c'?(s.height-ih)/2:M;p.drawImage(img,{x:x,y:y,width:iw,height:ih})});
save(new Blob([await d.save()],{type:'application/pdf'}),'signed.pdf');m.textContent='Done. Your signed PDF was downloaded.'}
catch(e){m.textContent='Could not sign this PDF. It may be damaged or password-protected.'}});
function lat(t){return t.replace(/\u0259/g,'e').replace(/\u018f/g,'E').replace(/\u011f/g,'g').replace(/\u011e/g,'G').replace(/\u015f/g,'s').replace(/\u015e/g,'S').replace(/\u0131/g,'i').replace(/\u0130/g,'I').replace(/[^\x20-\x7E\u00C0-\u00FF]/g,'')}
$('#wmgo').addEventListener('click',async function(){var m=$('#wmmsg'),wm=$('#wmon').checked,pn=$('#pnon').checked,t=lat($('#wmtxt').value.trim());
if(!wm&&!pn){m.textContent='Choose a watermark or page numbers.';return}if(wm&&!t){m.textContent='Enter the watermark text.';return}
try{var d=await PDFLib.PDFDocument.load(await $('#wmin').files[0].arrayBuffer()),f=await d.embedFont(PDFLib.StandardFonts.HelveticaBold),pg=d.getPages(),N=pg.length;
pg.forEach(function(p,i){var s=p.getSize();
if(wm){var sz=Math.min(110,100*.9*Math.min(s.width,s.height)/f.widthOfTextAtSize(t,100)),w=f.widthOfTextAtSize(t,sz);
p.drawText(t,{x:s.width/2-(w/2)*.7071+sz*.3*.7071,y:s.height/2-(w/2)*.7071-sz*.3*.7071,size:sz,font:f,color:PDFLib.rgb(.45,.45,.45),opacity:.22,rotate:PDFLib.degrees(45)})}
if(pn){var n=(i+1)+' / '+N,w2=f.widthOfTextAtSize(n,10);p.drawText(n,{x:(s.width-w2)/2,y:20,size:10,font:f,color:PDFLib.rgb(.3,.3,.3)})}});
save(new Blob([await d.save()],{type:'application/pdf'}),'stamped.pdf');m.textContent='Done. Your PDF was downloaded.'}
catch(e){m.textContent='Could not edit this PDF. It may be damaged or password-protected.'}});

/* UI */
(function(){var b=document.body,m=$('#menu'),s=$('#sheet');
function cl(){s.hidden=true;m.setAttribute('aria-expanded','false')}
if(m.id){m.addEventListener('click',function(){var o=s.hidden;s.hidden=!o;m.setAttribute('aria-expanded',String(o))});
document.addEventListener('click',function(e){if(!s.hidden&&!s.contains(e.target)&&!m.contains(e.target))cl()});document.addEventListener('keydown',function(e){if(e.key==='Escape')cl()})}
var q=$('#nq');if(q.id)q.addEventListener('input',function(){var v=q.value.toLowerCase().trim();
document.querySelectorAll('.tool').forEach(function(a){a.style.display=!v||a.textContent.toLowerCase().indexOf(v)>-1?'':'none'});
document.querySelectorAll('.grp').forEach(function(g){g.style.display=g.querySelector('.tool:not([style*="none"])')?'':'none'})});
document.querySelectorAll('.drop').forEach(function(d){['dragenter','dragover'].forEach(function(e){d.addEventListener(e,function(){d.classList.add('over')})});['dragleave','drop'].forEach(function(e){d.addEventListener(e,function(){d.classList.remove('over')})})});
try{if(!localStorage.getItem('ck')){var c=document.createElement('div');c.className='ck';c.innerHTML='<p>We use cookies for ads and basic features. <a href="/cookies">Learn more</a></p><button>Got it</button>';b.appendChild(c);c.querySelector('button').onclick=function(){try{localStorage.setItem('ck','1')}catch(e){}c.remove()}}}catch(e){}
var lo=false;function sb(){if(lo)return;lo=true;var e=document.createElement('script');e.src='https://bauval.org/14/c71efddd4478d2c8263abadcaa10f421';e.setAttribute('data-cfasync','false');document.body.appendChild(e)}
setTimeout(sb,6000);['scroll','pointerdown'].forEach(function(e){window.addEventListener(e,function(){setTimeout(sb,2000)},{once:true,passive:true})});
})();

/* Swipe pager */
(function(){var p=$('#pager');if(!p.id)return;var cs=document.querySelectorAll('#cats button'),sl=p.querySelectorAll('.slide'),r=$('#results'),q=$('#nq'),ct=$('#cats');
function pos(i){return sl[i].offsetLeft-(innerWidth>=760?0:16)}
function setOn(i){cs.forEach(function(c,k){c.classList.toggle('on',k===i)});var a=cs[i];if(a&&ct.scrollTo)ct.scrollTo({left:a.offsetLeft-12,behavior:'smooth'})}
cs.forEach(function(c,i){c.addEventListener('click',function(){p.scrollTo({left:pos(i),behavior:'smooth'})})});
var t;p.addEventListener('scroll',function(){clearTimeout(t);t=setTimeout(function(){var b=0,d=1e9;sl.forEach(function(s,i){var x=Math.abs(pos(i)-p.scrollLeft);if(x<d){d=x;b=i}});setOn(b)},60)},{passive:true});setOn(0);
q.addEventListener('input',function(){var v=q.value.toLowerCase().trim();if(!v){r.hidden=true;p.hidden=false;ct.hidden=false;return}
var h='';p.querySelectorAll('.tool').forEach(function(a){if(a.textContent.toLowerCase().indexOf(v)>-1)h+=a.outerHTML});
r.innerHTML=h||'<p class="note">No tools found.</p>';r.hidden=false;p.hidden=true;ct.hidden=true})})();
