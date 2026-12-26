/* shared by the four document tools */
function store(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}
function load(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function nl(s){return (esc(s).replace(/\n/g,'<br>')).replace(/\+\d[\d ()-]{5,}\d/g,'\u2066$&\u2069')}
function download(blob,name){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},4000)}
function fileName(s){return(String(s||'').replace(/[\\/:*?"<>|]+/g,' ').trim()||'document').slice(0,60)}
var LIBS={};function lib(u){return LIBS[u]||(LIBS[u]=new Promise(function(ok,no){var s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=function(){delete LIBS[u];no()};document.head.appendChild(s)}))}

/* A4 preview that always fits the screen width */
function fitPaper(){var p=$('.paper'),h=$('.stage');if(!p||!h||!h.clientWidth)return;p.style.zoom=Math.min(1,(h.clientWidth-16)/794)}
window.addEventListener('resize',fitPaper);
function views(){var w=$('.work');if(!w)return;document.querySelectorAll('.seg button').forEach(function(b){b.onclick=function(){w.dataset.view=b.dataset.v;document.querySelectorAll('.seg button').forEach(function(x){x.classList.toggle('on',x===b)});fitPaper();window.scrollTo(0,0)}})}

/* PDF: the browser's own print engine gives sharp, selectable text in every script */
function savePDF(name){var old=document.title;document.title=fileName(name);var back=function(){document.title=old;window.removeEventListener('afterprint',back)};window.addEventListener('afterprint',back);window.print()}

/* keep only safe formatting from opened or pasted files */
function clean(html){var src=new DOMParser().parseFromString(html,'text/html').body,out=document.createElement('div'),
ok=/^(P|H1|H2|H3|UL|OL|LI|B|STRONG|I|EM|U|S|BR|TABLE|TBODY|THEAD|TR|TD|TH|IMG|DIV|A|SUP|SUB|HR)$/;
(function copy(from,to){from.childNodes.forEach(function(n){
 if(n.nodeType===3){to.appendChild(document.createTextNode(n.nodeValue));return}
 if(n.nodeType!==1||/^(SCRIPT|STYLE|IFRAME|OBJECT|TEMPLATE|SVG|MATH)$/i.test(n.nodeName))return;
 if(!ok.test(n.nodeName)){copy(n,to);return}
 var e=document.createElement(n.nodeName);
 if(n.nodeName==='IMG'){var s=n.getAttribute('src')||'';if(!/^data:image\/(png|jpe?g|gif|webp);base64,/i.test(s))return;e.src=s}
 if(n.nodeName==='A'){var h=n.getAttribute('href')||'';if(/^(https?:|mailto:)/i.test(h))e.href=h}
 if(n.style&&/^(left|right|center|justify)$/.test(n.style.textAlign))e.style.textAlign=n.style.textAlign;
 ['colspan','rowspan'].forEach(function(a){var v=+n.getAttribute(a);if(v>1)e.setAttribute(a,v)});
 copy(n,e);to.appendChild(e)})})(src,out);
return out.innerHTML}

/* Word (.docx) writer: headings, text styles, lists, tables, alignment, pictures, right-to-left */
async function saveDocx(root,name,rtl){
await lib('/vendor/jszip.min.js');
var x=function(s){return esc(s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,''))},pics=[],links=0;
function run(text,f){var p=(f.b?'<w:b/><w:bCs/>':'')+(f.i?'<w:i/><w:iCs/>':'')+(f.u?'<w:u w:val="single"/>':'')+(f.s?'<w:strike/>':'')+(rtl?'<w:rtl/>':'');return'<w:r>'+(p?'<w:rPr>'+p+'</w:rPr>':'')+'<w:t xml:space="preserve">'+x(text)+'</w:t></w:r>'}
function pic(img){var m=/^data:image\/(png|jpeg|jpg|gif);base64,(.*)$/i.exec(img.src);if(!m||!img.naturalWidth)return'';var ext=m[1].toLowerCase().replace('jpeg','jpg'),n=pics.push({ext:ext,data:m[2]}),w=Math.min(img.width||img.naturalWidth,600),h=w*img.naturalHeight/img.naturalWidth,cx=Math.round(w*9525),cy=Math.round(h*9525);
return'<w:r><w:drawing><wp:inline><wp:extent cx="'+cx+'" cy="'+cy+'"/><wp:docPr id="'+n+'" name="p'+n+'"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="'+n+'" name="p'+n+'"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="img'+n+'"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+cx+'" cy="'+cy+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>'}
function inline(n,f){if(n.nodeType===3){var t=n.nodeValue.replace(/\s+/g,' ');return t?run(t,f):''}if(n.nodeType!==1)return'';var k=n.nodeName;if(k==='BR')return'<w:r><w:br/></w:r>';if(k==='IMG')return pic(n);
var g=Object.assign({},f),st=getComputedStyle(n);if(k==='B'||k==='STRONG'||+st.fontWeight>=600)g.b=1;if(k==='I'||k==='EM'||st.fontStyle==='italic')g.i=1;if(k==='U'||/underline/.test(st.textDecorationLine))g.u=1;if(k==='S'||k==='STRIKE')g.s=1;
return Array.from(n.childNodes).map(function(c){return inline(c,g)}).join('')}
function para(runs,style,el,num){var al=el&&el.nodeType===1?getComputedStyle(el).textAlign:'',jc=al==='center'?'center':al==='justify'?'both':al===(rtl?'left':'right')?'end':'';
var p=(style?'<w:pStyle w:val="'+style+'"/>':'')+(num?'<w:numPr><w:ilvl w:val="0"/><w:numId w:val="'+num+'"/></w:numPr>':'')+(rtl?'<w:bidi/>':'')+(jc?'<w:jc w:val="'+jc+'"/>':'');return'<w:p>'+(p?'<w:pPr>'+p+'</w:pPr>':'')+runs+'</w:p>'}
var BLOCK=/^(DIV|P|H1|H2|H3|UL|OL|LI|TABLE|HR|HEADER|SECTION|ASIDE|FOOTER|MAIN)$/;
function blocks(el){var out='',buf='';function flush(){if(buf.replace(/<w:t xml:space="preserve"> <\/w:t>/g,'').match(/<w:(t |br|drawing)/))out+=para(buf,'',el);buf=''}
el.childNodes.forEach(function(n){if(n.nodeType===1&&n.hidden)return;
 if(n.nodeType===1&&(BLOCK.test(n.nodeName)||/flex|grid|block/.test(getComputedStyle(n).display))&&n.nodeName!=='IMG'){flush();var k=n.nodeName;
  if(/^H[123]$/.test(k))out+=para(inline(n,{}),'Heading'+k[1],n);
  else if(k==='UL'||k==='OL')Array.from(n.children).forEach(function(li){out+=para(inline(li,{}),'',li,k==='UL'?1:2)});
  else if(k==='TABLE'){var border=getComputedStyle(n).getPropertyValue('--plain')?'nil':'single';out+='<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/>'+(rtl?'<w:bidiVisual/>':'')+'<w:tblBorders>'+['top','left','bottom','right','insideH','insideV'].map(function(s){return'<w:'+s+' w:val="'+border+'" w:sz="4" w:color="BBBBBB"/>'}).join('')+'</w:tblBorders></w:tblPr>'+Array.from(n.rows).map(function(r){return'<w:tr>'+Array.from(r.cells).map(function(c){return'<w:tc><w:tcPr>'+(c.colSpan>1?'<w:gridSpan w:val="'+c.colSpan+'"/>':'')+'</w:tcPr>'+para(inline(c,{}),'',c)+'</w:tc>'}).join('')+'</w:tr>'}).join('')+'</w:tbl><w:p/>'}
  else if(k==='HR')out+='<w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="6" w:color="BBBBBB"/></w:pBdr></w:pPr></w:p>';
  else if(Array.from(n.children).some(function(c){return BLOCK.test(c.nodeName)||getComputedStyle(c).display==='block'}))out+=blocks(n);
  else out+=para(inline(n,{}),'',n)}
 else buf+=inline(n,{})});flush();return out}
var W='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"',H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
var body=blocks(root),z=new JSZip(),R='http://schemas.openxmlformats.org/officeDocument/2006/relationships/';
z.file('[Content_Types].xml',H+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpg" ContentType="image/jpeg"/><Default Extension="gif" ContentType="image/gif"/>'+['document.main','styles','numbering'].map(function(p){return'<Override PartName="/word/'+p.split('.')[0]+'.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.'+p+'+xml"/>'}).join('')+'</Types>');
z.file('_rels/.rels',H+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r1" Type="'+R+'officeDocument" Target="word/document.xml"/></Relationships>');
z.file('word/_rels/document.xml.rels',H+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="st" Type="'+R+'styles" Target="styles.xml"/><Relationship Id="nu" Type="'+R+'numbering" Target="numbering.xml"/>'+pics.map(function(p,i){return'<Relationship Id="img'+(i+1)+'" Type="'+R+'image" Target="media/'+(i+1)+'.'+p.ext+'"/>'}).join('')+'</Relationships>');
pics.forEach(function(p,i){z.file('word/media/'+(i+1)+'.'+p.ext,p.data,{base64:true})});
z.file('word/styles.xml',H+'<w:styles '+W+'><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Arial"/><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="140" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>'+[[1,34],[2,28],[3,24]].map(function(h){return'<w:style w:type="paragraph" w:styleId="Heading'+h[0]+'"><w:name w:val="heading '+h[0]+'"/><w:qFormat/><w:pPr><w:keepNext/><w:outlineLvl w:val="'+(h[0]-1)+'"/></w:pPr><w:rPr><w:b/><w:bCs/><w:sz w:val="'+h[1]+'"/><w:szCs w:val="'+h[1]+'"/></w:rPr></w:style>'}).join('')+'</w:styles>');
z.file('word/numbering.xml',H+'<w:numbering '+W+'>'+[['bullet','•'],['decimal','%1.']].map(function(n,i){return'<w:abstractNum w:abstractNumId="'+i+'"><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="'+n[0]+'"/><w:lvlText w:val="'+n[1]+'"/><w:pPr><w:ind w:left="720" w:hanging="360"/></w:pPr></w:lvl></w:abstractNum>'}).join('')+'<w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num><w:num w:numId="2"><w:abstractNumId w:val="1"/></w:num></w:numbering>');
z.file('word/document.xml',H+'<w:document '+W+'><w:body>'+body+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134"/></w:sectPr></w:body></w:document>');
download(await z.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}),fileName(name)+'.docx')}

/* form helpers */
function bind(form,data,onchange){form.querySelectorAll('[data-k]').forEach(function(e){var k=e.dataset.k;if(data[k]!=null)e.value=data[k];else data[k]=e.value;e.oninput=e.onchange=function(){data[k]=e.value;onchange()}})}
function repeater(box,list,fields,onchange){function draw(){box.innerHTML='';list.forEach(function(item,i){var d=document.createElement('div');d.className='item';fields.forEach(function(f){var l=document.createElement('label'),e=document.createElement(f[2]==='area'?'textarea':'input');l.textContent=T(f[1]);if(f[2]==='num'){e.type='number';e.min=0;e.step='any'}e.value=item[f[0]]||'';e.oninput=function(){item[f[0]]=e.value;onchange()};l.appendChild(e);if(f[3])l.className=f[3];d.appendChild(l)});var r=document.createElement('button');r.type='button';r.className='link';r.textContent=T('Remove');r.onclick=function(){list.splice(i,1);draw();onchange()};d.appendChild(r);box.appendChild(d)})}draw();return{add:function(){list.push({});draw();onchange()}}}
/* a picture chosen by the user, scaled down so drafts stay small */
function picture(input,max,done){input.onchange=function(){var f=input.files[0];if(!f)return;var r=new FileReader();r.onload=function(){var i=new Image();i.onload=function(){var k=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);var x=c.getContext('2d');x.drawImage(i,0,0,c.width,c.height);done(c.toDataURL(/png|gif|webp/.test(f.type)?'image/png':'image/jpeg',.9))};i.src=r.result};r.readAsDataURL(f);input.value=''}}
/* wording used inside the generated documents */
var DOCL={en:{inv:'Invoice',quo:'Quote',rec:'Receipt',no:'No.',date:'Date',due:'Due date',from:'From',to:'Bill to',desc:'Description',qty:'Qty',price:'Price',amt:'Amount',sub:'Subtotal',disc:'Discount',tax:'Tax',total:'Total',notes:'Notes',pay:'Payment details',sum:'Profile',exp:'Experience',edu:'Education',skills:'Skills',langs:'Languages',contact:'Contact'},
az:{inv:'Faktura',quo:'Qiymət təklifi',rec:'Qəbz',no:'№',date:'Tarix',due:'Son ödəniş tarixi',from:'Göndərən',to:'Alıcı',desc:'Təsvir',qty:'Say',price:'Qiymət',amt:'Məbləğ',sub:'Ara cəm',disc:'Endirim',tax:'Vergi',total:'Cəmi',notes:'Qeydlər',pay:'Ödəniş rekvizitləri',sum:'Haqqımda',exp:'İş təcrübəsi',edu:'Təhsil',skills:'Bacarıqlar',langs:'Dillər',contact:'Əlaqə'},
tr:{inv:'Fatura',quo:'Fiyat teklifi',rec:'Makbuz',no:'No.',date:'Tarih',due:'Vade tarihi',from:'Gönderen',to:'Alıcı',desc:'Açıklama',qty:'Adet',price:'Fiyat',amt:'Tutar',sub:'Ara toplam',disc:'İndirim',tax:'Vergi',total:'Toplam',notes:'Notlar',pay:'Ödeme bilgileri',sum:'Profil',exp:'Deneyim',edu:'Eğitim',skills:'Beceriler',langs:'Diller',contact:'İletişim'},
ru:{inv:'Счёт',quo:'Коммерческое предложение',rec:'Квитанция',no:'№',date:'Дата',due:'Оплатить до',from:'От кого',to:'Кому',desc:'Описание',qty:'Кол-во',price:'Цена',amt:'Сумма',sub:'Подытог',disc:'Скидка',tax:'Налог',total:'Итого',notes:'Примечания',pay:'Реквизиты для оплаты',sum:'О себе',exp:'Опыт работы',edu:'Образование',skills:'Навыки',langs:'Языки',contact:'Контакты'},
ar:{inv:'فاتورة',quo:'عرض سعر',rec:'إيصال',no:'رقم',date:'التاريخ',due:'تاريخ الاستحقاق',from:'من',to:'إلى',desc:'الوصف',qty:'الكمية',price:'السعر',amt:'المبلغ',sub:'المجموع الفرعي',disc:'الخصم',tax:'الضريبة',total:'الإجمالي',notes:'ملاحظات',pay:'بيانات الدفع',sum:'نبذة',exp:'الخبرات',edu:'التعليم',skills:'المهارات',langs:'اللغات',contact:'التواصل'}};
function today(){var d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)}
