import test from "node:test";
import assert from "node:assert/strict";
import people from "../data/people.js";
import facts from "../data/facts.js";
import {categories,categoryDeck} from "../js/categories.js";
test("each category supports two independent five-person rounds and shareable order",()=>{
 for(const key of Object.keys(categories)){
   const deck=categoryDeck(people,facts,key,47);
   assert(deck.length>=10,key);
   assert.equal(new Set(deck.map(p=>p.id)).size,deck.length);
   assert.deepEqual(deck,categoryDeck(people,facts,key,47));
 }
});
test("prefer primary occupations to incidental tags",()=>{
 const names=key=>categoryDeck(people,facts,key,12).map(p=>p.name);
 assert(names("politicians").includes("Winston Churchill"));
 assert(names("painters").includes("Frida Kahlo"));
 assert(names("painters").includes("Pablo Picasso"));
 assert(!names("painters").includes("Akira Kurosawa"));
 assert(!names("politicians").includes("Abbas the Great"));
});
