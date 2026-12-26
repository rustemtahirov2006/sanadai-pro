(function(){
var paper=$('#paper'),KEY='sd-editor',saved=load(KEY)||{},nameBox=$('#docname'),state=$('#state'),range=null;
function show(html){paper.innerHTML=html||'<p><br></p>'}
show(saved.html?clean(saved.html):'');nameBox.value=saved.name||'';paper.dir=saved.dir||document.documentElement.dir||'ltr';
document.execCommand('defaultParagraphSeparator',false,'p');
var timer;function changed(){count();clearTimeout(timer);timer=setTimeout(persist,400)}
function persist(){state.textContent=store(KEY,{html:paper.innerHTML,name:nameBox.value,dir:paper.dir})?T('Saved on this device'):T('Too large to auto-save. Download a copy.')}
function count(){var t=paper.innerText.trim();$('#words').textContent=t?t.split(/\s+/).length:0}
paper.oninput=changed;nameBox.oninput=changed;window.addEventListener('pagehide',persist);
document.addEventListener('selectionchange',function(){var s=getSelection();if(s.rangeCount&&paper.contains(s.anchorNode))range=s.getRangeAt(0).cloneRange()});
function focus(){paper.focus({preventScroll:true});if(range){var s=getSelection();s.removeAllRanges();s.addRange(range)}}
function cmd(c,v){focus();document.execCommand(c,false,v);
/* some browsers leave a new list inside a paragraph */
paper.querySelectorAll('p>ul,p>ol').forEach(function(l){var p=l.parentNode,s=getSelection(),a=s.anchorNode,o=s.anchorOffset;p.before(l);if(!p.textContent.trim()&&!p.querySelector('img'))p.remove();if(a&&l.contains(a))s.collapse(a,o)});changed()}
document.querySelectorAll('.tools [data-c]').forEach(function(b){b.onmousedown=function(e){e.preventDefault()};b.onclick=function(){cmd(b.dataset.c)}});
$('#block').onchange=function(){cmd('formatBlock',this.value);this.selectedIndex=0};
$('#dir').onclick=function(){paper.dir=paper.dir==='rtl'?'ltr':'rtl';changed()};
/* tables and pictures go after the paragraph that holds the cursor */
function insertBlock(el){var n=range&&range.startContainer;while(n&&n!==paper&&n.parentNode!==paper)n=n.parentNode;var after=n&&n!==paper&&n.parentNode===paper?n:paper.lastChild;paper.insertBefore(el,after?after.nextSibling:null);var p=document.createElement('p');p.innerHTML='<br>';paper.insertBefore(p,el.nextSibling);var r=document.createRange();r.setStart(p,0);r.collapse(true);range=r;focus();changed()}
$('#table').onclick=function(){var t=document.createElement('table'),r='<tr><td><br></td><td><br></td><td><br></td></tr>';t.innerHTML='<tbody>'+r+r+r+'</tbody>';insertBlock(t)};
picture($('#image'),1200,function(u){var p=document.createElement('p'),i=new Image();i.onload=function(){insertBlock(p)};i.src=u;p.appendChild(i)});
paper.addEventListener('paste',function(e){var d=e.clipboardData,h=d&&d.getData('text/html');if(h){e.preventDefault();cmd('insertHTML',clean(h))}});
$('#replace').onclick=function(){var a=$('#find').value,b=$('#repl').value,n=0;if(!a)return;var w=document.createTreeWalker(paper,4),node;while((node=w.nextNode())){var p=node.nodeValue.split(a);if(p.length>1){n+=p.length-1;node.nodeValue=p.join(b)}}$('#found').textContent=T('Replaced')+': '+n;changed()};
$('#new').onclick=function(){if(paper.innerText.trim()&&!confirm(T('Start a new document? The current one will be cleared.')))return;show('');nameBox.value='';changed()};
$('#open').onchange=async function(){var f=this.files[0];this.value='';if(!f)return;if(paper.innerText.trim()&&!confirm(T('Replace the current document with this file?')))return;
state.textContent=T('Opening...');try{var html;
if(/\.docx$/i.test(f.name)){await lib('/vendor/mammoth.browser.min.js');html=(await mammoth.convertToHtml({arrayBuffer:await f.arrayBuffer()})).value}
else if(/\.html?$/i.test(f.name))html=await f.text();
else if(/\.(txt|md)$/i.test(f.name))html=(await f.text()).split(/\r?\n/).map(function(l){return'<p>'+(esc(l)||'<br>')+'</p>'}).join('');
else throw new Error('type');
show(clean(html));nameBox.value=f.name.replace(/\.[^.]+$/,'');changed()}catch(e){state.textContent=T('Could not open this file. Use .docx, .txt or .html.')}};
function title(){return nameBox.value||(paper.innerText.trim().split('\n')[0]||'document')}
$('#word').onclick=function(){saveDocx(paper,title(),paper.dir==='rtl').catch(function(){state.textContent=T('Could not create the file.')})};
$('#pdf').onclick=function(){savePDF(title())};
count();
})();
