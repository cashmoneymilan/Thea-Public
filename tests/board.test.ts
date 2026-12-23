import { test } from "node:test";
import assert from "node:assert/strict";
import boards from "../lib/boards.json" with {type:"json"};
import { budget, nextChoice, readFund, type Fund } from "../lib/board.ts";
test("Thea's Summer board keeps considering free and converts the Canadian shoe price on commitment",()=>{
  const summer = boards[0], shoe = summer.items.find(item=>item.description.includes("MR993GL"))!;
  const start: Fund = {bankName:summer.bankName,bankBalance:summer.amount,currency:"USD",choices:{}};
  let fund = readFund(null,start,summer.items);
  assert.equal(shoe.currency,"CAD");
  const left = () => Math.round((fund.bankBalance-budget(summer.items,fund,summer.name).totalDeductions)*100)/100;
  const click = () => {fund = {...fund,choices:{...fund.choices,[shoe.id]:nextChoice(fund.choices[shoe.id])}}};
  click(); assert.equal(left(),2400);
  click(); assert.equal(left(),2253.24);
  fund = readFund(JSON.stringify(fund),start,summer.items);
  assert.equal(left(),2253.24);
  assert.equal(budget(summer.items,{...fund,currency:"CAD"},summer.name).totalDeductions,204);
  click(); assert.equal(left(),2400);
  assert.deepEqual(readFund("broken",start,summer.items),start);
});
