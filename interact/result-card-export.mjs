import {RESULT_ASSETS} from "./result-assets.mjs";
const WIDTH=1080, MARGIN=64, INNER=WIDTH-MARGIN*2;
const COLORS={cream:"#F7F2E9",paper:"#FFFAF2",ink:"#33312E",coffee:"#745542",sage:"#E4E9DF",apricot:"#E7B28C",line:"#CBBDA9"};
export function wrapCardText(ctx,text,width){
 const chars=typeof Intl.Segmenter==="function"?[...new Intl.Segmenter("zh-Hant",{granularity:"grapheme"}).segment(String(text))].map(v=>v.segment):Array.from(String(text));
 const lines=[];let line="";
 const closing=/[,.;:!?，。、；：！？）》」』】〉〕…♡]/,opening=/[(（「『《〈【〔]/;
 for(const char of chars){
  if(char==="\n"){lines.push(line);line="";continue;}
  if(line&&ctx.measureText(line+char).width>width){
   const previous=Array.from(line);let carry="";
   if(closing.test(char)){do{carry=previous.pop()+carry;}while(previous.length&&closing.test(Array.from(carry)[0]));}
   while(previous.length&&opening.test(previous.at(-1)))carry=previous.pop()+carry;
   if(previous.length)lines.push(previous.join(""));
   line=carry+char;
  }else line+=char;
 }
 if(line||!lines.length)lines.push(line);return lines;
}
function roundRect(ctx,x,y,w,h,r,fill){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();}
export async function renderResultCard({quiz,result,care}){
 await document.fonts.ready;await document.fonts.load("34px Huninn");
 const asset=RESULT_ASSETS["result:"+quiz.id+":"+result.id];if(!asset)throw new Error("找不到結果插畫。");
 const art=new Image();art.src=new URL(asset.src,import.meta.url).href;await art.decode();
 const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");if(!ctx)throw new Error("這個瀏覽器暫時無法產生圖片。");
 canvas.width=WIDTH;
 const commands=[];let y=76;const bodyX=MARGIN+40,bodyWidth=INNER-80;
 function text(value,{size=34,line=58,color=COLORS.ink,align="left",x=bodyX,width=bodyWidth,gap=18}={}){
  ctx.font=size+"px Huninn, 'Microsoft JhengHei', sans-serif";
  const lines=wrapCardText(ctx,value,width);
  const start=y;commands.push(c=>{c.font=size+"px Huninn, 'Microsoft JhengHei', sans-serif";c.fillStyle=color;c.textAlign=align;c.textBaseline="top";lines.forEach((v,i)=>c.fillText(v,align==="center"?WIDTH/2:x,start+i*line));});
  y+=lines.length*line+gap;
 }
 function divider(){const lineY=y;commands.push(c=>{c.save();c.strokeStyle=COLORS.line;c.lineWidth=2;c.setLineDash([7,8]);c.beginPath();c.moveTo(bodyX,lineY);c.lineTo(WIDTH-bodyX,lineY);c.stroke();c.restore();});y+=30;}
 text(quiz.title,{size:32,line:46,color:COLORS.coffee,align:"center",gap:22});divider();
 const artY=y;commands.push(c=>c.drawImage(art,(WIDTH-440)/2,artY,440,440));y+=462;
 text(result.title,{size:56,line:78,color:COLORS.ink,align:"center",gap:16});
 if(result.identity)text("身分："+result.identity,{size:29,line:45,color:COLORS.coffee,align:"center",gap:20});
 text(result.description,{gap:28});
 if(result.method){
  const top=y;y+=32;const insert=commands.length;commands.push(null);
  text(result.method,{size:38,line:62,color:COLORS.coffee,x:bodyX+30,width:bodyWidth-60,gap:18});
  for(const value of result.paragraphs||[])text(value,{size:32,line:56,x:bodyX+30,width:bodyWidth-60,gap:14});
  (result.steps||[]).forEach((value,index)=>text((result.listStyle==="bullet"?"• ":(index+1)+". ")+value,{size:32,line:56,x:bodyX+30,width:bodyWidth-60,gap:14}));
  for(const value of result.after||[])text(value,{size:32,line:56,x:bodyX+30,width:bodyWidth-60,gap:14});
  y+=18;const height=y-top;commands[insert]=c=>roundRect(c,bodyX,top,bodyWidth,height,24,COLORS.sage);y+=28;
 }
 divider();text(result.closing||quiz.closing,{size:35,line:60,color:COLORS.coffee,align:"center",gap:26});
 if(care){const top=y;y+=24;const insert=commands.length;commands.push(null);text(care,{size:30,line:52,color:COLORS.coffee,x:bodyX+26,width:bodyWidth-52,gap:16});y+=12;const height=y-top;commands[insert]=c=>roundRect(c,bodyX,top,bodyWidth,height,18,"#F3E1D5");y+=24;}
 text("Zero’s World",{size:30,line:44,color:COLORS.coffee,align:"center",gap:0});y+=64;
 if(y>8192)throw new Error("結果內容超出圖片尺寸，請稍後再試。");
 canvas.height=Math.ceil(y+30);ctx.fillStyle=COLORS.cream;ctx.fillRect(0,0,WIDTH,canvas.height);
 roundRect(ctx,MARGIN/2,24,WIDTH-MARGIN,canvas.height-48,32,COLORS.paper);
 roundRect(ctx,MARGIN/2,24,WIDTH-MARGIN,12,6,quiz.category==="fun"?COLORS.apricot:"#8A9B7D");
 commands.forEach(draw=>draw(ctx));
 const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error("圖片產生失敗，請重試。")),"image/png"));
 return {blob,width:WIDTH,height:canvas.height,filename:"zeros-world-"+quiz.id+"-result.png"};
}
