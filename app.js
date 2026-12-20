'use strict';
const $=id=>document.getElementById(id), a=$('sound'), L=window.LIB, n=L.poems.length;
const books=L.poems.concat(L.extra.map((t,i)=>({title:'原声片段 '+(i+1),author:t[0],tracks:[t],notes:[],lines:[]})));
const html=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replace(/[\ue000-\uf8ff]/g,c=>L.glyphs[c]?'<svg class="g" viewBox="0 0 16 16" aria-label="原盘字形"><path d="'+L.glyphs[c]+'"/></svg>':c);
function read(k,d){try{return JSON.parse(localStorage.getItem('tang-'+k))??d}catch{return d}}
function write(k,v){try{localStorage.setItem('tang-'+k,JSON.stringify(v))}catch{}}
const fav=new Set(read('fav',[])), tabs=['篇目','名句','收藏'];
if(L.extra.length)tabs.push('原声');
let id=read('last',0),tab=0,order=[],part=0,rate=1,loop=false,art=0,sz=0;
if(!books[id])id=0;
if(id>=n)tab=3;
const text=(k,v)=>$(k).textContent=v;
if(location.hostname==='127.0.0.1'&&location.pathname.endsWith('/tang/')){
 $('home').hidden=false;$('home').href=location.pathname.slice(0,-6);
}
text('edition',L.edition);
$('menu').onclick=()=>document.querySelector('aside').classList.toggle('show');
$('size').onclick=()=>document.documentElement.style.setProperty('--font',['','1.95rem','1.15rem'][sz=(sz+1)%3]);
function list(){
 $('tabs').innerHTML=tabs.map((s,i)=>'<button aria-pressed="'+(tab===i)+'">'+s+'</button>').join('');
 Array.from($('tabs').children).forEach((b,i)=>b.onclick=()=>{tab=i;list();$('list').scrollTop=0});
 const q=$('q').value.trim();
 const rows=(tab===1?L.quotes:books.map((p,i)=>[p.title,i]).filter(([,i])=>tab===3?i>=n:tab===2?fav.has(i):i<n))
 .filter(([s,i])=>[s,books[i].title,books[i].author,...books[i].lines].join('').includes(q));
 order=[...new Set(rows.map(r=>r[1]))];
 text('count',rows.length?rows.length+' 条 · '+order.filter(i=>books[i].tracks.length).length+' 首可听':'这里还没有匹配的内容');
 $('list').innerHTML=rows.map(([s,i])=>'<button data-i="'+i+'" aria-current="'+(i===id)+'">'+html(s)+'<small>'+html(books[i].author)+(tab===1?' · '+html(books[i].title):'')+(books[i].tracks.length?'　♫':'　仅诗文')+'</small></button>').join('');
 text('save',fav.has(id)?'已收藏':'收藏');
}
$('q').oninput=list;
$('save').onclick=()=>{fav.has(id)?fav.delete(id):fav.add(id);write('fav',[...fav]);list()};
$('list').onclick=e=>{const b=e.target.closest('button');if(b){select(+b.dataset.i,!a.paused);document.querySelector('aside').classList.remove('show')}};
function paint(){
 if(!L.gallery.length)return;
 const src='art/'+L.gallery[art];
 $('art').src=src;document.documentElement.style.setProperty('--scene','url("'+src+'")');
}
$('change').onclick=()=>{art=(art+1)%L.gallery.length;paint()};
function select(i,go=false){
 a.pause();id=i;write('last',id);list();
 $('list').querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest'});
 const p=books[id],bio=L.bios[p.author];
 text('number',id<n?'唐 诗　'+String(id+1).padStart(3,'0')+' / '+n:'原 盘 配 乐');
 for(const [k,s] of [['title',p.title],['by',p.author]])$(k).innerHTML=html(s);
 $('by').onclick=()=>{tab=0;$('q').value=p.author;list();document.querySelector('aside').classList.add('show')};
 const lines=p.lines.map((s,r)=>{
 let out='',pos=0;
 p.notes.forEach(([row,c,len],j)=>{if(row===r&&c>=pos&&len>0&&c+len<=s.length){
 out+=html(s.slice(pos,c))+'<button data-j="'+j+'">'+html(s.slice(c,c+len))+'</button>';pos=c+len}});
 return out+html(s.slice(pos))});
 let verse='';
 for(let j=0;j<lines.length;j+=2)verse+='<p>'+lines[j]+(lines[j+1]||'')+'</p>';
 $('lines').innerHTML=verse;
 $('note').hidden=true;
 $('lines').onclick=e=>{const b=e.target.closest('button');if(b){$('note').hidden=false;$('note').innerHTML=html(p.notes[b.dataset.j][3])}};
 $('note').onclick=()=>$('note').hidden=true;
 document.querySelectorAll('details').forEach(d=>d.open=false);
 $('all').hidden=!p.notes.length;$('all').querySelector('summary').textContent='注释 · '+p.notes.length;
 $('notes').innerHTML=p.notes.map(t=>'<div>'+html(t[3])+'</div>').join('');
 $('bio').hidden=!bio;$('life').innerHTML=bio?(bio[0]?'<img alt="诗人画像" src="art/'+bio[0]+'.BMP">':'')+html(bio[1]):'';
 $('painting').hidden=!L.gallery.length;art=Math.max(0,L.gallery.indexOf(p.art));paint();
 text('source',L.source);
 document.querySelector('main').scrollTop=0;
 for(const k of ['play','seek'])$(k).disabled=!p.tracks.length;
 text('caption',p.tracks.length?p.title+' · '+(id<n?L.voice:p.author):'仅诗文 · 本篇未附录音');
 part=0;a.removeAttribute('src');a.load();update();
 if(p.tracks.length)load(0,0,go);
}
const tracks=()=>books[id].tracks;
const sum=k=>tracks().slice(0,k).reduce((s,t)=>s+t[1],0);
function play(){a.play().catch(e=>{if(e.name!=='AbortError')text('caption','无法播放，请检查音频文件')})}
function load(k,t,go){
 part=k;a.src='audio/'+tracks()[k][0];a.playbackRate=rate;
 if(t)a.currentTime=t;
 if(go)play();
}
function move(dir,go){
 let i=order.indexOf(id);
 if(i<0)i=dir>0?-1:order.length;
 for(i+=dir;i>=0&&i<order.length;i+=dir){
 if(!go||books[order[i]].tracks.length){select(order[i],go);return true}}
 return false;
}
$('prev').onclick=()=>move(-1,!a.paused);
$('next').onclick=()=>move(1,!a.paused);
$('play').onclick=()=>a.paused?(a.ended?load(0,0,true):play()):a.pause();
a.onplay=()=>text('play','Ⅱ');a.onpause=()=>text('play','▶');
a.onended=()=>{if(part+1<tracks().length)load(part+1,0,true);else if(!loop||!move(1,true))text('play','▶')};
$('auto').onclick=()=>$('auto').setAttribute('aria-pressed',loop=!loop);
$('speed').onclick=()=>{rate=({1:1.25,1.25:1.5,1.5:0.75,0.75:1})[rate];a.playbackRate=rate;text('speed',rate+'×')};
function clock(t){return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')}
function update(){
 const now=sum(part)+a.currentTime,total=sum(tracks().length);
 $('seek').value=total?1000*now/total:0;text('clock',clock(now)+' / '+clock(total));
}
a.ontimeupdate=update;
$('seek').oninput=()=>{
 let t=sum(tracks().length)*$('seek').value/1000,k=0;
 while(k<tracks().length-1&&t>=tracks()[k][1])t-=tracks()[k++][1];
 if(k===part)a.currentTime=t;else load(k,t,!a.paused);
};
select(id);
