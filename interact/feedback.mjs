import {calculateResult,validateAnswers} from "./engine.mjs";
import {INTERACTION_SETTINGS} from "./settings.mjs";
export function validEndpoint(value){
 try{const u=new URL(value);return u.protocol==="https:"&&u.hostname==="script.google.com"&&/^\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(u.pathname)&&!u.search&&!u.hash&&!u.username&&!u.password;}catch{return false;}
}
export class FeedbackSubmission{
 constructor(quiz,answers,options={}){
  validateAnswers(quiz,answers);this.quiz=quiz;this.answers=[...answers];
  this.endpoint=options.endpoint??INTERACTION_SETTINGS.feedbackEndpoint;this.fetcher=options.fetcher??globalThis.fetch?.bind(globalThis);
  this.timeout=options.timeout??INTERACTION_SETTINGS.requestTimeoutMs;
  this.id=null;this.pending=null;this.sent=false;
 }
 get available(){return validEndpoint(this.endpoint);}
 async submit(consent){
  if(consent!==true)throw new Error("請先勾選同意匿名分享。");
  if(this.sent)return {ok:true,duplicate:true,submission_id:this.id};
  if(this.pending)return this.pending;
  if(!this.available||!this.fetcher)throw new Error("匿名分享連線尚未設定，其他功能仍可正常使用。");
  this.id??=crypto.randomUUID();
  const {result}=calculateResult(this.quiz,this.answers);
  const payload={quiz_id:this.quiz.id,quiz_version:this.quiz.version,answers:[...this.answers],result_id:result.id,consent:true,consent_version:INTERACTION_SETTINGS.consentVersion,submission_id:this.id};
  const request=(async()=>{
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),this.timeout);
   try{
    const response=await this.fetcher(this.endpoint,{method:"POST",mode:"cors",credentials:"omit",redirect:"follow",referrerPolicy:"no-referrer",headers:{"Content-Type":"text/plain;charset=UTF-8"},body:JSON.stringify(payload),signal:controller.signal});
    if(!response.ok||response.type==="opaque")throw new Error("尚未取得寫入確認，請稍後重試。");
    const ack=await response.json();
    if(ack?.ok!==true||ack.submission_id!==this.id)throw new Error(ack?.code==="RATE_LIMIT"?"目前分享的人較多，請稍後再試。":"尚未確認寫入成功，請稍後重試。");
    this.sent=true;return {ok:true,duplicate:Boolean(ack.duplicate),submission_id:this.id};
   }catch(error){if(error.name==="AbortError")throw new Error("連線逾時，尚未取得寫入確認。重試會沿用同一次提交，不會重複新增。");if(error instanceof TypeError||error instanceof SyntaxError)throw new Error("目前無法確認回覆是否送達，請稍後重試。");throw error;}
   finally{clearTimeout(timer);}
  })();
  this.pending=request;
  try{return await request;}finally{if(this.pending===request)this.pending=null;}
 }
}
