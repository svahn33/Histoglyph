import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

test("every calendar day has six distinct historical events, including leap day",()=>{
  for(let m=1;m<=12;m++){
    const file=new URL("../data/history/"+String(m).padStart(2,"0")+".json",import.meta.url);
    const month=JSON.parse(readFileSync(file,"utf8"));
    const count=new Date(Date.UTC(2024,m,0)).getUTCDate();
    assert.equal(Object.keys(month).length,count);
    for(let d=1;d<=count;d++){
      const rows=month[String(d).padStart(2,"0")];
      assert.equal(rows.length,6);
      assert.equal(new Set(rows.map(([year])=>year)).size,6);
      assert.equal(new Set(rows.map(([,text])=>text)).size,6);
      for(const [year,text] of rows){
        assert(Number.isInteger(year)&&year!==0);
        assert(text.length>20&&!/\bpictured\b|<[^>]+>/i.test(text),text);
      }
    }
  }
});
