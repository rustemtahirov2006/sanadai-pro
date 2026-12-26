(function(){
var KEY='sd-cv',data=load(KEY)||{};data.exp=data.exp||[{}];data.edu=data.edu||[{}];
var form=$('#form'),paper=$('#paper');
if(!data.doclang)data.doclang=LANG;
function save_(){if(!store(KEY,data))store(KEY,Object.assign({},data,{photo:''}))}
function lines(s){var a=String(s||'').split('\n').map(function(x){return x.replace(/^\s*[-•]\s*/,'').trim()}).filter(Boolean);return a.length?'<ul>'+a.map(function(x){return'<li>'+esc(x)+'</li>'}).join('')+'</ul>':''}
function list(s){return String(s||'').split(/[,\n،]/).map(function(x){return x.trim()}).filter(Boolean)}
function render(){var L=DOCL[data.doclang],t=data.style||'modern',rtl=data.doclang==='ar';
function sec(h,b){return b?'<section><h2>'+h+'</h2>'+b+'</section>':''}
function items(a){return a.filter(function(x){return x.role||x.org||x.text}).map(function(x){return'<div class="job"><h3>'+esc(x.role)+'</h3><p class="meta">'+[x.org,x.when].filter(Boolean).map(esc).join(' · ')+'</p>'+lines(x.text)+'</div>'}).join('')}
var contact=[data.email,data.phone,data.city,data.web].filter(Boolean).map(function(x){return'<p>'+esc(x)+'</p>'}).join(''),
skills=list(data.skills),langs=list(data.languages),
head=(data.photo?'<img class="photo" src="'+data.photo+'" alt="">':'')+'<h1>'+esc(data.name||T('Your name'))+'</h1><p class="role">'+esc(data.title)+'</p>',
side=sec(L.contact,contact)+sec(L.skills,skills.length?'<ul>'+skills.map(function(s){return'<li>'+esc(s)+'</li>'}).join('')+'</ul>':'')+sec(L.langs,langs.map(function(s){return'<p>'+esc(s)+'</p>'}).join('')),
main=sec(L.sum,data.summary?'<p>'+nl(data.summary)+'</p>':'')+sec(L.exp,items(data.exp))+sec(L.edu,items(data.edu));
paper.className='paper cv cv-'+t;paper.dir=rtl?'rtl':'ltr';paper.style.setProperty('--ac',data.color||'#12805C');
paper.innerHTML=t==='modern'?'<aside>'+head+side+'</aside><div class="body">'+main+'</div>':'<header>'+head+'</header><div class="body">'+main+side+'</div>';
fitPaper()}
function change(){save_();render()}
bind(form,data,change);
var a=repeater($('#exp'),data.exp,[['role','Job title'],['org','Company'],['when','Period'],['text','What you did (one point per line)','area','full']],change),
b=repeater($('#edu'),data.edu,[['role','Degree'],['org','School'],['when','Period'],['text','Details','area','full']],change);
$('#addexp').onclick=a.add;$('#addedu').onclick=b.add;
picture($('#photo'),500,function(u){data.photo=u;change()});$('#nophoto').onclick=function(){data.photo='';change()};
$('#pdf').onclick=function(){savePDF('CV '+(data.name||''))};
$('#word').onclick=function(){saveDocx(paper,'CV '+(data.name||''),paper.dir==='rtl')};
views();L10N_READY.then(function(){render()});render();
})();
