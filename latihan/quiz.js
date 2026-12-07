(function(){
var DATA=window.SOAL||[],ROOT=document.getElementById('app'),M=ROOT.dataset;
var CSSP='border-radius|background-color|justify-content|align-items|flex-direction|flex-wrap|font-size|font-family|font-weight|text-decoration|text-align|list-style|max-width|min-width|margin-bottom|margin-top|box-sizing|border-color|line-height|object-fit|text-transform';
var TOK=new RegExp('(</?[A-Za-z][^>]*>|[A-Za-z_]\\w*(?:\\.[A-Za-z_]\\w*)+(?:\\([^)]*\\))?|[A-Za-z_]\\w*\\([^)]*\\)|\\b(?:'+CSSP+')\\b|#[0-9a-fA-F]{6}\\b|\\b\\d+px\\b|(?:===|==|!=|>=|<=)\\s?[\\w.\x22\x27-]+)','g');
function el(t,c,txt){var e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e}
function fmt(parent,text){
 var last=0,m;TOK.lastIndex=0;
 while((m=TOK.exec(text))){
  if(m.index>last)parent.appendChild(document.createTextNode(text.slice(last,m.index)));
  parent.appendChild(el('code',null,m[0]));last=m.index+m[0].length;
 }
 if(last<text.length)parent.appendChild(document.createTextNode(text.slice(last)));
}
function looksCode(o){
 if(o.split(/\s+/).length>=5)return false;
 return /[=(){}<>;\[\]]/.test(o)||/^[A-Za-z_]\w*(\.\w+)+/.test(o)||/^[.#][\w-]+/.test(o)||/^[\w-]+:\s/.test(o);
}
function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}
function qBody(q,box){
 q.b.forEach(function(b){
  if(b.t==='c'){var p=el('pre');p.appendChild(el('code',null,b.s));p.firstChild.style.cssText='background:none;border:0;padding:0;color:inherit;font-size:inherit;white-space:pre';box.appendChild(p)}
  else{var p=el('p','qtext');fmt(p,b.s);box.appendChild(p)}
 });
}
var play=[],idx=0,right=0,wrong=[],locked=false,sel=[];
function clear(){ROOT.textContent=''}
function start(){
 clear();var c=el('div','card start');
 c.appendChild(el('h1',null,'Latihan '+M.code+': '+M.title));
 c.appendChild(el('p','muted',DATA.length+' soal pilihan ganda dengan pembahasan di setiap soal.'));
 var ul=el('ul');['Urutan soal dan pilihan jawaban diacak setiap kali main.','Tanpa timer, tanpa login, boleh diulang sebanyak yang kamu mau.','Jawab dulu, lalu baca pembahasannya.'].forEach(function(s){ul.appendChild(el('li',null,s))});
 c.appendChild(ul);
 var r=el('div','row');
 var b1=el('button','btn main','Mulai ('+DATA.length+' soal)');b1.onclick=function(){begin(DATA.length)};r.appendChild(b1);
 if(DATA.length>12){var b2=el('button','btn','10 soal acak');b2.onclick=function(){begin(10)};r.appendChild(b2)}
 if(M.slide){var a=el('a','btn','Lihat slide dulu');a.href=M.slide;r.appendChild(a)}
 c.appendChild(r);ROOT.appendChild(c);
}
function begin(n,list){
 play=list||shuf(DATA).slice(0,n);
 play=play.map(function(q){var order=shuf(q.o.map(function(_,i){return i}));return {b:q.b,m:q.m,e:q.e,o:order.map(function(i){return q.o[i]}),a:order.map(function(i,k){return q.a.indexOf(i)>-1?k:-1}).filter(function(k){return k>-1}),orig:q}});
 idx=0;right=0;wrong=[];show();
}
function show(){
 clear();locked=false;sel=[];var q=play[idx];
 var top=el('div','top');var s=el('span','grow','Soal '+(idx+1)+' dari '+play.length);top.appendChild(s);
 top.appendChild(el('span','chip','Benar '+right));ROOT.appendChild(top);
 var pr=el('div','prog');var pi=el('i');pr.appendChild(pi);ROOT.appendChild(pr);
 requestAnimationFrame(function(){pi.style.width=(idx/play.length*100)+'%'});
 var card=el('div','card q');qBody(q,card);
 if(q.m)card.appendChild(el('p','hint','Pilih semua jawaban yang benar, lalu tekan Periksa.'));
 var ul=el('ul','opts');
 q.o.forEach(function(o,i){
  var li=el('li');var b=el('button','opt'+(looksCode(o)?' codeopt':''));b.type='button';
  b.appendChild(el('span','k',String.fromCharCode(65+i)));var t=el('span','t');
  if(looksCode(o))t.textContent=o;else fmt(t,o);b.appendChild(t);
  b.onclick=function(){pick(i)};li.appendChild(b);ul.appendChild(li);
 });
 card.appendChild(ul);
 var act=el('div','row');var chk=el('button','btn main','Periksa');chk.id='chk';chk.disabled=true;chk.style.display=q.m?'':'none';chk.onclick=check;act.appendChild(chk);
 if(q.m)card.appendChild(act);
 var fb=el('div');fb.id='fb';fb.setAttribute('aria-live','polite');card.appendChild(fb);
 ROOT.appendChild(card);
}
function btns(){return ROOT.querySelectorAll('.opt')}
function pick(i){
 if(locked)return;var q=play[idx];
 if(!q.m){sel=[i];check();return}
 var k=sel.indexOf(i);if(k>-1)sel.splice(k,1);else sel.push(i);
 btns().forEach(function(b,j){b.classList.toggle('sel',sel.indexOf(j)>-1)});
 document.getElementById('chk').disabled=!sel.length;
}
function check(){
 if(locked)return;locked=true;var q=play[idx];
 var ok=sel.length===q.a.length&&sel.every(function(i){return q.a.indexOf(i)>-1});
 btns().forEach(function(b,j){b.disabled=true;b.classList.remove('sel');
  var isA=q.a.indexOf(j)>-1,isS=sel.indexOf(j)>-1;
  if(isA)b.classList.add('ok');else if(isS)b.classList.add('bad');else b.classList.add('dim');
  var k=b.querySelector('.k');if(isA)k.textContent='✓';else if(isS)k.textContent='✕';
 });
 var chk=document.getElementById('chk');if(chk)chk.style.display='none';
 if(ok)right++;else wrong.push(q.orig);
 var fb=document.getElementById('fb');fb.className='fb '+(ok?'ok':'bad');fb.textContent='';
 fb.appendChild(el('h2',null,ok?'Tepat!':(q.m&&sel.some(function(i){return q.a.indexOf(i)>-1})?'Belum lengkap':'Belum tepat')));
 if(!ok&&!q.m){var ca=el('p');ca.appendChild(document.createTextNode('Jawaban yang benar: '));var s=el('strong');var lt=q.o[q.a[0]];if(looksCode(lt))s.textContent=lt;else fmt(s,lt);ca.appendChild(s);ca.style.marginBottom='8px';fb.appendChild(ca)}
 if(!ok&&q.m){var ca2=el('p',null,'Yang benar: '+q.a.map(function(i){return String.fromCharCode(65+i)}).join(', '));ca2.style.marginBottom='8px';fb.appendChild(ca2)}
 if(q.e){fb.appendChild(el('div','lbl','Pembahasan'));var p=el('p');fmt(p,q.e);fb.appendChild(p)}
 var r=el('div','row');var nx=el('button','btn main',idx+1<play.length?'Soal berikutnya':'Lihat hasil');nx.id='nx';nx.onclick=next;r.appendChild(nx);fb.appendChild(r);
 nx.focus({preventScroll:true});fb.scrollIntoView({block:'nearest',behavior:'smooth'});
 var chip=ROOT.querySelector('.chip');if(chip)chip.textContent='Benar '+right;
 ROOT.querySelector('.prog i').style.width=((idx+1)/play.length*100)+'%';
}
function next(){idx++;if(idx<play.length){show();window.scrollTo({top:0,behavior:'smooth'})}else result()}
function result(){
 clear();var n=play.length,pct=Math.round(right/n*100);
 var c=el('div','card res');c.appendChild(el('h1',null,'Selesai'));
 var NS='http://www.w3.org/2000/svg',R=70,C=2*Math.PI*R;
 var svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 170 170');svg.setAttribute('class','ring');svg.setAttribute('role','img');svg.setAttribute('aria-label','Skor '+right+' dari '+n);
 function ci(cls){var e=document.createElementNS(NS,'circle');e.setAttribute('cx',85);e.setAttribute('cy',85);e.setAttribute('r',R);e.setAttribute('fill','none');e.setAttribute('stroke-width',12);e.setAttribute('class',cls);return e}
 var bg=ci('bg'),fg=ci('fg');fg.setAttribute('transform','rotate(-90 85 85)');fg.style.strokeDasharray=C;fg.style.strokeDashoffset=C;svg.appendChild(bg);svg.appendChild(fg);
 var t1=document.createElementNS(NS,'text');t1.setAttribute('x',85);t1.setAttribute('y',92);t1.setAttribute('text-anchor','middle');t1.textContent=right+'/'+n;
 var t2=document.createElementNS(NS,'text');t2.setAttribute('x',85);t2.setAttribute('y',114);t2.setAttribute('text-anchor','middle');t2.setAttribute('class','s');t2.textContent=pct+'% benar';
 svg.appendChild(t1);svg.appendChild(t2);c.appendChild(svg);
 requestAnimationFrame(function(){requestAnimationFrame(function(){fg.style.strokeDashoffset=C*(1-right/n)})});
 var msg=pct===100?'Sempurna. Semua jawabanmu tepat.':pct>=80?'Bagus sekali. Tinggal sedikit lagi.':pct>=60?'Lumayan. Baca pembahasan soal yang salah, lalu coba lagi.':'Belum kuat, tidak apa-apa. Buka slide-nya lagi, lalu ulangi latihan ini.';
 c.appendChild(el('p','muted',msg));
 var r=el('div','row');r.style.justifyContent='center';
 if(wrong.length){var bw=el('button','btn main','Ulangi '+wrong.length+' soal yang salah');bw.onclick=function(){begin(0,shuf(wrong))};r.appendChild(bw)}
 var ba=el('button','btn'+(wrong.length?'':' main'),'Main lagi (acak baru)');ba.onclick=start;r.appendChild(ba);
 if(M.slide){var a=el('a','btn','Buka slide');a.href=M.slide;r.appendChild(a)}
 var h=el('a','btn','Pusat Materi');h.href=M.home;r.appendChild(h);
 c.appendChild(r);
 if(wrong.length){
  var rv=el('div','review');rv.appendChild(el('h2',null,'Soal yang perlu diulang'));
  wrong.forEach(function(q){
   var it=el('div','ri');qBody(q,it);
   var a=el('div','a');a.appendChild(el('b',null,'Jawaban benar: '));var good=el('span','good');good.textContent=q.a.map(function(i){return q.o[i]}).join(' | ');a.appendChild(good);it.appendChild(a);
   if(q.e){var p=el('p','muted');p.style.margin='6px 0 0';p.style.fontSize='.9rem';fmt(p,q.e);it.appendChild(p)}
   rv.appendChild(it);
  });
  c.appendChild(rv);
 }
 ROOT.appendChild(c);window.scrollTo({top:0});
}
document.addEventListener('keydown',function(e){
 if(!play.length||!ROOT.querySelector('.q'))return;
 if(e.key==='Enter'){var nx=document.getElementById('nx');if(nx){return}var ck=document.getElementById('chk');if(ck&&!ck.disabled&&ck.style.display!=='none'){e.preventDefault();check()}return}
 var n=parseInt(e.key,10);if(n>=1&&n<=9&&!locked){var q=play[idx];if(n<=q.o.length)pick(n-1)}
});
start();
})();
