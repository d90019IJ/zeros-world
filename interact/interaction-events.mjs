// Reuse the site's existing Google tag. No loader, IDs, answers or result types.
const eventNames=new Set(["interaction_category_select","quiz_start","quiz_complete","result_card_save","quiz_feedback_submit"]);
const quizIds=new Set(["day-off","earth-online","daily-joy","life-patch","life-safety","future-parcel"]);
export function trackInteraction(name,details={}){
 try{
  const url=new URL(window.location.href);
  if(url.hostname!=="d90019ij.github.io"||!url.pathname.startsWith("/zeros-world/"))return false;
  if(!window.ZERO_ANALYTICS_STARTED||typeof window.gtag!=="function"||window["ga-disable-G-DWH59HHHK6"]||globalThis.navigator?.globalPrivacyControl===true)return false;
  if(!eventNames.has(name)||!["fun","useful"].includes(details.category))return false;
  const params={category:details.category,page_location:url.origin+url.pathname};
  if(quizIds.has(details.quiz_id))params.quiz_id=details.quiz_id;
  if(name!=="interaction_category_select"&&!params.quiz_id)return false;
  window.gtag("event",name,params);return true;
 }catch{return false;}
}
