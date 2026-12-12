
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
var r=await Tesseract.recognize($('#ocin').files[0],$('#oclang').value,{logger:function(x){if(x.progress!=null&&$('#ocprog').id)PG('ocprog').set(Math.round(x.progress*100),(x.status==='recognizing text'?'Reading text ':'Loading language data ')+Math.round(x.progress*100)+'%');if(x.status==='recognizing text')m.textContent='Reading text... '+Math.round(x.progress*100)+'%'}});
$('#octext').value=r.data.text.trim();if($('#ocprog').id)PG('ocprog').hide();m.textContent=r.data.text.trim()?'Done.':'No text found. Try a sharper, larger image.'}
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
/* Wave 1 tools */
var PJS='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.';
var og=[],ogbuf=null;
function ogDraw(){var g=$('#oggrid');g.innerHTML='';og.forEach(function(p,k){var d=document.createElement('div');d.className='pg'+(p.d?' del':'');
var w=document.createElement('div');w.className='th2';p.c.style.transform='rotate('+p.r+'deg)';w.appendChild(p.c);d.appendChild(w);
var l=document.createElement('div');l.className='pn';l.textContent=k+1;d.appendChild(l);var b=document.createElement('div');b.className='pb';
[['\u2039','l','Move earlier'],['\u21bb','r','Rotate'],['\u00d7','d','Delete'],['\u203a','n','Move later']].forEach(function(x){var e=document.createElement('button');e.type='button';e.className='alt';e.textContent=x[0];e.setAttribute('aria-label',x[2]);
e.onclick=function(){if(x[1]==='l'&&k>0)og.splice(k-1,0,og.splice(k,1)[0]);if(x[1]==='n'&&k<og.length-1)og.splice(k+1,0,og.splice(k,1)[0]);if(x[1]==='r')p.r=(p.r+90)%360;if(x[1]==='d')p.d=!p.d;ogDraw()};b.appendChild(e)});
d.appendChild(b);g.appendChild(d)})}
$('#ogin').addEventListener('change',async function(e){var f=e.target.files[0],m=$('#ogmsg');if(!f)return;og=[];$('#oggrid').innerHTML='';$('#oggo').disabled=true;m.textContent='Loading pages...';
try{await lib(PJS+'min.js');pdfjsLib.GlobalWorkerOptions.workerSrc=PJS+'worker.min.js';ogbuf=await f.arrayBuffer();
var pdf=await pdfjsLib.getDocument({data:ogbuf.slice(0)}).promise,n=pdf.numPages;if(n>80){m.textContent='This PDF has '+n+' pages. The limit is 80.';return}
for(var i=1;i<=n;i++){var pg=await pdf.getPage(i),vp=pg.getViewport({scale:.35}),c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;og.push({i:i-1,r:0,d:false,c:c})}
$('#oggo').disabled=false;m.textContent=n+' pages. Rearrange, rotate or delete, then save.';ogDraw()}catch(x){m.textContent='Could not read this PDF. It may be damaged or password-protected.'}});
$('#oggo').addEventListener('click',async function(){var m=$('#ogmsg'),keep=og.filter(function(x){return!x.d});if(!keep.length){m.textContent='Keep at least one page.';return}
try{var d=await PDFLib.PDFDocument.load(ogbuf),o=await PDFLib.PDFDocument.create(),ps=await o.copyPages(d,keep.map(function(x){return x.i}));
ps.forEach(function(p,k){p.setRotation(PDFLib.degrees((p.getRotation().angle+keep[k].r)%360));o.addPage(p)});
save(new Blob([await o.save()],{type:'application/pdf'}),'organized.pdf');m.textContent='Done. Your PDF was downloaded.'}catch(x){m.textContent='Could not save the PDF.'}});
function newDoc(){return PDFLib.PDFDocument.create().then(async function(d){var o={d:d};o.r=await d.embedFont(PDFLib.StandardFonts.Helvetica);o.b=await d.embedFont(PDFLib.StandardFonts.HelveticaBold);
o.add=function(){o.pg=d.addPage([595,842]);o.y=794};o.add();
o.t=function(s,x,z,b,c){o.pg.drawText(lat(s),{x:x,y:o.y,size:z,font:b?o.b:o.r,color:c||PDFLib.rgb(.1,.13,.12)})};
o.tr=function(s,xr,z,b,c){s=lat(s);o.t(s,xr-(b?o.b:o.r).widthOfTextAtSize(s,z),z,b,c)};
o.wrap=function(s,z,w,b){var f=b?o.b:o.r,out=[];lat(s).split('\n').forEach(function(ln){var c='';ln.split(' ').forEach(function(wd){var t=c?c+' '+wd:wd;if(c&&f.widthOfTextAtSize(t,z)>w){out.push(c);c=wd}else c=t});out.push(c)});return out};
o.need=function(h){if(o.y-h<56)o.add()};return o})}
/* Invoice */
function invCalc(){var s=0;document.querySelectorAll('.ir').forEach(function(r){s+=(+r.querySelector('.iq').value||0)*(+r.querySelector('.ip').value||0)});var tx=s*(+$('#intax').value||0)/100;$('#insub').textContent=f2(s);$('#intaxv').textContent=f2(tx);$('#intot').textContent=f2(s+tx)}
function invRow(){var r=document.createElement('div');r.className='ir';r.innerHTML='<input type="text" class="id" placeholder="Item" aria-label="Item"><input type="number" class="iq" value="1" min="0" aria-label="Quantity"><input type="number" class="ip" placeholder="Price" min="0" step="0.01" aria-label="Price"><button type="button" class="alt ix" aria-label="Remove">\u00d7</button>';
r.addEventListener('input',invCalc);r.querySelector('.ix').onclick=function(){r.remove();invCalc()};$('#inrows').appendChild(r)}
if($('#inrows').id){invRow();$('#inadd').addEventListener('click',invRow);$('#intax').addEventListener('input',invCalc);$('#indate').value=new Date().toISOString().slice(0,10);
$('#ingo').addEventListener('click',async function(){var m=$('#inmsg');try{var o=await newDoc(),A=PDFLib.rgb(.07,.5,.36),G=PDFLib.rgb(.4,.45,.43),W=PDFLib.rgb(1,1,1),ty=$('#intype').value,cu=$('#incur').value.trim();
o.t(ty.toUpperCase(),48,26,true,A);var y0=o.y,me=[['No.',$('#innum').value],['Date',$('#indate').value],['Due',$('#induedate').value]].filter(function(x){return x[1]});
me.forEach(function(x){o.tr(x[0]+': '+x[1],547,10);o.y-=14});o.y=y0-Math.max(50,me.length*14+20);
var L=[$('#infrom').value].concat(o.wrap($('#infromd').value,10,240)),R=[$('#into').value].concat(o.wrap($('#intod').value,10,220));
o.t('FROM',48,9,true,G);o.t('BILL TO',320,9,true,G);o.y-=15;var ys=o.y;
L.forEach(function(s,i){o.y=ys-i*13;o.t(s,48,10,i===0)});R.forEach(function(s,i){o.y=ys-i*13;o.t(s,320,10,i===0)});o.y=ys-Math.max(L.length,R.length)*13-18;
function hdr(){o.pg.drawRectangle({x:48,y:o.y-6,width:499,height:22,color:A});o.t('Description',56,10,true,W);o.tr('Qty',360,10,true,W);o.tr('Price',450,10,true,W);o.tr('Amount',539,10,true,W);o.y-=26}
hdr();var sub=0;document.querySelectorAll('.ir').forEach(function(r){var q=+r.querySelector('.iq').value||0,p=+r.querySelector('.ip').value||0,ls=o.wrap(r.querySelector('.id').value||'-',10,270);
if(o.y-ls.length*13<80){o.add();hdr()}sub+=q*p;var y=o.y;ls.forEach(function(l,k){o.y=y-k*13;o.t(l,56,10)});o.y=y;o.tr(String(q),360,10);o.tr(f2(p),450,10);o.tr(f2(q*p),539,10);
o.y=y-ls.length*13-4;o.pg.drawLine({start:{x:48,y:o.y},end:{x:547,y:o.y},thickness:.5,color:PDFLib.rgb(.85,.88,.87)});o.y-=14});
var tx=sub*(+$('#intax').value||0)/100;o.need(90);o.y-=6;o.tr('Subtotal',450,10);o.tr((cu+' '+f2(sub)).trim(),539,10);o.y-=15;
if(tx){o.tr('Tax ('+(+$('#intax').value)+'%)',450,10);o.tr((cu+' '+f2(tx)).trim(),539,10);o.y-=15}
o.tr('Total',450,13,true,A);o.tr((cu+' '+f2(sub+tx)).trim(),539,13,true,A);o.y-=34;
var nt=$('#innotes').value.trim();if(nt){o.need(60);o.t('NOTES',48,9,true,G);o.y-=14;o.wrap(nt,10,499).forEach(function(l){o.need(14);o.t(l,48,10);o.y-=13})}
save(new Blob([await o.d.save()],{type:'application/pdf'}),ty.toLowerCase()+'.pdf');m.textContent='Done. Your PDF was downloaded.'}catch(e){m.textContent='Could not create the PDF. Please check the fields.'}})}
/* CV */
if($('#cvgo').id)$('#cvgo').addEventListener('click',async function(){var m=$('#cvmsg');try{var o=await newDoc(),W=PDFLib.rgb(1,1,1),cl={green:[.07,.5,.36],blue:[.18,.43,.87],coral:[.83,.25,.18],purple:[.48,.3,.85],dark:[.1,.14,.13]}[$('#cvc').value],A=PDFLib.rgb(cl[0],cl[1],cl[2]);
o.pg.drawRectangle({x:0,y:722,width:595,height:120,color:A});o.y=788;o.t($('#cvn').value,48,28,true,W);o.y=764;o.t($('#cvt').value,48,13,false,W);
o.y=740;o.t([$('#cve').value,$('#cvp').value,$('#cvl').value].filter(Boolean).join('   |   '),48,10,false,W);o.y=690;
function sec(h,tx,hd){if(!tx.trim())return;o.need(70);o.t(h.toUpperCase(),48,11,true,A);o.y-=6;o.pg.drawLine({start:{x:48,y:o.y},end:{x:547,y:o.y},thickness:1,color:A});o.y-=17;
tx.split('\n').forEach(function(ln){ln=ln.trim();if(!ln){o.y-=6;return}var bl=ln.indexOf('- ')===0,s=bl?ln.slice(2):ln;o.wrap(s,10,bl?470:499,!bl&&hd).forEach(function(l,k){o.need(14);if(bl&&k===0)o.pg.drawCircle({x:55,y:o.y+3.5,size:1.9,color:A});o.t(l,bl?66:48,10,!bl&&hd);o.y-=13})});o.y-=12}
sec('Summary',$('#cvs').value,false);sec('Experience',$('#cvx').value,true);sec('Education',$('#cvd').value,true);sec('Skills',$('#cvk').value,false);
save(new Blob([await o.d.save()],{type:'application/pdf'}),'cv.pdf');m.textContent='Done. Your CV was downloaded.'}catch(e){m.textContent='Could not create the CV. Please check the fields.'}});
/* HEIC */
pick('#hcin','#hcgo');
$('#hcgo').addEventListener('click',async function(){var m=$('#hcmsg'),ul=$('#hclist');ul.innerHTML='';m.textContent='Converting...';
for(var f of $('#hcin').files){var li=document.createElement('li'),bl;
try{try{bl=await jpg(canv(await createImageBitmap(f),1))}catch(e1){await lib('https://cdnjs.cloudflare.com/ajax/libs/heic2any/0.0.4/heic2any.min.js');var r=await heic2any({blob:f,toType:'image/jpeg',quality:.92});bl=Array.isArray(r)?r[0]:r}
var nm=f.name.replace(/\.[^.]+$/,'')+'.jpg';li.innerHTML='<span>'+nm.replace(/</g,'&lt;')+' <span class="sz">'+kb(bl.size)+'</span></span>';var a=document.createElement('a');a.className='btn';a.textContent='Download';a.href=URL.createObjectURL(bl);a.download=nm;li.appendChild(a)}
catch(e){li.textContent=f.name+': could not convert this file.'}ul.appendChild(li)}m.textContent='Done.'});
if(document.fonts&&document.fonts.ready&&$('#pager').id)document.fonts.ready.then(function(){dispatchEvent(new Event('resize'))});
/* Wave 2 tools */
pick('#rzin','#rzgo');pick('#ptin','#ptgo');
$('#rzpre').addEventListener('change',function(e){var v=e.target.value.split('x');if(+v[0]){$('#rzw').value=v[0];$('#rzh').value=v[1]}});
$('#rzgo').addEventListener('click',async function(){var m=$('#rzmsg'),w=+$('#rzw').value,h=+$('#rzh').value;if(!(w>15&&h>15)){m.textContent='Enter a width and height.';return}
try{var b=await createImageBitmap($('#rzin').files[0]),c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d'),t=$('#rzf').value,fit=$('#rzfit').value==='fit',s=fit?Math.min(w/b.width,h/b.height):Math.max(w/b.width,h/b.height),iw=b.width*s,ih=b.height*s;
x.fillStyle='#fff';x.fillRect(0,0,w,h);x.imageSmoothingQuality='high';x.drawImage(b,(w-iw)/2,(h-ih)/2,iw,ih);
var bl=await new Promise(function(r){c.toBlob(r,t,.92)}),u=URL.createObjectURL(bl);$('#rzout').innerHTML='<img src="'+u+'" alt="Result" style="max-width:100%;border-radius:12px;border:1px solid #E2E8E5"><p><a class="btn" download="resized.'+(t==='image/png'?'png':'jpg')+'" href="'+u+'">Download ('+kb(bl.size)+')</a></p>';m.textContent=w+' x '+h+' px'}
catch(e){m.textContent='Could not read this image.'}});
(function(){var sel=$('#ttsv');if(!sel.id)return;var ss=window.speechSynthesis;if(!ss){$('#ttsmsg').textContent='Your browser does not support speech.';return}
function fill(){sel.innerHTML=ss.getVoices().map(function(x,i){return '<option value="'+i+'">'+x.name.replace(/</g,'')+' ('+x.lang+')</option>'}).join('')}
fill();ss.onvoiceschanged=fill;$('#ttsr').addEventListener('input',function(e){$('#ttsrv').textContent=e.target.value});
$('#ttsgo').addEventListener('click',function(){ss.cancel();var t=$('#ttstext').value.trim();if(!t)return;var v=ss.getVoices()[sel.value];
(t.match(/[^.!?\n]+[.!?\n]*/g)||[t]).forEach(function(s){var u=new SpeechSynthesisUtterance(s);if(v){u.voice=v;u.lang=v.lang}u.rate=+$('#ttsr').value;ss.speak(u)})});
$('#ttsp').addEventListener('click',function(){ss.paused?ss.resume():ss.pause()});$('#ttss').addEventListener('click',function(){ss.cancel()})})();
$('#qsgo').addEventListener('click',function(){var t=$('#qsx').value.trim(),m=$('#qsmsg'),h=$('#qshide');if(!t){m.textContent='Enter a link or text first.';return}h.innerHTML='';
new QRCode(h,{text:t,width:512,height:512,colorDark:$('#qsf').value,colorLight:$('#qsb').value,correctLevel:QRCode.CorrectLevel.H});
setTimeout(async function(){var s=h.querySelector('canvas'),c=document.createElement('canvas');c.width=c.height=512;var x=c.getContext('2d');x.drawImage(s,0,0);var f=$('#qsl').files[0];
if(f){try{var b=await createImageBitmap(f),z=104,p=(512-z)/2;x.fillStyle=$('#qsb').value;x.beginPath();if(x.roundRect)x.roundRect(p-10,p-10,z+20,z+20,18);else x.rect(p-10,p-10,z+20,z+20);x.fill();var r=Math.min(z/b.width,z/b.height),w=b.width*r,hh=b.height*r;x.drawImage(b,(512-w)/2,(512-hh)/2,w,hh)}catch(e){}}
var u=c.toDataURL('image/png'),o=$('#qsout');o.innerHTML='<img src="'+u+'" alt="QR code" style="max-width:100%;width:300px">';var d=$('#qsdl');d.href=u;d.hidden=false;m.textContent='Test the code with a phone before printing.'},90)});
pick('#qsl','#qsgo');
$('#ptgo').addEventListener('click',async function(){var m=$('#ptmsg');m.textContent='Reading...';
try{await lib(PJS+'min.js');pdfjsLib.GlobalWorkerOptions.workerSrc=PJS+'worker.min.js';var pdf=await pdfjsLib.getDocument({data:await $('#ptin').files[0].arrayBuffer()}).promise,n=Math.min(pdf.numPages,200),out='';
for(var i=1;i<=n;i++){var tc=await (await pdf.getPage(i)).getTextContent(),ly=null,px=0,ln='';
tc.items.forEach(function(it){var y=Math.round(it.transform[5]),x=it.transform[4];if(ly!==null&&Math.abs(y-ly)>3){out+=ln.trim()+'\n';ln=''}else if(ln&&x-px>1&&it.str&&ln.slice(-1)!==' '&&it.str[0]!==' ')ln+=' ';ln+=it.str;ly=y;px=x+(it.width||0)});out+=ln.trim()+'\n\n'}
$('#pttext').value=out.trim();m.textContent=out.trim()?'Done. '+n+' pages read.':'No text found. This PDF may be a scan, try Image to text.'}
catch(e){m.textContent='Could not read this PDF. It may be damaged or password-protected.'}});
$('#ptcopy').addEventListener('click',function(){var t=$('#pttext');t.select();if(navigator.clipboard)navigator.clipboard.writeText(t.value);$('#ptcopy').textContent='Copied';setTimeout(function(){$('#ptcopy').textContent='Copy text'},1500)});
$('#ptdl').addEventListener('click',function(){var v=$('#pttext').value;if(v)save(new Blob([v],{type:'text/plain'}),'pdf-text.txt')});
/* PDF viewer: edit and redact */
function viewer(p,mode){var g=function(s){return $('#'+p+s)};if(!g('in').id)return;
var st={buf:null,pdf:null,n:0,i:1,it:{}},cv=g('cv'),ov=g('ov'),dr=true,dg=null,cw=1,ch=1,sc=1;
function its(){return st.it[st.i]||(st.it[st.i]=[])}
function tool(){return mode==='redact'?'r':{text:'t',hl:'h',wo:'w'}[g('tool').value]}
function ta(){ov.style.pointerEvents=dr?'auto':'none';ov.style.touchAction=dr&&tool()!=='t'?'none':'pan-y'}
function paint(){var x=ov.getContext('2d'),r=ov.width/cw;x.clearRect(0,0,ov.width,ov.height);
its().concat(dg?[dg]:[]).forEach(function(a){if(a.k==='t'){x.fillStyle='#10231D';x.font=(a.s*sc*r)+'px Helvetica,Arial,sans-serif';x.textBaseline='top';x.fillText(a.v,a.x*cw*r,a.y*ch*r)}
else{x.fillStyle=a.k==='h'?'rgba(255,214,0,.4)':a.k==='w'?'#fff':'#000';x.fillRect(a.x*cw*r,a.y*ch*r,a.w*cw*r,a.h*ch*r);if(a.k==='w'){x.strokeStyle='#aaa';x.strokeRect(a.x*cw*r,a.y*ch*r,a.w*cw*r,a.h*ch*r)}}})}
async function show(){var pg=await st.pdf.getPage(st.i),b=pg.getViewport({scale:1}),w=Math.min(g('stage').clientWidth||320,720);sc=w/b.width;
var vp=pg.getViewport({scale:sc*Math.min(devicePixelRatio||1,2)});cv.width=ov.width=vp.width;cv.height=ov.height=vp.height;cw=w;ch=w*b.height/b.width;
await pg.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;g('pg').textContent='Page '+st.i+' of '+st.n;paint();ta()}
function pt(e){var r=ov.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]}
ov.addEventListener('pointerdown',function(e){if(!dr||tool()==='t')return;ov.setPointerCapture(e.pointerId);var q=pt(e);dg={k:tool(),x:q[0],y:q[1],w:0,h:0,sx:q[0],sy:q[1]};e.preventDefault()});
ov.addEventListener('pointermove',function(e){if(!dg)return;var q=pt(e);dg.x=Math.min(dg.sx,q[0]);dg.y=Math.min(dg.sy,q[1]);dg.w=Math.abs(q[0]-dg.sx);dg.h=Math.abs(q[1]-dg.sy);paint()});
ov.addEventListener('pointerup',function(){if(!dg)return;if(dg.w>.004&&dg.h>.004)its().push(dg);dg=null;paint()});
ov.addEventListener('click',function(e){if(!dr||tool()!=='t')return;var v=g('text').value;if(!v.trim()){g('msg').textContent='Type the text first, then tap the page.';return}var q=pt(e);its().push({k:'t',v:v,s:+g('sz').value||14,x:q[0],y:q[1]});paint()});
if(g('tool').id)g('tool').addEventListener('change',ta);
g('prev').addEventListener('click',function(){if(st.i>1){st.i--;show()}});g('next').addEventListener('click',function(){if(st.i<st.n){st.i++;show()}});
g('undo').addEventListener('click',function(){its().pop();paint()});
g('mode').addEventListener('click',function(){dr=!dr;g('mode').textContent='Mode: '+(dr?'Draw':'Scroll');ta()});
g('in').addEventListener('change',async function(e){var f=e.target.files[0],m=g('msg');if(!f)return;m.textContent='Loading...';
try{await lib(PJS+'min.js');pdfjsLib.GlobalWorkerOptions.workerSrc=PJS+'worker.min.js';st.buf=await f.arrayBuffer();st.pdf=await pdfjsLib.getDocument({data:st.buf.slice(0)}).promise;st.n=st.pdf.numPages;
if(st.n>40){m.textContent='This PDF has '+st.n+' pages. The limit is 40.';return}st.i=1;st.it={};g('box').hidden=false;await show();m.textContent=mode==='redact'?'Drag over the parts you want to hide.':'Pick a tool, then draw or tap on the page.'}
catch(x){m.textContent='Could not read this PDF. It may be damaged or password-protected.'}});
g('go').addEventListener('click',async function(){var m=g('msg');m.textContent='Saving...';
try{if(mode==='edit'){var d=await PDFLib.PDFDocument.load(st.buf),f=await d.embedFont(PDFLib.StandardFonts.Helvetica),pgs=d.getPages();
Object.keys(st.it).forEach(function(k){var q=pgs[k-1],s=q.getSize();st.it[k].forEach(function(a){if(a.k==='t')q.drawText(lat(a.v),{x:a.x*s.width,y:s.height-a.y*s.height-a.s*.85,size:a.s,font:f,color:PDFLib.rgb(.06,.14,.11)});
else q.drawRectangle({x:a.x*s.width,y:s.height-(a.y+a.h)*s.height,width:a.w*s.width,height:a.h*s.height,color:a.k==='h'?PDFLib.rgb(1,.84,0):PDFLib.rgb(1,1,1),opacity:a.k==='h'?.4:1})})});
save(new Blob([await d.save()],{type:'application/pdf'}),'edited.pdf')}
else{var o=await PDFLib.PDFDocument.create();for(var i=1;i<=st.n;i++){var pg=await st.pdf.getPage(i),b=pg.getViewport({scale:1}),vp=pg.getViewport({scale:Math.min(2,1800/b.width)}),c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;var x=c.getContext('2d');
await pg.render({canvasContext:x,viewport:vp}).promise;x.fillStyle='#000';(st.it[i]||[]).forEach(function(a){x.fillRect(a.x*c.width,a.y*c.height,a.w*c.width,a.h*c.height)});
var im=await o.embedJpg(await (await jpg(c)).arrayBuffer());o.addPage([b.width,b.height]).drawImage(im,{x:0,y:0,width:b.width,height:b.height})}
save(new Blob([await o.save()],{type:'application/pdf'}),'redacted.pdf')}
m.textContent='Done. Your PDF was downloaded.'}catch(x){m.textContent='Could not save the PDF.'}})}
viewer('ed','edit');viewer('rd','redact');
/* Heavy tools */
function PG(id){var w=$('#'+id);return{set:function(p,t){if(!w.querySelector)return;w.hidden=false;w.classList.toggle('ind',p<0);w.querySelector('i').style.width=(p<0?40:p)+'%';w.querySelector('span').textContent=t||''},hide:function(){w.hidden=true}}}
pick('#bgin','#bggo');pick('#idin','#idgo');pick('#upin','#upgo');pick('#sttin','#sttgo');pick('#vcin','#vcgo');pick('#vgin','#vggo');
var BGM=null;
async function cutout(file,pr){pr.set(-1,'Loading the AI model (first time only)...');if(!BGM)BGM=await import('https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.5.5/+esm');
return BGM.removeBackground(file,{model:'isnet_quint8',output:{format:'image/png'},progress:function(k,c,t){if(t){var v=Math.round(c/t*100);pr.set(v,(String(k).indexOf('fetch')>-1?'Downloading the AI model ':'Removing background ')+v+'%')}else pr.set(-1,'Working...')}})}
$('#bggo').addEventListener('click',async function(){var pr=PG('bgprog'),m=$('#bgmsg'),o=$('#bgout');o.innerHTML='';$('#bggo').disabled=true;
try{var bl=await cutout($('#bgin').files[0],pr),u=URL.createObjectURL(bl);pr.hide();
o.innerHTML='<img class="cut" src="'+u+'" alt="Result"><p><a class="btn" download="no-background.png" href="'+u+'">Download PNG</a> <button class="alt" id="bgw">White background JPG</button></p>';
$('#bgw').addEventListener('click',async function(){var b=await createImageBitmap(bl),c=canv(b,1);save(await jpg(c),'white-background.jpg')});m.textContent='Done.'}
catch(e){pr.hide();m.textContent='The AI model could not run on this device or connection. Try again or use a computer.'}$('#bggo').disabled=false});
var idCut=null,idBox=null;
function idDraw(){if(!idCut)return;var sz=$('#idsz').value.split('x'),W=+sz[0],H=+sz[1],c=$('#idcv');c.width=W;c.height=H;var x=c.getContext('2d');x.fillStyle=$('#idbg').value;x.fillRect(0,0,W,H);
var dy=H*(.06+$('#idy').value/100),s=Math.max(W*.9*($('#idz').value/100)/idBox.w,(H-dy)/idBox.h),dw=idBox.w*s,dh=idBox.h*s;x.drawImage(idCut,idBox.x,idBox.y,idBox.w,idBox.h,(W-dw)/2,dy,dw,dh)}
['idsz','idbg','idz','idy'].forEach(function(i){$('#'+i).addEventListener('input',idDraw)});
$('#idgo').addEventListener('click',async function(){var pr=PG('idprog'),m=$('#idmsg');$('#idgo').disabled=true;
try{var bl=await cutout($('#idin').files[0],pr);idCut=await createImageBitmap(bl);var s=Math.min(1,300/Math.max(idCut.width,idCut.height)),c=document.createElement('canvas');c.width=Math.round(idCut.width*s);c.height=Math.round(idCut.height*s);
var x=c.getContext('2d');x.drawImage(idCut,0,0,c.width,c.height);var d=x.getImageData(0,0,c.width,c.height).data,x0=c.width,y0=c.height,x1=0,y1=0;
for(var y=0;y<c.height;y++)for(var q=0;q<c.width;q++)if(d[(y*c.width+q)*4+3]>40){if(q<x0)x0=q;if(q>x1)x1=q;if(y<y0)y0=y;if(y>y1)y1=y}
idBox={x:x0/s,y:y0/s,w:(x1-x0+1)/s,h:(y1-y0+1)/s};pr.hide();$('#idbox').hidden=false;idDraw();m.textContent='Adjust zoom and position, then download.'}
catch(e){pr.hide();m.textContent='The AI model could not run on this device or connection.'}$('#idgo').disabled=false});
$('#idd').addEventListener('click',function(){$('#idcv').toBlob(function(b){save(b,'id-photo.jpg')},'image/jpeg',.95)});
$('#idp').addEventListener('click',function(){var p=$('#idcv'),W=1800,H=1200,c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);
var g=20,cols=Math.max(1,Math.floor((W-g)/(p.width+g))),rows=Math.max(1,Math.floor((H-g)/(p.height+g))),ox=(W-(cols*(p.width+g)-g))/2,oy=(H-(rows*(p.height+g)-g))/2;
for(var r=0;r<rows;r++)for(var q=0;q<cols;q++)x.drawImage(p,ox+q*(p.width+g),oy+r*(p.height+g));c.toBlob(function(b){save(b,'id-photo-sheet.jpg')},'image/jpeg',.95)});
function sharpen(c){var x=c.getContext('2d'),W=c.width,H=c.height,d=x.getImageData(0,0,W,H),s=d.data,o=new Uint8ClampedArray(s),a=.3;
for(var y=1;y<H-1;y++)for(var q=1;q<W-1;q++){var i=(y*W+q)*4;for(var k=0;k<3;k++)o[i+k]=s[i+k]*(1+4*a)-a*(s[i-4+k]+s[i+4+k]+s[i-W*4+k]+s[i+W*4+k])}d.data.set(o);x.putImageData(d,0,0)}
function quickUp(b,k){var s=k;if(b.width*b.height*s*s>16e6)s=Math.sqrt(16e6/(b.width*b.height));var c=document.createElement('canvas');c.width=Math.round(b.width*s);c.height=Math.round(b.height*s);var x=c.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(b,0,0,c.width,c.height);sharpen(c);return c.toDataURL('image/png')}
$('#upgo').addEventListener('click',async function(){var pr=PG('upprog'),m=$('#upmsg'),o=$('#upout'),f=$('#upin').files[0];o.innerHTML='';$('#upgo').disabled=true;var u=null;
try{var b=await createImageBitmap(f);
if($('#upm').value==='ai'){if(Math.max(b.width,b.height)>800){m.textContent='AI mode works on photos up to 800 px on the longest side. Use Quick upscale for bigger photos.';pr.hide();$('#upgo').disabled=false;return}
try{pr.set(-1,'Loading the AI model (first time only)...');await lib('https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js');await lib('https://cdn.jsdelivr.net/npm/upscaler@1.0.0-beta.19/dist/browser/umd/upscaler.min.js');
var up=new Upscaler(),im=new Image();im.src=URL.createObjectURL(f);await im.decode();u=await up.upscale(im,{patchSize:64,padding:4,progress:function(p){pr.set(Math.round(p*100),'Enhancing '+Math.round(p*100)+'%')}})}
catch(e){m.textContent='AI mode could not run here, so the quick method was used.';u=null}}
if(!u){pr.set(-1,'Enlarging...');await new Promise(function(r){setTimeout(r,30)});u=quickUp(b,+$('#ups').value)}
pr.hide();o.innerHTML='<img class="cut" src="'+u+'" alt="Result"><p><a class="btn" download="enlarged.png" href="'+u+'">Download PNG</a></p>'}
catch(e){pr.hide();m.textContent='Could not read this image.'}$('#upgo').disabled=false});
$('#sttgo').addEventListener('click',async function(){var pr=PG('sttprog'),m=$('#sttmsg'),f=$('#sttin').files[0];$('#sttgo').disabled=true;$('#stttext').value='';
try{if(f.size>150*1048576)throw new Error('big');pr.set(-1,'Reading the file...');var ac=new(window.AudioContext||window.webkitAudioContext)(),buf=await ac.decodeAudioData(await f.arrayBuffer());
if(buf.duration>1200){pr.hide();m.textContent='This file is longer than 20 minutes.';$('#sttgo').disabled=false;return}
var oc=new OfflineAudioContext(1,Math.ceil(buf.duration*16000),16000),sr=oc.createBufferSource();sr.buffer=buf;sr.connect(oc.destination);sr.start();var au=(await oc.startRendering()).getChannelData(0);
var T=await import('https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2/+esm');T.env.allowLocalModels=false;
var pipe=await T.pipeline('automatic-speech-recognition','Xenova/whisper-'+$('#sttm').value,{progress_callback:function(x){if(x.status==='progress')pr.set(Math.round(x.progress),'Downloading the AI model '+Math.round(x.progress)+'%')}});
pr.set(-1,'Transcribing... keep this tab open');var l=$('#sttl').value,o={chunk_length_s:30,stride_length_s:5,task:'transcribe'};if(l)o.language=l;
var r=await pipe(au,o);$('#stttext').value=(r.text||'').trim();pr.hide();m.textContent=r.text?'Done.':'No speech found.'}
catch(e){pr.hide();m.textContent='Could not transcribe this file on this device. Try a shorter file or a computer.'}$('#sttgo').disabled=false});
$('#sttcopy').addEventListener('click',function(){var t=$('#stttext');t.select();if(navigator.clipboard)navigator.clipboard.writeText(t.value);$('#sttcopy').textContent='Copied';setTimeout(function(){$('#sttcopy').textContent='Copy text'},1500)});
$('#sttdl').addEventListener('click',function(){var v=$('#stttext').value;if(v)save(new Blob([v],{type:'text/plain'}),'transcript.txt')});
var FFI=null;
async function ffLoad(pr){if(FFI)return FFI;pr.set(-1,'Loading the video engine (first time only)...');var B='https://cdn.jsdelivr.net/npm/@ffmpeg/';
await lib(B+'ffmpeg@0.12.10/dist/umd/ffmpeg.js');await lib(B+'util@0.12.1/dist/umd/index.js');var U=FFmpegUtil,C=B+'core@0.12.6/dist/umd/',f=new FFmpegWASM.FFmpeg();
await f.load({coreURL:await U.toBlobURL(C+'ffmpeg-core.js','text/javascript'),wasmURL:await U.toBlobURL(C+'ffmpeg-core.wasm','application/wasm'),classWorkerURL:await U.toBlobURL(B+'ffmpeg@0.12.10/dist/umd/814.ffmpeg.js','text/javascript')});FFI=f;return f}
async function ffRun(file,pre,args,out,mime,pr,label){if(file.size>100*1048576)throw new Error('big');var f=await ffLoad(pr),U=FFmpegUtil,ext=(file.name.match(/\.[^.]+$/)||['.mp4'])[0],inn='in'+ext;
function on(e){var v=Math.max(1,Math.min(99,Math.round((e.progress||0)*100)));pr.set(v,label+' '+v+'%')}f.on('progress',on);pr.set(-1,label+'...');
try{await f.writeFile(inn,await U.fetchFile(file));var rc=await f.exec(['-y'].concat(pre,['-i',inn],args,[out]));if(rc!==0)throw new Error('ffmpeg');var d=await f.readFile(out);try{await f.deleteFile(inn);await f.deleteFile(out)}catch(e){}return new Blob([d.buffer],{type:mime})}
finally{f.off('progress',on)}}
$('#vcgo').addEventListener('click',async function(){var pr=PG('vcprog'),m=$('#vcmsg'),o=$('#vcout'),f=$('#vcin').files[0];o.innerHTML='';$('#vcgo').disabled=true;
try{var bl=await ffRun(f,[],['-c:v','libx264','-preset','ultrafast','-crf',$('#vcq').value,'-vf','scale=-2:min('+$('#vcs').value+'\\,ih)','-c:a','aac','-b:a','96k','-movflags','+faststart'],'out.mp4','video/mp4',pr,'Compressing');
var u=URL.createObjectURL(bl);pr.hide();o.innerHTML='<video controls playsinline src="'+u+'" style="max-width:100%;border-radius:12px"></video><p>'+kb(f.size)+' to '+kb(bl.size)+'</p><p><a class="btn" download="compressed.mp4" href="'+u+'">Download MP4</a></p>';m.textContent='Done.'}
catch(e){pr.hide();m.textContent=e.message==='big'?'This video is larger than 100 MB.':'The video engine could not run on this device. Try a smaller file or a computer.'}$('#vcgo').disabled=false});
$('#vggo').addEventListener('click',async function(){var pr=PG('vgprog'),m=$('#vgmsg'),o=$('#vgout'),f=$('#vgin').files[0];o.innerHTML='';$('#vggo').disabled=true;
var ln=Math.max(1,Math.min(15,+$('#vgl').value||5)),w=$('#vgw').value;
try{var bl=await ffRun(f,['-ss',String(Math.max(0,+$('#vgs').value||0)),'-t',String(ln)],['-vf','fps='+$('#vgf').value+',scale='+w+':-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse'],'out.gif','image/gif',pr,'Making GIF');
var u=URL.createObjectURL(bl);pr.hide();o.innerHTML='<img class="cut" src="'+u+'" alt="GIF"><p>'+kb(bl.size)+'</p><p><a class="btn" download="clip.gif" href="'+u+'">Download GIF</a></p>';m.textContent='Done.'}
catch(e){pr.hide();m.textContent=e.message==='big'?'This video is larger than 100 MB.':'The video engine could not run on this device. Try a smaller file or a computer.'}$('#vggo').disabled=false});
