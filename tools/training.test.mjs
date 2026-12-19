import {rankOf} from "../js/eras.js";
import test from "node:test";
import assert from "node:assert/strict";
import people from "../data/people.js";
import {levels,trainingDeck} from "../js/daily.js";
import {restorePortrait} from "../js/discovery.js";

test("training covers each difficulty exactly once per cycle",()=>{
  for(const [mode,ranks] of Object.entries(levels)){
    const eligible=people.filter(p=>ranks.includes(rankOf(p)));
    const deck=trainingDeck(people,mode);
    assert.equal(deck.length,eligible.length);
    assert.deepEqual(new Set(deck),new Set(eligible));
    assert.notEqual(trainingDeck(people,mode,deck.at(-1).id)[0].id,deck.at(-1).id);
  }
});
test("previous portrait costs survive the switch to three stages",()=>{
  for(const [stage,spent] of [0,15,30,50,75].entries()){
    const restored=restorePortrait({stage});
    assert.equal(restored.spent,spent);
    assert(restored.stage<=3);
    assert.deepEqual(restorePortrait({...restored,portraitVersion:2}),restored);
  }
});
