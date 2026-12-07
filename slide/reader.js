(function(){
var img=document.getElementById('pg'),total=+img.dataset.total,cur=1;
var cnt=document.getElementById('cnt'),bar=document.getElementById('bar'),prev=document.getElementById('prev'),next=document.getElementById('next');
function pad(n){return (n<10?'0':'')+n}
function show(n,push){
 n=Math.max(1,Math.min(total,n));cur=n;
 img.src=pad(n)+'.webp';img.alt='Slide '+n+' dari '+total;
 cnt.textContent=n+' / '+total;bar.style.width=(n/total*100)+'%';
 prev.disabled=n===1;next.disabled=n===total;
 if(push!==false){try{history.replaceState(null,'','#'+n)}catch(e){}}
 [n+1,n+2,n-1].forEach(function(k){if(k>=1&&k<=total){var p=new Image();p.src=pad(k)+'.webp'}});
}
function go(d){show(cur+d)}
prev.onclick=function(){go(-1)};next.onclick=function(){go(1)};
document.addEventListener('keydown',function(e){
 if(e.key==='ArrowRight'||e.key==='PageDown'||e.key===' '){e.preventDefault();go(1)}
 else if(e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();go(-1)}
 else if(e.key==='Home'){show(1)}else if(e.key==='End'){show(total)}
 else if(e.key==='f'||e.key==='F'){fs()}
});
var x0=null,st=document.getElementById('stage');
st.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});
st.addEventListener('touchend',function(e){if(x0===null)return;var d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>40)go(d<0?1:-1);x0=null});
function fs(){var d=document.documentElement;try{if(document.fullscreenElement){document.exitFullscreen()}else if(d.requestFullscreen){d.requestFullscreen()}}catch(e){}}
var fb=document.getElementById('fs');if(fb){if(document.documentElement.requestFullscreen){fb.onclick=fs}else{fb.hidden=true}}
var h=parseInt((location.hash||'').slice(1),10);show(isNaN(h)?1:h,false);
window.addEventListener('hashchange',function(){var h=parseInt((location.hash||'').slice(1),10);if(!isNaN(h))show(h,false)});
})();
