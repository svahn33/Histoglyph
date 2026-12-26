import {gameProgress} from "./traffic.mjs";
import {personalBest,bestLabel,finishBest} from "./best.js";
import {quizWeek,originalQuestions,choices,editions} from "./expeditions.js";
import {today,watchDay,total} from "./daily.js";
import {readLog} from "./records.js";
import {distance} from "./discovery.js";
import {compileJourney} from "./journey-format.js";
import {voyage} from "./voyage.js";

const key="histoglyph.quiz.v1";
const active=quizWeek(today());
const current=active.start;
const requested=new URLSearchParams(location.search).get("edition");
const preview=new URLSearchParams(location.search).get("preview")==="1";
let draft;
if(preview){
  try{draft=compileJourney(JSON.parse(sessionStorage.getItem("journey-preview")))}
  catch{location.replace("./journey-studio.html");throw Error("No valid preview")}
}
const practice=preview||Object.hasOwn(editions,requested)&&requested<=current;
const {start,title,questions,source,topic,period,traveller,prologue,edition,custom}=preview?{...draft,start:current}:practice?quizWeek(requested):active;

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
function showQuiz(questions){
  const priorBest=personalBest("weekly");
  let rows=practice?[]:readLog(key)[start]||[];
  const items=questions.map((row,i)=>rows[i]&&!rows[i].journeyVersion?originalQuestions[edition][i]:row);
  let temporary=false;
  const header=element("div",null,"quiz-top");
  const score=element("b");
  header.append(preview?link("← Redigera","./journey-studio.html"):link("← Weekly","./#weekly"),score);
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
  if(!practice)titleEl.after(element("p",bestLabel("weekly",priorBest),"personal-best"));
  const journey=topic?voyage(topic,stage,custom):null;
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
  function begin(){
    progress.hidden=true;
    const opener=element("div",null,"quiz-prologue");
    const launch=element("button","Start the journey →","launch");
    launch.onclick=()=>{progress.hidden=false;ask(0)};
    opener.append(element("div",traveller+" · "+period,"turn"),element("p",prologue),
      element("small",custom?"10 questions · Follow the route":"10 questions · Choose, pinpoint and put events in order"),launch);
    content.replaceChildren(opener);
    journey(0,0);
    window.scrollTo(0,0);
  }
  function ask(i){
    content.classList.remove("answered");
    const row=items[i],kind=row[9]||{};
    journey(i,i);
    const heading=element("h2",row[1]);
    const grid=element("div",null,"quiz-options");
    const type={image:"Picture clue",order:"Timeline",pin:"Map challenge"}[kind.type];
    const section="Question "+(i+1)+" of 10 · "+row[0]+(type?" · "+type:"");
    content.replaceChildren(element("div",section,"turn"),heading,grid);
    update();
    function answer(choice,correct=choice===row[2]){
        if(rows[i])return;
        const log=readLog(key);
        if(!practice&&!temporary&&log[start]?.length>i){
          rows=log[start];
          return resume();
        }
        rows.push({quiz:true,journeyVersion:1,choice,correct});
        if(!preview)gameProgress(practice?"journey":"weekly",rows.length,items.length);
        if(!practice)try{
          localStorage.setItem(key,JSON.stringify({...log,[start]:rows}));
        }catch{
          temporary=true;
          status.textContent="Storage unavailable. Answers are kept only while this page is open.";
        }
        feedback(i);
    }
    if(kind.type==="image")journey.hideCaption();
    if(kind.type==="pin"){
      const hint=element("p","Tap the map or use the arrow keys. Get within "+kind.radius+" km to score.");
      hint.setAttribute("aria-live","polite");
      const check=element("button","Check my pin","launch");
      check.disabled=true;
      grid.replaceWith(hint,check);
      journey.pick(pos=>{
        hint.textContent="Your pin: "+pos.latitude.toFixed(1)+"°, "+pos.longitude.toFixed(1)+"° · Within "+kind.radius+" km to score";
        const km=Math.round(distance(pos,{latitude:row[7],longitude:row[8]}));
        check.disabled=false;
        check.onclick=()=>answer(km+" km away",km<=kind.radius);
      });
    }else if(kind.type==="order"){
      const selection=[];
      const hint=element("p","Select the three events from earliest to latest.","sequence-hint");
      hint.setAttribute("aria-live","polite");
      const undo=element("button","Undo","quiz-undo");
      const check=element("button","Check order","launch");
      grid.classList.add("sequence");
      grid.before(hint);
      content.append(undo,check);
      function refresh(){
        check.disabled=selection.length!==3;
        undo.disabled=!selection.length;
        hint.textContent=selection.length?selection.join(" → "):"Select the three events from earliest to latest.";
        for(const button of grid.children){
          const n=selection.indexOf(button.textContent);
          button.disabled=n!==-1;
          button.dataset.letter=n<0?"·":n+1;
        }
      }
      for(const choice of choices(row,start,i)){
        const button=element("button",choice);
        button.onclick=()=>{selection.push(choice);refresh()};
        grid.append(button);
      }
      undo.onclick=()=>{selection.pop();refresh()};
      check.onclick=()=>answer(selection.join(" → "));
      refresh();
    }else{
      for(const choice of choices(row,start,i)){
        const button=element("button",choice);
        button.dataset.letter="ABCD"[grid.childElementCount];
        button.onclick=()=>answer(choice);
        grid.append(button);
      }
    }
    focus(heading);
  }
  function feedback(i){
    content.classList.add("answered");
    update();
    const row=items[i],result=rows[i];
    for(const el of [...content.children].slice(2))el.remove();
    const note=element("div",null,"quiz-note");
    note.setAttribute("aria-live","polite");
    const detail=element("div");
    detail.append(element("strong",result.correct?"Correct · +50 points":"Answer · "+row[2]),element("p",row[6]));
    note.append(detail);
    journey(i,i+1,false,true);
    if(!result.correct||row[9]?.type==="pin")detail.prepend(element("div","Your answer · "+result.choice,"quiz-choice"));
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
    panel.querySelector(".personal-best")?.remove();
    const heading=element("h2",n+" of 10 correct");
    content.replaceChildren(element("div","Weekly challenge complete","turn"),heading,element("p",total(rows)+" / 500 points · "+(practice?"Practice":finishBest("weekly",total(rows),priorBest))),link("Back to Play →","./#play","launch"));
    if(preview)content.append(link("Back to editor","./journey-studio.html","quiz-replay"));
    else if(topic)content.append(link("Play again for practice","?level=weekly&edition="+edition,"quiz-replay"));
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
    if(!rows.length)return begin();
    ask(rows.length);
  }
  resume();
}
try{
  showQuiz(questions);
}catch(error){
  console.error(error);
  panel.querySelector("p").textContent="The quiz could not load. Refresh to try again.";
}
