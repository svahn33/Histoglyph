import { DetailedWorldMap } from "./offline-world-map.js";
import people from "../data/people.js";
import {today, challenge, matches, streak} from "./daily.js";

const date = today();
const rounds = challenge(people, date);
const roundCount = rounds.length;
const storageKey = "histoglyph.daily.v1";
let historyLog = {};
try { historyLog = JSON.parse(localStorage.getItem(storageKey)) || {}; } catch {}
// Keep earlier days for streaks. Archive today's answers if the lineup changed.
const previous = historyLog[date];
if (previous?.some((result, i) => result.id !== rounds[i]?.id)) {
  try {
    localStorage.setItem(storageKey + ".archive." + date, JSON.stringify(previous));
  } catch {}
  delete historyLog[date];
}
const results = historyLog[date] ||= [];
let currentRound = results.length + 1;
let currentRoundHintUsed = false;
let roundFinished = true;
let gameFinished = false;
const showPlacesInitially = false;

const el = id => document.querySelector(`#${id}`);
const roundNumberElement = el("round-number");
const roundTotalElement = el("round-total");
const scoreElement = el("score");
const scoreLabelElement = el("score-label");
const roundTimerElement = el("round-timer");
const timerHudItem = el("timer-hud-item");
const timingSettingSummary = el("timing-setting-summary");
const placeSettingSummary = el("place-setting-summary");
const roundSettingSummary = el("round-setting-summary");
const difficultySettingSummary = el("difficulty-setting-summary");
const birthYearSettingSummary = el("birth-year-setting-summary");
const countdownOverlay = el("round-countdown");
const countdownValue = el("countdown-value");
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
const newGameButton = el("new-game-button");
const dataWarning = el("data-warning");
const collectionTitle = el("collection-title");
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
const gameSummaryHints = el("game-summary-hints");
const playAgainButton = el("play-again-button");
const worldMap = new DetailedWorldMap(el("game-map"));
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
  hintButton.disabled = !enabled || currentRoundHintUsed;
}
const narrowScreen = matchMedia("(max-width: 760px)");
function placeResult() {
  if (narrowScreen.matches) guessForm.before(resultOverlay);
  else countdownOverlay.after(resultOverlay);
}
placeResult();
narrowScreen.addEventListener("change", placeResult);

function clearResultPortrait() {
  resultPortraitImage.onload = resultPortraitImage.onerror = null;
  resultPortrait.hidden = true;
  resultPortraitImage.removeAttribute("src");
  resultPortraitImage.alt = "";
  resultPortraitCredit.textContent = "";
  resultPortraitCredit.removeAttribute("href");
  resultPortraitCreditRow.hidden = true;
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
  await worldMap.fitToLocations(locations);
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
  resultStatusElement.textContent = status;
  resultPersonNameElement.textContent = result.person_name;
  showResultOccupations({...result, occupations: result.occupations.filter(o => o !== "historical-figure")});
  const person = rounds[currentRound - 1];
  resultMetricElement.textContent = ["birth", "death"].map(event =>
    formatYear(person[event + "_year"]) + " · " + person[event + "_place"].name
  ).join("\n");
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
    if (license) resultPortraitCredit.href = license[1];
    resultPortraitImage.src = "assets/portraits/" + person.portrait;
  }
  const isFinalRound = currentRound >= roundCount;
  resultInstructionElement.textContent = isFinalRound
    ? "Press Enter or choose See results"
    : "Press Enter for the next round";
  nextButton.textContent = isFinalRound ? "See results" : "Next person";
  resultOverlay.classList.add(`round-result--${statusClass}`);

  resultOverlay.hidden = false;
}
function endMessage(accuracy) {
  if (accuracy >= 100) return "Perfect run — you did not miss a single person.";
  if (accuracy >= 80) return "Excellent work — history clearly knows your name.";
  if (accuracy >= 60) return "Strong finish — a very solid run through history.";
  if (accuracy >= 40) return "Nice work — you uncovered a good part of the story.";
  return "Every round adds another piece to the historical puzzle.";
}

function updateScore() {
  scoreElement.textContent = results.filter(r => r.correct).length;
}

async function startRound() {
  if (currentRound > roundCount) return showGameOver();
  roundFinished = true;
  setControls(false);
  hideResult();
  hintPanel.hidden = true;
  hintButton.textContent = "Hint";
  currentRoundHintUsed = false;
  roundNumberElement.textContent = currentRound;
  difficultySettingSummary.textContent = "Difficulty " + rounds[currentRound - 1].difficulty + "/5";
  guessInput.value = "";
  setFeedback("");
  await renderClue(rounds[currentRound - 1]);
  roundFinished = false;
  setControls(true);
  guessInput.focus({preventScroll:true});
}

async function finish(correct) {
  if (roundFinished) return;
  roundFinished = true;
  setControls(false);
  const person = rounds[currentRound - 1];
  results.push({id: person.id, correct, hint: currentRoundHintUsed});
  try {
    localStorage.setItem(storageKey, JSON.stringify({...JSON.parse(localStorage.getItem(storageKey) || "{}"), [date]: results}));
  } catch { collectionDescription.textContent = "Storage unavailable. Progress lasts until you leave this page."; }
  updateScore();
  await renderClue(person, true);
  setFeedback("");
  nextButton.disabled = false;
  showRoundResult({person_name: person.name, occupations: person.occupations, outcome: correct ? "correct" : "revealed"});
}

function showGameOver() {
  gameFinished = true;
  resultOverlay.hidden = true;
  const correctAnswers = results.filter(r => r.correct).length;
  const hintsUsed = results.filter(r => r.hint).length;
  const accuracy = correctAnswers * 20;
  gameSummaryCollection.textContent = date + " · Life & Death Map";
  gameSummaryMessage.textContent = endMessage(accuracy);
  gameSummaryCorrect.textContent = correctAnswers + " / 5";
  gameSummaryAccuracy.textContent = accuracy + "%";
  gameSummaryHints.textContent = hintsUsed;
  gameSummaryMode.textContent = streak(historyLog, date) + " d";
  gameSummaryMainLabel.textContent = "Today’s result";
  gameSummaryMainValue.textContent = results.map(r => r.correct ? "🟩" : "⬜").join("");
  gameSummaryMainValue.style.fontSize = "clamp(20px, 6vw, 36px)";
  gameSummaryMainDetail.textContent = "Next challenge at midnight in Stockholm";
  gameSummaryModal.hidden = false;
  document.body.classList.add("game-summary-open");
  playAgainButton.focus();
}

playAgainButton.onclick = async () => {
  const text = "Histoglyph " + date + " " + gameSummaryMainValue.textContent + " https://histoglyph.com/";
  try { await navigator.clipboard.writeText(text); playAgainButton.textContent = "Copied!"; }
  catch { gameSummaryMessage.textContent = text; }
};
guessForm.onsubmit = event => {
  event.preventDefault();
  if (roundFinished) return;
  if (matches(rounds[currentRound - 1], guessInput.value)) return finish(true);
  setFeedback("Try again or choose I don’t know.", "incorrect");
  guessInput.select();
};
hintButton.onclick = () => {
  if (roundFinished) return;
  const person = rounds[currentRound - 1];
  currentRoundHintUsed = true;
  hintButton.disabled = true;
  hintPanel.hidden = false;
  hintText.textContent = person.occupations.filter(o => o !== "historical-figure").slice(0,3)
    .map(formatOccupationTag).join(" · ") || "First letter: " + person.name[0];
};
revealButton.onclick = () => finish(false);
nextButton.onclick = () => {
  if (resultOverlay.hidden || gameFinished) return;
  currentRound++;
  startRound().catch(handleError);
};
document.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.repeat && !resultOverlay.hidden) {
    event.preventDefault();
    nextButton.click();
  }
});
function handleError(error) {
  setFeedback(error.message, "incorrect");
}
timerHudItem.hidden = true;
document.body.classList.add("untimed-game");
collectionBreadcrumb.textContent = "Daily challenge · " + date;
collectionDescription.textContent = "Identify five people from their birth and death dates and places. Everyone plays the same five today.";
scoreLabelElement.textContent = "Correct";
roundTotalElement.textContent = roundCount;
updateScore();
startRound().catch(handleError);
setInterval(() => { if (today() !== date) location.reload(); }, 30000);
