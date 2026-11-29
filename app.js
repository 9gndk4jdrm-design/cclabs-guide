"use strict";
const $=(id)=>document.getElementById(id);
const query=$("query"),category=$("category"),cards=$("cards"),result=$("result"),reset=$("reset"),toast=$("toast");
const add=(tag,txt,parent,cls)=>{
 const el=document.createElement(tag);
 if(txt!==null&&txt!==undefined)el.textContent=txt;
 if(cls)el.className=cls;
 if(parent)parent.append(el);
 return el;
};
add("option","모든 작업",category).value="";
for(const group of CATALOG)add("option",group.title+" ("+group.cards.length+")",category).value=group.id;
let timeout,feedback;
const reveal=(box,code)=>{
 let field=box.querySelector("textarea");
 if(!field){field=add("textarea",null,box);field.readOnly=true;field.value=code;field.setAttribute("aria-label","수동으로 복사할 원문");}
 field.focus();field.select();field.setSelectionRange(0,field.value.length);
};
const announce=t=>{clearTimeout(timeout);toast.hidden=false;toast.textContent=t;timeout=setTimeout(()=>{toast.hidden=true;},3000);};
async function copy(btn,box,code){
 try {
  if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(code);}
  else {
   const t=add("textarea",null,box);t.setAttribute("aria-label","복사할 원문");t.value=code;t.select();
   if(!document.execCommand("copy")){t.remove();throw Error("copy");}
   t.remove();btn.focus();
  }
  box.querySelector("textarea")?.remove();
  btn.textContent="복사 완료";btn.dataset.copied="true";announce("복사했어요. Claude Code나 Codex에 붙여 넣으세요.");
  clearTimeout(feedback);feedback=setTimeout(()=>{btn.textContent="복사";delete btn.dataset.copied;},2200);
 }catch{
  reveal(box,code);announce("자동 복사가 제한됐어요. 선택된 원문을 복사하세요.");
 }
}
const basic=(parent,name,value)=>{
 if(!value)return;const p=add("p",null,parent);add("strong",name+" ",p);p.append(document.createTextNode(value));
};
const normalize=s=>s.normalize("NFKC").toLowerCase();
function render(){
 const terms=normalize(query.value.trim()).split(/\s+/).filter(Boolean);
 cards.replaceChildren();let count=0;
 for(const group of CATALOG){
  if(category.value&&category.value!==group.id)continue;
  const subset=group.cards.filter(c=>terms.every(t=>normalize([group.title,c.name,c.what,c.when,c.notes,c.source].join(" ")).includes(t)));
  if(!subset.length)continue;
  count+=subset.length;
  const sg=add("section",null,cards,"group");
  add("span",subset.length+"개",add("h3",group.title,sg));
  for(const d of subset){
   const item=add("details",null,sg,"card");item.id=d.id;
   const sum=add("summary",null,item);
   const description=add("div",null,sum);
   add("strong",d.name,description);add("span",d.what,description,"what");
   const detail=add("div",null,item,"details");
   basic(detail,"언제 써요?",d.when||(d.label==="SKILL.md"?"편집 규칙을 프로젝트에 저장해 다음 작업에서도 반복해서 부를 때.":""));
   basic(detail,"환경·주의점",d.notes);
   if(d.source){const link=add("a","GitHub 원문",detail);link.href=d.source;link.target="_blank";link.rel="noopener noreferrer";}
   if(d.label==="SKILL.md")basic(detail,"저장 경로","Claude Code는 .claude/skills/"+d.name+"/SKILL.md, Codex는 .agents/skills/"+d.name+"/SKILL.md에 넣으세요.");
   const box=add("div",null,detail,"codebox");const title=add("div",null,box,"codehead");
   add("span",d.label==="SKILL.md"?"SKILL.md 원문":"복사용 프롬프트",title);
   const btn=add("button","복사",title,"copy");btn.type="button";btn.setAttribute("aria-label",d.name+" "+d.label+" 복사");
   add("code",d.code,add("pre",null,box));
   btn.addEventListener("click",()=>copy(btn,box,d.code));
  }
 }
 result.textContent="검색 결과 "+count+"개";
 reset.hidden=!query.value&&!category.value;
 if(count===0)add("p","검색 결과가 없어요. 이름 일부만 입력하거나 작업별 보기를 ‘모든 작업’으로 바꿔 보세요.",cards,"empty");
}
function openHash(){
 const id=location.hash.slice(1);if(!/^s\d{2}-\d+$/.test(id))return;
 if(!$(id)){query.value="";category.value="";render();}
 const el=$(id);
 if(el){el.open=true;requestAnimationFrame(()=>el.scrollIntoView({block:"start"}));}
}
function onFilter(){clearTimeout(feedback);render();}
query.addEventListener("input",onFilter);category.addEventListener("change",onFilter);
reset.addEventListener("click",()=>{query.value="";category.value="";render();query.focus();});
window.addEventListener("hashchange",openHash);
document.querySelectorAll('a[href^="#s"]').forEach(a=>a.addEventListener("click",()=>{if(location.hash===a.hash)openHash();}));
render();openHash();
