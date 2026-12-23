import {reverseKey,dailyKeyFor,combinedLog,calendarLog} from "./records.js";
import {categories,categoryRound} from "./categories.js";
import {reverseRound,connection,portraitCosts,restorePortrait} from "./discovery.js";
import {reverseControls} from "./reverse.js";
import {loadPortrait,paintPortrait} from "./mystery.js";
import {week,weeklyChallenge,weeklyHints} from "./weekly.js";
import {badges} from "./badges.js";
import {logs,profile,refresh,meter,celebrate} from "./gallery.js";
import {reward,medals} from "./progress.js";
import {connect,recap} from "./recap.js";
import { DetailedWorldMap } from "./offline-world-map.js";
import people from "../data/people.js";
import {shownPoints,shownTotal,maximum,trainingDeck,watchDay, today, challenge, matches, streak, shift, points, total, tile} from "./daily.js";
import facts from "../data/facts.js";
import {setupArchive} from "./archive.js";
const now=today();
const key=new URLSearchParams(location.search).get("category");
const category=Object.hasOwn(categories,key)?categoryRound(people,facts,key):null;
const mode=category?"category":new URLSearchParams(location.search).get("level");
const reverse=mode==="reverse";
const requestedLevel=new URLSearchParams(location.search).get("difficulty");
const reverseLevel=["medium","hard"].includes(requestedLevel)?requestedLevel:"easy";
const recordMode=reverse&&reverseLevel!=="easy"?"reverse-"+reverseLevel:mode;
const weekly=mode==="weekly";
const drill=!category&&!reverse&&!weekly&&new URLSearchParams(location.search).get("training")==="1";
const theme=week(now);
const requested=new URLSearchParams(location.search).get("date");
const date=category||drill||reverse?now:weekly?theme.start:Array.from({length:35},(_,i)=>shift(now,-i)).includes(requested)?requested:now;
const practice=!weekly&&date!==now;
const number=Math.round((Date.parse(date)-Date.parse("2026-01-01"))/86400000)+1;
const label=reverse?"Twin Pins · "+reverseLevel[0].toUpperCase()+reverseLevel.slice(1):category?categories[key][0]:weekly?theme.title:mode[0].toUpperCase()+mode.slice(1);
let rounds=category?category.people:drill?trainingDeck(people,mode):reverse?reverseRound(people,date,reverseLevel):weekly?weeklyChallenge(people,date):challenge(people,date,mode);
const roundCount=rounds.length;
const dailyKey=reverse?reverseKey(reverseLevel):weekly?"histoglyph.weekly.v1":dailyKeyFor(mode);
const practiceKey="histoglyph.practice.v2."+mode;
const storageKey=category?"histoglyph.category."+category.id:practice?practiceKey:dailyKey;
const recordKey=category?"round":date;
const hintKey=storageKey+".clues."+recordKey;
function storage(){return category?sessionStorage:localStorage}
function read(key) { try{return JSON.parse(storage().getItem(key))||{}}catch{return {}} }
const daily=weekly||category||drill?read(dailyKey):combinedLog(recordMode,dailyKey);
const training=read(practiceKey);
let historyLog = {};
if(!drill)historyLog=practice||category?read(storageKey):daily;
// Keep earlier days for streaks. Archive today's answers if the lineup changed.
const previous = historyLog[recordKey];
const alreadyComplete=previous?.length===5;
// Keep old music rounds intact when a player has answered or spent a hint.
const musicWeek=weekly && theme.roles.includes("composer");
const savedEntry=previous?.[0] || (musicWeek?read(hintKey):{});
const legacyMusic=musicWeek && savedEntry.id && !savedEntry.musicVersion;
if(legacyMusic)rounds=weeklyChallenge(people,date,{legacy:true});
const version=musicWeek&&!legacyMusic?{musicVersion:2}:{};
if (previous?.some((result, i) => result.id !== rounds[i]?.id)) {
  try {
    storage().setItem(storageKey + ".archive." + date, JSON.stringify(previous));
  } catch {}
  delete historyLog[recordKey];
}
const results = historyLog[recordKey] ||= [];
const practised=[];
let currentRound = results.length + 1;
let hints=0,portraitStage=0,spent=0;
let roundFinished = true;
let gameFinished = false;
const showPlacesInitially = false;

const el = id => document.querySelector(`#${id}`);
const difficultySettingSummary = el("difficulty-setting-summary");
const resultOverlay = el("round-result");
const resultStatusElement = el("result-status");
const resultPersonNameElement = el("result-person-name");
const resultOccupationsElement = el("result-occupations");
const resultMetricElement = el("result-metric");


const resultInstructionElement = el("result-instruction");
const resultPortrait = el("result-portrait");
const resultPortraitImage = el("result-portrait-image");
const resultPortraitCredit = el("result-portrait-credit");
const resultPortraitCreditRow = el("result-portrait-credit-row");
const guessForm = el("guess-form");
const guessInput = el("guess-input");
const guessButton = el("guess-button");
const feedbackElement = el("feedback");
const nextButton = el("next-button");
const revealButton = el("reveal-button");
const hintButton = el("hint-button");
const hintPanel = el("hint-panel");
const hintText = el("hint-text");
const dataWarning = el("data-warning");
const collectionDescription = el("collection-description");
const collectionBreadcrumb = el("collection-breadcrumb");
const gameSummaryModal = el("game-summary-modal");
const gameSummaryCollection = el("game-summary-collection");
const gameSummaryMessage = el("game-summary-message");
const gameSummaryMainLabel = el("game-summary-main-label");
const gameSummaryMainValue = el("game-summary-main-value");
const gameSummaryMainDetail = el("game-summary-main-detail");
const gameSummaryCorrect = el("game-summary-correct");
const gameSummaryAccuracy = el("game-summary-accuracy");
const gameSummaryMode = el("game-summary-mode");
document.body.dataset.mode=reverse?"reverse":category||drill?"free":weekly?"weekly":"play";
document.title=(reverse?"Twin Pins":category?"Free Play · "+label:drill?"Training · "+label:"Classic · "+label)+" | Histoglyph";
const gameSummaryHints = el("game-summary-hints");
const playAgainButton = el("play-again-button");
const worldMap = new DetailedWorldMap(el("game-map"));
// Do not change the rules midway through a previously started challenge.
const oldHint=read(hintKey);
const guided=mode==="easy"&&!drill&&(results.length?!!results[0].easyVersion:
  !(oldHint.id===rounds[0].id&&!oldHint.easyVersion));
const easy=guided?(await import("./easy.js")).easyControls({
  map:worldMap,rounds,date,finish,
  portrait:stage=>paintPortrait(stage,0,true,0),
  save:state=>{try{storage().setItem(hintKey,JSON.stringify({id:rounds[currentRound-1].id,...state}))}catch{}}
}):null;
const pinGame=reverse?reverseControls(worldMap,row=>finish(row.score>0,row)):null;
if(reverse){
  document.body.classList.add("reverse-mode");
  document.querySelector(".atlas-heading h1").textContent="Twin Pins";
  el("reverse-play").hidden=false;
  worldMap.maximumScale=18;
  const chooser=document.createElement("nav");
  chooser.className="reverse-options";
  chooser.setAttribute("aria-label","Twin Pins difficulty");
  for(const level of ["easy","medium","hard"]){
    const link=document.createElement("a");
    link.href="?level=reverse&difficulty="+level;
    link.textContent=level[0].toUpperCase()+level.slice(1);
    if(level===reverseLevel)link.setAttribute("aria-current","page");
    chooser.append(link);
  }
  document.querySelector(".atlas-heading h1").after(chooser);
}
function formatYear(year) {
  return Number(year) < 0 ? `${Math.abs(Number(year))} BC` : String(year);
}
function setFeedback(message, type = "neutral") {
  feedbackElement.textContent = message;
  feedbackElement.className = `feedback ${type}`;
}
function setControls(enabled) {
  guessInput.disabled = !enabled;
  guessButton.disabled = !enabled;
  revealButton.disabled = !enabled;
  hintButton.disabled = !enabled || (drill?hints===3:hints*25+spent>50);
}
guessForm.before(resultOverlay);
function clearResultPortrait() {
  resultPortraitImage.onload = resultPortraitImage.onerror = null;
  resultPortrait.hidden = true;
  resultPortraitImage.removeAttribute("src");
  resultPortraitImage.alt = "";
  resultPortraitCredit.textContent = "";
  resultPortraitCredit.removeAttribute("href");
  resultPortraitCreditRow.hidden = true;
  el("license").hidden = true;
  resultOverlay.classList.remove("round-result--has-portrait");
}
function hideResult() {
  resultOverlay.hidden = true;
  resultOccupationsElement.textContent = "";
  resultOccupationsElement.hidden = true;
  resultOverlay.classList.remove("round-result--correct","round-result--incorrect","round-result--neutral","round-result--game-over","round-result--has-portrait");
  clearResultPortrait();
}
function formatOccupationTag(value) {
  return String(value || "")
    .trim()
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .replace(/\b\w/g, character => character.toUpperCase());
}

function showResultOccupations(result) {
  const occupations = Array.isArray(result?.occupations)
    ? result.occupations.map(formatOccupationTag).filter(Boolean)
    : [];

  resultOccupationsElement.textContent = occupations.slice(0, 3).join(" · ");
  resultOccupationsElement.hidden = occupations.length === 0;
}

function fullPlaceName(name, country) {
  return [name, country].filter(Boolean).join(", ");
}
async function renderClue(clue, revealNames = false, result = null) {
  const birthName = result?.birth_place_name ?? clue.birth_place.name;
  const birthCountry = result?.birth_country ?? clue.birth_place.country;
  const deathName = result?.death_place_name ?? clue.death_place.name;
  const deathCountry = result?.death_country ?? clue.death_place.country;
  const locations = [
    {
      type: "birth",
      label: `Born ${formatYear(clue.birth_year)}`,
      year: formatYear(clue.birth_year),
      placeName: fullPlaceName(birthName, birthCountry),
      latitude: Number(clue.birth_place.latitude),
      longitude: Number(clue.birth_place.longitude)
    },
    {
      type: "death",
      label: `Died ${formatYear(clue.death_year)}`,
      year: formatYear(clue.death_year),
      placeName: fullPlaceName(deathName, deathCountry),
      latitude: Number(clue.death_place.latitude),
      longitude: Number(clue.death_place.longitude)
    }
  ];
  await worldMap.setGameLocations(locations);
  worldMap.setPlaceNamesVisible(revealNames || showPlacesInitially);
  await worldMap.fitToLocations(locations, false);
  dataWarning.hidden = [clue.birth_place, clue.death_place].every(place => place.verification_status === "manually_verified");
}
function statusFromOutcome(outcome) {
  return {
    correct: ["Correct", "correct"],
    incorrect: ["Incorrect", "incorrect"],
    timeout: ["Time is up", "incorrect"],
    revealed: ["Answer", "neutral"]
  }[outcome] || ["Round complete", "neutral"];
}
function showRoundResult(result) {
  const [status, statusClass] = statusFromOutcome(result.outcome);
  resultStatusElement.textContent = drill?status:status + " · +" + shownPoints(results.at(-1)) + " pts";
  resultPersonNameElement.textContent = result.person_name;
  showResultOccupations({...result, occupations: result.occupations.filter(o => o !== "historical-figure")});
  const person = rounds[currentRound - 1];
  resultMetricElement.textContent = ["birth", "death"].map(event =>
    formatYear(person[event + "_year"]) + " · " + person[event + "_place"].name
  ).join("\n");
  const fact=facts[person.id];
  el("bio").textContent=fact ? fact[1] : "";
  el("bio").hidden=!fact;
  if(fact) {
    resultOccupationsElement.textContent=fact[0];
    resultOccupationsElement.hidden=false;
  }
  el("read-more").hidden=!fact?.[2];
  if(fact?.[2]) el("read-more").href=fact[2];
  if (person.portrait) {
    resultPortraitImage.alt = person.name;
    resultPortraitImage.onerror = clearResultPortrait;
    resultPortraitImage.onload = () => {
      resultPortrait.hidden = false;
      resultOverlay.classList.add("round-result--has-portrait");
      resultPortraitCreditRow.hidden = false;
    };
    resultPortraitCredit.textContent = person.credit.replace(/<https?:[^>]+>/g, "").trim();
    const license = person.credit.match(/<(https:\/\/creativecommons\.org\/[^>]+)>/);
    if (person.source) resultPortraitCredit.href = person.source;
    else if (license) resultPortraitCredit.href = license[1];
    if(person.licenseUrl){
      el("license").href=person.licenseUrl;
      el("license").hidden=false;
    }
    resultPortraitImage.src = "assets/portraits/" + person.portrait;
  }
  const isFinalRound = !drill && currentRound >= roundCount;
  resultInstructionElement.textContent = isFinalRound
    ? "Press Enter or choose See results"
    : "Press Enter for the next round";
  nextButton.textContent = isFinalRound ? "See results" : "Next person";
  resultOverlay.classList.add(`round-result--${statusClass}`);

  resultOverlay.hidden = false;
  nextButton.focus({preventScroll:true});
  if(resultOverlay.getBoundingClientRect().top>innerHeight*0.55) resultOverlay.scrollIntoView({block:"start"});
}
function endMessage(accuracy) {
  if (accuracy >= 100) return "Perfect run — you did not miss a single person.";
  if (accuracy >= 80) return "Excellent work — history clearly knows your name.";
  if (accuracy >= 60) return "Strong finish — a very solid run through history.";
  if (accuracy >= 40) return "Nice work — you uncovered a good part of the story.";
  return "Every round adds another piece to the historical puzzle.";
}

function updateScore() {
  if(drill)return;
  const tiles=el("tiles");
  tiles.replaceChildren();
  rounds.forEach((_,i)=>{
    const dot=document.createElement("i");
    dot.className=results[i]?(!results[i].correct?"miss":points(results[i])===100?"win":"helped"):i===results.length?"active":"";
    dot.textContent=results[i]?(results[i].correct?"✓":"×"):i+1;
    tiles.append(dot);
  });
  difficultySettingSummary.textContent=shownTotal(results)+" / "+(guided?5000:500);
}
function renderHints(){
  const p=rounds[currentRound-1];
  const fact=facts[p.id];
  const role=fact?.[0] || p.occupations.filter(o=>o!=="historical-figure").map(formatOccupationTag).slice(0,2).join(" · ");
  const surname=p.name.split(/\s+/).at(-1);
  const revealsName=surname.length>3 && fact?.[1].toLowerCase().includes(surname.toLowerCase());
  const clues=[role || "Born in "+(p.birth_place.country || p.birth_place.name),
    (!revealsName && fact?.[1]) || "From "+p.birth_place.name+" to "+p.death_place.name,
    p.name.replace(/(\p{L})(\p{L}+)/gu,(_,first,rest)=>first+"·".repeat(rest.length))];
  if(weekly||category)[clues[0],clues[1]]=weeklyHints(p,fact,category?{roles:key==="musicians"?["composer"]:[]}:theme);
  hintPanel.hidden=!hints;
  hintText.textContent=clues.slice(0,hints).join("\n");
  hintButton.disabled=drill?hints===3:hints*25+spent>50;
  paintPortrait(portraitStage,hints,drill,spent);
  hintButton.textContent=hintButton.disabled?"Hint limit reached":"Hint "+(hints+1)+"/3"+(drill?"":" · −25");
}
async function startRound() {
  el("finish-training").hidden=true;
  if(drill && currentRound>roundCount){
    rounds=trainingDeck(people,mode,rounds.at(-1).id);
    currentRound=1;
  }
  if (currentRound > roundCount) return showGameOver();
  roundFinished = true;
  setControls(false);
  hideResult();
  worldMap.scene.querySelectorAll(".journey").forEach(n=>n.remove());
  el("game-map").classList.remove("pulse");
  if(reverse){
    el("target-turn").textContent="Person "+currentRound+" of 5";
    await pinGame.start(rounds[currentRound-1]);
    roundFinished=false;
    if(el("game-map").getBoundingClientRect().top<0)el("game-map").scrollIntoView();
    return;
  }
  const saved=drill?{}:read(hintKey);
  ({stage:portraitStage,spent}=restorePortrait(saved.id===rounds[currentRound-1].id?saved:{}));
  loadPortrait(rounds[currentRound-1],()=>{if(!roundFinished){if(easy)easy.redraw();else paintPortrait(portraitStage,hints,drill,spent)}},drill?Math.random():date+mode);
  hints=saved.id===rounds[currentRound-1].id?(saved.count||0):0;
  el("portrait-hint").hidden=true;
  hintPanel.hidden=true;
  collectionDescription.textContent="Use the two locations and dates to identify this person.";
  el("turn").textContent=drill?label+" · Training":"Person "+currentRound+" of 5";
  el("born").textContent=formatYear(rounds[currentRound-1].birth_year);
  el("died").textContent=formatYear(rounds[currentRound-1].death_year);
  guessInput.value = "";
  setFeedback("");
  await renderClue(rounds[currentRound - 1]);
  roundFinished = false;
  setControls(true);
  if(easy)easy.start(rounds[currentRound-1],saved.id===rounds[currentRound-1].id?saved:{});
  else renderHints();
  if(matchMedia("(pointer:fine)").matches) guessInput.focus({preventScroll:true});
  if(el("game-map").getBoundingClientRect().top<0) el("game-map").scrollIntoView({block:"start"});
}

async function finish(correct,pinResult={}) {
  if (roundFinished) return;
  roundFinished = true;
  setControls(false);
  const person = rounds[currentRound - 1];
  const before=drill?null:profile();
  if(correct)celebrate();
  results.push({id: person.id, correct,hints,portraitStage,portraitCost:spent,...pinResult,...version,...easy?.finish(correct)});
  if(drill){
    practised.push(person);
  }else{
    try {
      storage().setItem(storageKey, JSON.stringify({...JSON.parse(storage().getItem(storageKey) || "{}"), [recordKey]: results}));
    } catch { collectionDescription.textContent = "Storage unavailable. Progress lasts until you leave this page."; }
    updateScore();
    refresh();
  }
  await renderClue(person, true);
  setFeedback("");
  nextButton.disabled = false;
  showRoundResult({person_name: person.name, occupations: person.occupations, outcome: correct ? "correct" : "revealed"});
  if(drill){
    el("finish-training").hidden=false;
    if(correct){
      connect(worldMap,worldMap.markers.map(m=>m.position),"#b07626");
      el("game-map").classList.add("pulse");
    }
    return;
  }
  const row=results.at(-1),earned=reward(row,mode);
  resultOverlay.classList.toggle("gold-frame",earned.grade===3&&!practice&&!category);
  if(reverse){
    nextButton.disabled=true;
    await pinGame.reveal(row);
    nextButton.disabled=false;
    return;
  }
  if(!correct)return;
  connect(worldMap,worldMap.markers.map(m=>m.position),"#b07626");
  el("game-map").classList.add("pulse");
  const old=before.cards.get(person.id)||0;
  const change=old<earned.grade?(old?" upgraded":" unlocked"):"";
  const suffix=category||practice?"":" · +"+earned.xp+" XP · "+medals[earned.grade]+change;
  const start=performance.now(),duration=matchMedia("(prefers-reduced-motion: reduce)").matches?0:450;
  function count(){
    if(results.at(-1)!==row||resultOverlay.hidden)return;
    const fraction=duration?Math.min(1,(performance.now()-start)/duration):1;
    resultStatusElement.textContent="Correct · +"+Math.round(shownPoints(row)*fraction)+" pts"+suffix;
    if(fraction<1)requestAnimationFrame(count);
  }
  count();
}

function trainingReview(){
  if(!drill||gameFinished||!results.length||resultOverlay.hidden)return;
  gameFinished=true;
  resultOverlay.hidden=true;
  const found=results.filter(row=>row.correct).length;
  const count=results.length;
  const clues=results.reduce((sum,row)=>sum+row.hints+row.portraitStage,0);
  el("game-summary-title").textContent="Training review";
  gameSummaryCollection.textContent="Free Play · "+label+" · "+date;
  gameSummaryMessage.textContent="Select a name to revisit both places on the map.";
  gameSummaryMainLabel.textContent="People studied";
  gameSummaryMainValue.textContent=count;
  gameSummaryMainDetail.textContent="Practice only · Your daily record is unchanged";
  gameSummaryCorrect.textContent=found;
  gameSummaryAccuracy.previousElementSibling.textContent="Revealed";
  gameSummaryAccuracy.textContent=count-found;
  gameSummaryHints.textContent=clues;
  gameSummaryMode.previousElementSibling.textContent="Without clues";
  gameSummaryMode.textContent=results.filter(row=>row.correct&&!row.hints&&!row.portraitStage).length;
  for(const id of ["round-awards","summary-progress","earned","back-today"])el(id).remove();
  el("all-lives").textContent="Show all";
  playAgainButton.textContent="Train again";
  playAgainButton.onclick=()=>location.reload();
  gameSummaryModal.hidden=false;
  document.body.classList.add("game-summary-open");
  recap(practised,results,formatYear,true);
  focusSummary();
}
el("finish-training").onclick=trainingReview;

function showGameOver() {
  gameFinished = true;
  if(!category&&!weekly&&!reverse&&!drill)setupArchive(practice?daily:historyLog,practice?historyLog:training,now,date,mode);
  resultOverlay.hidden = true;
  const correctAnswers = results.filter(r => r.correct).length;
  const hintsUsed = results.reduce((n,r)=>n+(r.portraitStage||0)+(r.hints??Number(!!r.hint)),0);
  const accuracy = correctAnswers * 20;
  const kind=weekly?"Weekly":category?"Category":reverse?"Twin Pins":"Classic";
  el("game-summary-title").textContent=weekly?label:category?label+" · Results":kind+" · Results";
  gameSummaryCollection.textContent=weekly?"Week of "+date+" · Weekly challenge":date+" · "+(reverse?label:"Classic · "+label);
  gameSummaryMessage.textContent = endMessage(accuracy);
  gameSummaryCorrect.textContent = correctAnswers + " / 5";
  gameSummaryAccuracy.textContent = accuracy + "%";
  gameSummaryHints.textContent = hintsUsed;
  gameSummaryMode.textContent = weekly?"×1.5":practice ? "Practice" : streak(calendarLog(recordMode,historyLog), date) + " d";
  gameSummaryMainLabel.textContent = shownTotal(results) + " / "+maximum(results)+" points";
  gameSummaryMainValue.textContent = results.map(tile).join("");
  gameSummaryMainValue.style.fontSize = "clamp(20px, 6vw, 36px)";
  gameSummaryMainDetail.textContent = weekly?"New theme on Monday at local midnight":"Next challenge at local midnight";
  if(weekly){
    gameSummaryMode.previousElementSibling.textContent="XP rate";
    gameSummaryMessage.textContent="You identified "+correctAnswers+" of 5 people in this week’s theme. Select a name to trace their life on the map.";
  }
  if(!practice&&!category){
    const records=logs();
    const current=badges(records,people,now);
    delete records[recordMode][date];
    const earlier=badges(records,people,now);
    const earned=current.filter((a,i)=>a.earned&&!earlier[i].earned);
    if(earned.length && !alreadyComplete){
      try{localStorage.setItem("histoglyph.newAward","true")}catch{}
    }
    if(earned.length)el("round-awards").textContent="★ Earned this round · "+earned.map(a=>a.name).join(" · ");
  }
  el("back-today").hidden=!practice;
  if(practice)gameSummaryMainDetail.textContent="Practice · daily stats unchanged";
  if(reverse){
    gameSummaryCorrect.previousElementSibling.textContent="Pins ≤ 50 km";
    gameSummaryCorrect.textContent=results.flatMap(r=>r.km).filter(k=>k<=50).length+" / 10";
    gameSummaryAccuracy.previousElementSibling.textContent="Score";
    gameSummaryAccuracy.textContent=Math.round(total(results)/5)+"%";
    gameSummaryHints.previousElementSibling.textContent="Best pin";
    gameSummaryHints.textContent=Math.round(Math.min(...results.flatMap(r=>r.km)))+" km";
    const distances=results.flatMap(r=>r.km);
    const mean=Math.round(distances.reduce((sum,km)=>sum+km,0)/distances.length);
    gameSummaryMessage.textContent="Your ten pins were "+mean.toLocaleString("en-US")+" km away on average. Select a person to compare both distances.";
  }
  gameSummaryModal.hidden = false;
  document.body.classList.add("game-summary-open");
  if(category){
    gameSummaryCollection.textContent="Free Play · Category challenge";
    gameSummaryMainDetail.textContent="Standalone score · Daily progress unchanged";
    gameSummaryMode.previousElementSibling.textContent="Without clues";
    gameSummaryMode.textContent=results.filter(row=>row.correct&&!row.hints&&!row.portraitStage).length+" / 5";
    el("round-awards").hidden=true;
    el("summary-progress").remove();
    el("category-actions").hidden=false;
    el("next-category").href=category.next;
  }else renderRewards();
  if(!practice&&!category)showConnection();
  recap(rounds,results,formatYear);
  focusSummary();
}
function focusSummary(){
  document.querySelectorAll(".mast,.game-shell,.site-footer").forEach(n=>n.inert=true);
  el("game-summary-title").tabIndex=-1;
  el("game-summary-title").focus({preventScroll:true});
  document.querySelector(".game-summary-card").scrollTop=0;
}
function renderRewards(){
  const p=profile();
  el("earned").textContent=practice?"Practice · no XP or medals":"+"+results.reduce((n,r)=>n+reward(r,mode).xp+(r.bonus||0),0)+" XP · "+results.filter(r=>points(r)===100).length+" gold";
  meter(el("summary-progress"),p);
}
function showConnection(){
  const quiz=connection(rounds,date);
  if(!quiz)return;
  const panel=el("connection"),last=results.at(-1);
  panel.hidden=false;
  panel.replaceChildren();
  if(last.connection){
    panel.textContent=(last.bonus?"★ +100 bonus XP · ":"Answer · ")+quiz.answer;
    return;
  }
  panel.innerHTML="<strong>Historical Connections · +100 XP</strong><p>What connects all five people? One attempt.</p>";
  for(const choice of quiz.choices){
    const button=document.createElement("button");
    button.textContent=choice;
    button.onclick=()=>{
      const log=read(storageKey);
      if(log[date]?.at(-1)?.connection){
        Object.assign(last,log[date].at(-1));
      }else{
        last.connection=choice;
        last.bonus=choice===quiz.answer?100:0;
        try{storage().setItem(storageKey,JSON.stringify({...log,[date]:results}))}catch{}
        if(last.bonus)celebrate();
      }
      refresh();renderRewards();showConnection();
    };
    panel.append(button);
  }
}

playAgainButton.onclick = async () => {
  const text = category?["Histoglyph · "+label,gameSummaryMainValue.textContent,shownTotal(results)+"/"+maximum(results),location.href].join("\n"):[weekly?"🌍 Histoglyph Weekly · "+label+" · "+date:"🌍 Histoglyph #"+number+" · "+label+" · "+date+(practice?" · Practice":""),gameSummaryMainValue.textContent,shownTotal(results)+"/"+maximum(results)+(practice||weekly?"":" · 🔥 "+streak(calendarLog(recordMode,historyLog),date)+" days"),"https://histoglyph.com/?level="+mode+(reverse?"&difficulty="+reverseLevel:"")+(practice?"&date="+date:"")].join("\n");
  try { await navigator.clipboard.writeText(text); playAgainButton.textContent = "Copied!"; }
  catch { gameSummaryMessage.textContent = text; }
};
guessForm.onsubmit = event => {
  event.preventDefault();
  if (roundFinished) return;
  if(easy&&guessForm.classList.contains("choosing-name"))return;
  if (matches(rounds[currentRound - 1], guessInput.value)) return finish(true);
  if(easy)return easy.guess(guessInput.value);
  setFeedback("Try again or choose I don’t know.", "incorrect");
  guessInput.select();
};
hintButton.onclick=()=>{
  if(roundFinished||reverse||hintButton.disabled)return;
  hints++;
  saveClues();
};
function saveClues(){
  if(!drill)try{storage().setItem(hintKey,JSON.stringify({id:rounds[currentRound-1].id,count:hints,stage:portraitStage,spent,portraitVersion:2,...version}))}catch{}
  renderHints();
}
el("portrait-hint").onclick=()=>{
  if(roundFinished||reverse||el("portrait-hint").disabled)return;
  portraitStage++;
  spent=portraitCosts[portraitStage];
  saveClues();
};
revealButton.onclick = () => finish(false);
nextButton.onclick = () => {
  if (resultOverlay.hidden || gameFinished) return;
  currentRound++;
  startRound().catch(handleError);
};
document.addEventListener("keydown", event => {
  if (!el("achievements").open && !el("gallery").open && !el("artwork").open && !el("rules").open && !el("archive").open && !event.target.closest("a,button") && event.key === "Enter" && !event.repeat && !resultOverlay.hidden) {
    event.preventDefault();
    nextButton.click();
  }
});
function handleError(error) {
  setFeedback(error.message, "incorrect");
}
el("enlarge").onclick=()=>{
  const dialog=el("artwork");
  const img=dialog.querySelector("img");
  img.src=resultPortraitImage.src;
  img.alt=resultPortraitImage.alt;
  dialog.querySelector("p").textContent=img.alt;
  dialog.querySelector("small").textContent=resultPortraitCredit.textContent;
  dialog.showModal();
};
if(easy){
  document.querySelector("#rules p").textContent="Classic Easy · Start at 1,000 points. Each clue lowers the available score. A new recognised wrong guess gives a comparison and costs 50 points, down to a minimum of 100. Last chance replaces typing with four names. Pick once for 100 points or skip for zero.";
  document.querySelector("#rules p:last-child").textContent="A gold marker shows a place linked to this life. Each 10 points earns 1 XP in daily play. Complete all five for your streak.";
}
el("rules-button").onclick=()=>el("rules").showModal();
document.body.classList.add("untimed-game");
el("back-today").href="?level="+mode;
document.querySelectorAll(".switch").forEach(a=>a.href=practice?"?date="+date:"./");
if(category||weekly||reverse||drill){
  document.querySelectorAll("[data-archive]").forEach(b=>b.remove());
  document.querySelector(".atlas-heading .switch").textContent="← Back to home";
}
if(drill){
  document.body.classList.add("drill");
  document.querySelector(".atlas-heading h1").textContent="Training";
  el("gallery-open").textContent="Collection";
  const nav=document.querySelector("#training nav");
  nav.querySelector('[href*="level='+mode+'&"]').setAttribute("aria-current","page");
  document.querySelector(".daily-bar").replaceWith(nav);
  document.querySelector(".atlas-heading .switch").href="./";
  document.querySelector("#rules p").textContent="Identify people from the map and dates. Use as many clues as you like or reveal the answer. Each person appears once before the deck reshuffles. Change difficulty or return home at any time.";
  document.querySelectorAll("#rules p:not(:first-of-type)").forEach(p=>p.remove());
}
if(category){
  const change=document.querySelector(".atlas-heading .switch");
  change.href="./#categories";
  change.textContent="Change category";
  document.querySelector(".atlas-heading h1").textContent=label;
  document.querySelector("#rules p").textContent="Guess five "+label.toLowerCase()+" from the dates and map pins. Your score is separate from daily play. No XP, streaks or collection rewards are awarded.";
  document.querySelector("#rules p:last-child").textContent="Choose Play five more for another round or switch categories after the results.";
}
collectionBreadcrumb.textContent=category?"Free Play · Category":drill?"Free Play · Training · "+label:weekly?"Weekly · "+label:(reverse?"":"Classic · ")+label+" · "+(practice?"Practice ":"Daily ")+"#"+number+" · "+new Date(date).toLocaleDateString("en-GB",{day:"numeric",month:"short",timeZone:"UTC"});
if(!category&&!weekly&&!reverse&&!drill)setupArchive(practice?daily:historyLog,practice?historyLog:training,now,date,mode);
updateScore();
startRound().catch(handleError);
if(!category&&!drill)watchDay(weekly?theme.start:now,()=>location.replace("./"),weekly?d=>week(d).start:undefined);
