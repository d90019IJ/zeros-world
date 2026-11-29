import {renderResultCard} from "./result-card-export.mjs";
import {FeedbackSubmission} from "./feedback.mjs";
import {trackInteraction} from "./interaction-events.mjs";
const runs=new WeakMap();
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
function btn(text,action,secondary=false){const n=el("button","play-button"+(secondary?" secondary":""),text);n.type="button";n.addEventListener("click",action);return n;}
function dialog(title,trigger){
 const node=el("dialog","feature-dialog"),heading=el("h2","",title),body=el("div","feature-dialog-body"),close=btn("關閉",()=>node.close(),true);
 heading.id="feature-dialog-title";node.setAttribute("aria-labelledby",heading.id);node.append(heading,body,close);document.body.append(node);
 node.addEventListener("close",()=>{node.remove();trigger?.focus();});node.showModal();return {node,body};
}
export function socialLinks(config){
 const hosts={instagram:["instagram.com"],threads:["threads.com","threads.net"],line:["line.me","lin.ee"]};
 return (config?.socials||[]).flatMap(s=>{const platform=String(s.name).trim().toLowerCase();try{const u=new URL(s.url);if(u.protocol!=="https:"||u.username||u.password||!hosts[platform]?.some(h=>u.hostname===h||u.hostname.endsWith("."+h)))return [];return [{name:s.name,platform,url:s.url,note:s.note}];}catch{return [];}});
}
export function makeResultFeatures({session,result,care,announce}){
 const quiz=session.quiz,signature=session.answers.join("");
 let versions=runs.get(session);if(!versions){versions=new Map();runs.set(session,versions);}
 let state=versions.get(signature);if(!state){state={feedback:new FeedbackSubmission(quiz,session.answers)};versions.set(signature,state);}
 const controls=el("div","play-result-controls");
 const save=btn("收藏我的結果卡",async()=>{
  if(save.disabled)return;save.disabled=true;announce("正在製作你的結果卡圖片。");
  try{
   const exported=await renderResultCard({quiz,result,care}),url=URL.createObjectURL(exported.blob);
   const modal=dialog("收藏我的結果卡",save),image=el("img","saved-card-preview");image.src=url;image.alt=quiz.title+"："+result.title+"，完整結果卡";
   const hint=el("p","feature-note","圖片已準備好。若下載沒有開始，可以開啟圖片，再長按或另存圖片。");
   const download=el("a","play-button","下載 PNG 圖片");download.href=url;download.download=exported.filename;
   const open=el("a","play-button secondary","開啟圖片另存");open.href=url;open.target="_blank";open.rel="noopener";
   const links=el("div","feature-actions");links.append(download,open);modal.body.append(hint,image,links);
   modal.node.addEventListener("close",()=>URL.revokeObjectURL(url),{once:true});
   if("download" in download)download.click();
   trackInteraction("result_card_save",{quiz_id:quiz.id,category:quiz.category});announce("結果卡圖片已準備好。");
  }catch(error){announce("圖片暫時無法產生，請重試。");const modal=dialog("圖片尚未完成",save);modal.body.append(el("p","feature-note",error.message));}
  finally{save.disabled=false;}
 });
 const connect=btn("找 Zero 聊聊",()=>{
  const modal=dialog("找 Zero 聊聊",connect),links=socialLinks(window.ZERO_CONFIG);
  if(!links.length)modal.body.append(el("p","feature-note","目前尚未設定社群連結。"));
  for(const social of links){const a=el("a","play-button secondary",social.name+" ↗");a.href=social.url;a.target="_blank";a.rel="noopener noreferrer";a.setAttribute("data-social-platform",social.platform);a.setAttribute("data-link-location","quiz_result_connect");modal.body.append(a);}
 });
 controls.append(save,connect);
 const share=el("section","feedback-section");share.setAttribute("aria-labelledby","feedback-title");
 const title=el("h2","","也送 Zero 一份小禮物吧！♡");title.id="feedback-title";
 const copy=el("p","","如果你願意，可以匿名分享這次的答案給我，讓我更了解大家的想法，也為未來的互動增加一些新靈感。");
 const label=el("label","feedback-consent"),checkbox=el("input");checkbox.type="checkbox";checkbox.checked=false;
 label.append(checkbox,el("span","","我願意匿名分享本次答案及結果。"));
 const status=el("p","feature-note");status.setAttribute("role","status");status.setAttribute("aria-live","polite");
 const submit=btn("送出我的小禮物 ♡",async()=>{
  if(!checkbox.checked||submit.disabled)return;
  submit.disabled=true;checkbox.disabled=true;status.textContent="正在送出，確認寫入後會通知你。";
  try{
   await state.feedback.submit(checkbox.checked);
   if(!state.reported){state.reported=true;trackInteraction("quiz_feedback_submit",{quiz_id:quiz.id,category:quiz.category});}
   status.textContent="小禮物已送達，謝謝你的分享！♡";submit.textContent="已送出，謝謝你 ♡";
  }catch(error){status.textContent=error.message+" 你的結果卡與其他功能仍可正常使用。";checkbox.disabled=false;submit.disabled=!checkbox.checked;}
 });
 function refresh(){submit.disabled=!checkbox.checked||!state.feedback.available||state.feedback.sent||Boolean(state.feedback.pending);}
 checkbox.addEventListener("change",refresh);
 if(state.feedback.sent){status.textContent="這次的小禮物已送達，謝謝你！♡";checkbox.disabled=true;submit.textContent="已送出，謝謝你 ♡";}
 else if(!state.feedback.available)status.textContent="匿名分享連線準備中；你仍可收藏結果卡、找 Zero 聊聊或再玩一個。";
 if(state.feedback.pending){checkbox.disabled=true;status.textContent="正在確認剛才的分享，請稍候。";state.feedback.pending.then(()=>{status.textContent="小禮物已送達，謝謝你的分享！♡";submit.textContent="已送出，謝謝你 ♡";refresh();}).catch(()=>{checkbox.disabled=false;status.textContent="剛才的分享尚未取得寫入確認，可以勾選後重試。";refresh();});}
 refresh();share.append(title,copy,label,submit,status,el("p","feature-note","完全自由，不需要留下姓名或聯絡資料。"));
 const privacy=el("a","text-link feature-note","了解匿名分享與隱私說明");privacy.href="../privacy.html#quiz-feedback";privacy.target="_blank";privacy.rel="noopener";share.append(privacy);
 return {controls,share};
}
