import {quizWeek,calendarQuestions,choices,editions} from "./expeditions.js";
import {today,watchDay,total} from "./daily.js";
import {badges} from "./badges.js";
import {logs} from "./gallery.js";
import {readLog} from "./records.js";
import {voyage} from "./voyage.js";

const key="histoglyph.quiz.v1";
const current=quizWeek(today()).start;
const requested=new URLSearchParams(location.search).get("edition");
const practice=Object.hasOwn(editions,requested)&&requested<=current;
const {start,title,questions,source,topic}=quizWeek(practice?requested:current);

const panel=document.querySelector("#story-quiz");
document.querySelectorAll("#choose > :not(#story-quiz)").forEach(el=>el.hidden=true);
document.querySelector("#choose").setAttribute("aria-labelledby","quiz-title");
document.querySelector(".mast .main-links").hidden=true;
document.querySelector(".help-link").href="./#help";
document.title=title+" · Histoglyph";
panel.hidden=false;
panel.innerHTML='<a href="./#weekly">← Weekly</a><p>Loading quiz…</p>';
watchDay(current,()=>location.replace("./#weekly"),d=>quizWeek(d).start);

function element(tag,text,cls){
  const el=document.createElement(tag);
  if(text!=null)el.textContent=text;
  if(cls)el.className=cls;
  return el;
}
function link(text,href,cls){
  const el=element("a",text,cls);
  el.href=href;
  return el;
}
function showQuiz(items){
  let rows=practice?[]:readLog(key)[start]||[];
  let temporary=false;
  const header=element("div",null,"quiz-top");
  const score=element("b");
  header.append(link("← Weekly","./#weekly"),score);
  if(practice)header.insertBefore(element("b","Practice"),score);
  const titleEl=element("h1",title);
  titleEl.id="quiz-title";
  const progress=element("div",null,"quiz-progress");
  const content=element("section",null,"quiz-sheet");
  const status=element("p");
  status.setAttribute("role","status");
  const stage=element("div",null,"quiz-stage");
  stage.hidden=!topic;
  panel.replaceChildren(header,titleEl,progress,stage,content,status);
  const journey=topic?voyage(topic,stage):null;
  const streak=element("span",null,"quiz-run");
  header.insertBefore(streak,score);
  function update(){
    let run=0;
    for(const result of rows)run=result.correct?run+1:0;
    streak.textContent=run>=2?run+" in a row":"";
    score.textContent=total(rows)+" / 500 pts";
    progress.replaceChildren(...items.map((_,i)=>element("span",rows[i]?(rows[i].correct?"✓":"×"):i+1,rows[i]?(rows[i].correct?"right":"wrong"):!content.classList.contains("answered")&&i===rows.length?"current":"")));
  }
  function credit(row){
    const [name,url]=source||row[9];
    const foot=element("p",null,"quiz-source");
    foot.append(link(name,url));
    if(!source)foot.append(" · Adapted under ",link("CC BY-SA 4.0","https://creativecommons.org/licenses/by-sa/4.0/"));
    foot.querySelectorAll("a").forEach(a=>{a.target="_blank";a.rel="noopener"});
    return foot;
  }
  function focus(el){
    el.tabIndex=-1;
    el.focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  function ask(i){
    content.classList.remove("answered");
    const row=items[i];
    journey?.(i,i);
    const heading=element("h2",row[1]);
    const grid=element("div",null,"quiz-options");
    content.replaceChildren(element("div","Question "+(i+1)+" of 10 · "+row[0],"turn"),heading,grid);
    update();
    for(const choice of choices(row,start,i)){
      const button=element("button",choice);
      button.dataset.letter="ABCD"[grid.childElementCount];
      grid.append(button);
      button.onclick=()=>{
        if(rows[i])return;
        const log=readLog(key);
        if(!practice&&!temporary&&log[start]?.length>i){
          rows=log[start];
          return resume();
        }
        rows.push({quiz:true,choice,correct:choice===row[2]});
        if(!practice)try{
          const weeklyAwards=()=>badges(logs(),[],today()).filter(b=>b.earned).length;
          const before=rows.length===10?weeklyAwards():0;
          localStorage.setItem(key,JSON.stringify({...log,[start]:rows}));
          if(rows.length===10&&weeklyAwards()>before)localStorage.setItem("histoglyph.newAward","true");
        }catch{
          temporary=true;
          status.textContent="Storage unavailable. Answers are kept only while this page is open.";
        }
        feedback(i);
      };
    }
    focus(heading);
  }
  function feedback(i){
    content.classList.add("answered");
    update();
    const row=items[i],result=rows[i];
    for(const button of content.querySelectorAll("button")){
      button.disabled=true;
      if(button.textContent===row[2])button.className="right";
      else if(button.textContent===result.choice)button.className="wrong";
    }
    const note=element("div",null,"quiz-note");
    note.setAttribute("aria-live","polite");
    const detail=element("div");
    detail.append(element("strong",result.correct?"Correct · +50 points":"Answer · "+row[2]),element("p",row[6]));
    note.append(detail);
    journey?.(i,i+1);
    const chosen=content.querySelector(".wrong");
    if(chosen)detail.prepend(element("div","Your answer · "+result.choice,"quiz-choice"));
    const next=element("button",i===9?"See results →":"Next question →","launch");
    next.onclick=()=>i===9?summary():ask(i+1);
    content.append(note,next,credit(row));
    next.focus({preventScroll:true});
    next.scrollIntoView({block:"nearest"});
  }
  function summary(){
    update();
    content.classList.remove("answered");
    journey?.(9,10,true);
    const n=rows.filter(r=>r.correct).length;
    const heading=element("h2",n+" of 10 correct");
    content.replaceChildren(element("div","Weekly challenge complete","turn"),heading,element("p",total(rows)+" / 500 points · "+(practice?"Practice · no XP":n*75+" XP")),link("Back to Play →","./#play","launch"));
    if(topic)content.append(link("Play again for practice","?level=weekly&edition="+start,"quiz-replay"));
    const review=element("div",null,"quiz-review");
    items.forEach((row,i)=>{
      const item=element("details");
      item.name="review-step";

      const result=rows[i];
      item.append(element("summary",(result.correct?"✓ ":"× ")+(i+1)+". "+row[1]),element("p","Your answer: "+result.choice));
      if(!result.correct)item.append(element("strong","Correct answer: "+row[2]));
      item.append(element("p",row[6]),credit(row));
      review.append(item);
    });
    content.append(element("h3","Review your answers"),review,link("View profile →","./#profile"));
    if(journey){
      const chapters=element("div",null,"review-steps");
      const recap=element("section",null,"step-recap");
      stage.after(recap);
      recap.hidden=true;
      const label=element("small","Revisit a question");
      chapters.append(label);
      items.forEach((row,i)=>{
        const btn=element("button",i+1,rows[i].correct?"right":"wrong");
        btn.setAttribute("aria-label","Revisit question "+(i+1));
        btn.onclick=()=>{
          recap.hidden=false;
          recap.replaceChildren(element("strong",row[1]),element("p",row[2]+" · "+row[6]));
          if(!rows[i].correct)recap.append(element("small","Your answer: "+rows[i].choice));
          journey(i,i+1);
          label.textContent="Question "+(i+1)+" · "+row[0];
          for(const el of chapters.querySelectorAll("button"))el.setAttribute("aria-pressed",el===btn);
        };
        chapters.append(btn);
      });
      progress.replaceChildren(chapters);
    }
    focus(heading);
  }
  function resume(){
    if(rows.length===10)return summary();
    ask(rows.length);
  }
  resume();
}
try{
  showQuiz(questions||await calendarQuestions(start,async month=>{
    const res=await fetch("data/history/"+month+".json");
    if(!res.ok)throw Error(res.status);
    return res.json();
  }));
}catch(error){
  console.error(error);
  panel.querySelector("p").textContent="The quiz could not load. Refresh to try again.";
}
