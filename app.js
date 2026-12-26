/* shared: header menu, language, cookie notice */
var $=function(s){return document.querySelector(s)};
var LANG='en';try{LANG=localStorage.getItem('lang')||'en'}catch(e){}
var LANGS={en:'English',az:'Azərbaycanca',tr:'Türkçe',ar:'العربية',ru:'Русский'};if(!LANGS[LANG])LANG='en';
function T(s){return(window.L10N&&window.L10N[s])||s}
(function(){
var menu=$('#menu'),sheet=$('#sheet'),lb=$('#lang'),ls=$('#langs');
function shut(){sheet.hidden=ls.hidden=true;menu.setAttribute('aria-expanded','false');lb.setAttribute('aria-expanded','false')}
function toggle(btn,box){var open=box.hidden;shut();box.hidden=!open;btn.setAttribute('aria-expanded',String(open))}
menu.onclick=function(e){e.stopPropagation();toggle(menu,sheet)};
lb.insertAdjacentHTML('beforeend','<b class="lc">'+LANG.toUpperCase()+'</b>');
ls.innerHTML=Object.keys(LANGS).map(function(k){return'<button type="button" data-l="'+k+'"'+(k===LANG?' class="on"':'')+'>'+LANGS[k]+(k===LANG?'<span>✓</span>':'')+'</button>'}).join('');
lb.onclick=function(e){e.stopPropagation();toggle(lb,ls)};
ls.onclick=function(e){var b=e.target.closest('[data-l]');if(!b)return;try{localStorage.setItem('lang',b.dataset.l)}catch(x){}if(b.dataset.l!==LANG)location.reload();else shut()};
document.addEventListener('click',function(e){if(!sheet.contains(e.target)&&!ls.contains(e.target))shut()});
document.addEventListener('keydown',function(e){if(e.key==='Escape')shut()});
try{if(!localStorage.getItem('ck')){var c=document.createElement('div');c.className='ck';c.innerHTML='<p><span>This site stores your drafts and settings in your browser.</span> <a href="/cookies">Learn more</a></p><button>Got it</button>';document.body.appendChild(c);c.querySelector('button').onclick=function(){try{localStorage.setItem('ck','1')}catch(e){}c.remove()}}}catch(e){}
function tr(s){var t=s.trim();if(!t)return s;var v=window.L10N[t];return v?s.replace(t,function(){return v}):s}
function walk(n){
 if(n.nodeType===3){var v=tr(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v;return}
 if(n.nodeType!==1||/^(SCRIPT|STYLE|svg|TEXTAREA)$/.test(n.nodeName)||n.hasAttribute('data-noi18n'))return;
 ['placeholder','aria-label','title'].forEach(function(a){var v=n.getAttribute(a);if(v&&window.L10N[v])n.setAttribute(a,window.L10N[v])});
 for(var c=n.firstChild;c;c=c.nextSibling)walk(c)}
function done(){document.documentElement.classList.remove('tw')}
window.L10N_READY=new Promise(function(ready){
 if(LANG==='en'){ready();return}
 var s=document.createElement('script');s.src='/lang-'+LANG+'.js?v=3';
 s.onload=function(){walk(document.body);document.title=tr(document.title);
  new MutationObserver(function(ms){ms.forEach(function(m){if(m.target.closest&&m.target.closest('[data-noi18n]'))return;m.addedNodes.forEach(function(n){if(n.parentNode&&!(n.parentNode.closest&&n.parentNode.closest('[data-noi18n]')))walk(n)})})}).observe(document.body,{childList:true,subtree:true});
  done();ready()};
 s.onerror=function(){done();ready()};document.head.appendChild(s)});
})();
