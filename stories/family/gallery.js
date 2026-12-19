const dialog=document.querySelector('dialog'), photo=dialog.querySelector('img');
const links=Array.from(document.querySelectorAll('figure a'));
let current=0;
function show(n){
 current=(n+links.length)%links.length;
 const a=links[current];
 photo.src=a.href;
 photo.alt=a.querySelector('img').alt;
 document.getElementById('caption').textContent=photo.alt+'　·　'+a.closest('figure').querySelector('small').textContent;
 document.getElementById('count').textContent=(current+1)+' / '+links.length;
 if(!dialog.open)dialog.showModal();
}
links.forEach((a,i)=>a.addEventListener('click',e=>{e.preventDefault();show(i)}));
document.getElementById('prev').onclick=()=>show(current-1);
document.getElementById('next').onclick=()=>show(current+1);
document.getElementById('close').onclick=()=>dialog.close();
dialog.onkeydown=e=>{if(e.key==='ArrowRight')show(current+1);if(e.key==='ArrowLeft')show(current-1)};
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
let startX;
photo.ontouchstart=e=>{startX=e.touches[0].clientX};
photo.ontouchend=e=>{const dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>50)show(current+(dx>0?-1:1))};
