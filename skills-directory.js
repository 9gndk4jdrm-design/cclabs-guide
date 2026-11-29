'use strict';
const {groups,skills}=window.CCLABS_WORK;
const rows=groups.flatMap(([group,works])=>works.map(([title,key,output,check])=>({group,title,skill:skills[key],output,check}))).map((row,i)=>({...row,id:i+1}));
const $=id=>document.getElementById(id);
const q=$('q'), cat=$('category'), cards=$('cards'), clear=$('clear'), toast=$('toast');
const site=(tag, value, cls)=>{const el=document.createElement(tag); if(value)el.textContent=value;if(cls)el.className=cls;return el;};
const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[\s·_/-]+/g,'');
function find(query,group){
 const terms=normalize(query)==="\uC1FC\uD551\uBAB0"?["\uC774\uCEE4\uBA38\uC2A4"]:query.trim().split(/\s+/).map(normalize).filter(Boolean);
 return rows.filter(r=>group&&group!==r.group?false:terms.every(t=>normalize([r.group,r.title,r.output,r.check,r.skill.slug,r.skill.repo].join(' ')).includes(t)));
}
function prompt(r){return ['다음 업무 초안을 한국어로 만들어 주세요.','업무: '+r.title,'입력: [제품/서비스, 고객, 목표 및 확인 가능한 자료를 여기에 입력]','산출물: '+r.output,'검수 기준: '+r.check,'관련 스킬: '+r.skill.slug+' (설치된 경우에만 적용하고, 없으면 임의로 설치하지 마세요.)','입력에서 확인되지 않는 사실은 미확인으로 표시하세요. 게시·결제·외부 발송은 하지 마세요.'].join('\n')}
function link(text,url){const e=site('a',text);e.href=url;e.target='_blank';e.rel='noopener noreferrer';return e}
let t;
async function copy(r, box){
 const val=prompt(r);
 try{await navigator.clipboard.writeText(val);toast.textContent='프롬프트를 복사했어요.';toast.hidden=false;window.clearTimeout(t);t=window.setTimeout(()=>{toast.hidden=true},1800);}
 catch{box.open=true;let field=box.querySelector('textarea');if(!field){field=site('textarea',null,'dir-backup');field.readOnly=true;field.setAttribute('aria-label','수동으로 복사할 프롬프트');box.append(field);}field.value=val;field.focus();field.select();toast.textContent='자동 복사가 막혀 있어요. 선택된 문장을 복사해 주세요.';toast.hidden=false;window.clearTimeout(t);t=window.setTimeout(()=>{toast.hidden=true},3500);}
}
function card(r){
 const a=site('article',null,'dir-card');a.id='work-'+r.id;
 const heading=site('h3',r.title), description=site('p','결과물: '+r.output);
 const info=site('p','검수: '+r.check);
 const src=site('div',null,'dir-meta'), repo='https://github.com/'+r.skill.repo;
 src.append(link('SKILL.md 원본',repo+'/blob/'+r.skill.sha+'/'+r.skill.path),link('저장소 설명·설치법',repo));
 const box=site('details');box.append(site('summary','프롬프트 미리보기'),site('pre',prompt(r)));
 const b=site('button','실행 프롬프트 복사','dir-copy');b.type='button';b.setAttribute('aria-label',r.title+' 실행 프롬프트 복사');b.addEventListener('click',()=>copy(r,box));
 const skill=site('small');skill.append(site('code',r.skill.slug));
 a.append(site('small',String(r.id).padStart(3,'0')+' · '+r.group),heading,skill,description,info,src,b,box);
 return a
}
function render(){
 const result=find(q.value,cat.value);clear.hidden=!q.value&&!cat.value;
 $('result').textContent=result.length+'개 / 전체 '+rows.length+'개';
 cards.replaceChildren(...result.map(card));
 if(!result.length)cards.append(site('p','조건에 맞는 업무가 없어요. 다른 검색어를 넣어 보세요.'));
}
function goHash(){
 if(!/^#work-\d+$/.test(location.hash))return;
 const target=document.getElementById(location.hash.slice(1));if(target)target.scrollIntoView();
}
cat.append(new Option('전체 분야 ('+groups.length+')',''));
for(const [name,works] of groups)cat.append(new Option(name+' · '+works.length,name));
q.addEventListener('input',render);cat.addEventListener('change',render);clear.addEventListener('click',()=>{q.value='';cat.value='';render();q.focus();});
$('count-work').textContent=rows.length;
$('count-skills').textContent=new Set(rows.map(r=>r.skill.repo+'/'+r.skill.path)).size;
$('count-repos').textContent=new Set(rows.map(r=>r.skill.repo)).size;
render();if(location.hash)window.requestAnimationFrame(goHash);
