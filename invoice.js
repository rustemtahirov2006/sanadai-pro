(function(){
var KEY='sd-invoice',data=load(KEY)||{};data.items=data.items||[{qty:'1'}];
var form=$('#form'),paper=$('#paper');
data.doclang=data.doclang||LANG;data.date=data.date||today();data.number=data.number||'001';
function n(v){var x=parseFloat(v);return isFinite(x)&&x>0?x:0}
function money(v){return v.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
function render(){var L=DOCL[data.doclang],cur=data.currency||'USD',sub=0,rows=data.items.filter(function(i){return (i.desc||"").trim()||n(i.price)}).map(function(i){var a=n(i.qty)*n(i.price);sub+=a;return'<tr><td>'+nl(i.desc)+'</td><td class="num">'+n(i.qty)+'</td><td class="num">'+money(n(i.price))+'</td><td class="num">'+money(a)+'</td></tr>'}).join(''),
disc=sub*Math.min(100,n(data.discount))/100,tax=(sub-disc)*n(data.tax)/100,total=sub-disc+tax,
kind=L[data.kind||'inv'];
function line(k,v,c){return'<tr'+(c?' class="'+c+'"':'')+'><td>'+k+'</td><td class="num"><bdi>'+v+'</bdi></td></tr>'}
paper.className='paper inv';paper.dir=data.doclang==='ar'?'rtl':'ltr';paper.style.setProperty('--ac',data.color||'#12805C');
paper.innerHTML='<header><div>'+(data.logo?'<img class="logo" src="'+data.logo+'" alt="">':'')+'</div><div class="title"><h1>'+kind+'</h1><p>'+L.no+' <bdi>'+esc(data.number)+'</bdi></p><p>'+L.date+': <bdi>'+esc(data.date)+'</bdi></p>'+(data.due?'<p>'+L.due+': <bdi>'+esc(data.due)+'</bdi></p>':'')+'</div></header>'+
'<div class="parties"><div><h3>'+L.from+'</h3><p>'+nl(data.from)+'</p></div><div><h3>'+L.to+'</h3><p>'+nl(data.to)+'</p></div></div>'+
'<table class="lines"><thead><tr><th>'+L.desc+'</th><th class="num">'+L.qty+'</th><th class="num">'+L.price+'</th><th class="num">'+L.amt+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
'<table class="totals"><tbody>'+line(L.sub,money(sub))+(disc?line(L.disc+' ('+n(data.discount)+'%)','−'+money(disc)):'')+(tax?line(L.tax+' ('+n(data.tax)+'%)',money(tax)):'')+line(L.total,esc(cur)+' '+money(total),'grand')+'</tbody></table>'+
(data.pay?'<h3>'+L.pay+'</h3><p>'+nl(data.pay)+'</p>':'')+(data.notes?'<h3>'+L.notes+'</h3><p>'+nl(data.notes)+'</p>':'');
fitPaper()}
function change(){if(!store(KEY,data))store(KEY,Object.assign({},data,{logo:''}));render()}
bind(form,data,change);
var r=repeater($('#items'),data.items,[['desc','Description','area','full'],['qty','Quantity','num'],['price','Price','num']],change);
$('#additem').onclick=function(){r.add();data.items[data.items.length-1].qty='1';change()};
picture($('#logo'),600,function(u){data.logo=u;change()});$('#nologo').onclick=function(){data.logo='';change()};
$('#next').onclick=function(){if(!confirm(T('Start the next document? Your details stay, the client and items are cleared.')))return;var m=/^(.*?)(\d+)$/.exec(data.number||'');data.number=m?m[1]+String(+m[2]+1).padStart(m[2].length,'0'):data.number;data.to='';data.items=[{qty:'1'}];data.date=today();data.due='';store(KEY,data);location.reload()};
$('#pdf').onclick=function(){savePDF(DOCL[data.doclang][data.kind||'inv']+' '+data.number)};
$('#word').onclick=function(){saveDocx(paper,DOCL[data.doclang][data.kind||'inv']+' '+data.number,paper.dir==='rtl')};
views();render();
})();
