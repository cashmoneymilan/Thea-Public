"use client";

import { useState, useEffect } from "react";
import BalanceNumber from "@/components/BalanceNumber";
import Canvas from "@/components/Canvas";
import BrandMark from "@/components/BrandMark";
import GridCard from "@/components/GridCard";
import { budget, readFund, money, nextChoice, type Fund } from "@/lib/board";
import type { Currency } from "@/lib/exchange-rates";
import boards from "@/lib/boards.json";

const labels = ["Summer ’26", "Apartment", "Wheels", "Gifts", "Union"];
const emptyFund = (board: typeof boards[number]): Fund => ({
  bankName: board.bankName, bankBalance: board.amount, currency:board.currency as Currency, choices:{}
});

export default function DemoBoardExperience() {
  const [index,setIndex] = useState(0);
  const [funds,setFunds] = useState(() => boards.map(emptyFund));
  const [storage,setStorage] = useState<"loading"|"local"|"session">("loading");
  useEffect(() => {
    try {
      setFunds(boards.map(board => readFund(localStorage.getItem("thea-board-v1-"+board.id),emptyFund(board),board.items)));
      setStorage("local");
    } catch { setStorage("session"); }
    const select = () => setIndex(Math.max(0,boards.findIndex(b=>b.id === location.hash.slice(1))));
    select();
    window.addEventListener("hashchange",select);
    return () => window.removeEventListener("hashchange",select);
  }, []);
  const board = boards[index];
  const fund = funds[index];
  function update(patch: Partial<Fund>) {
    if (storage === "loading") return;
    const next = {...fund,...patch};
    try { localStorage.setItem("thea-board-v1-"+board.id,JSON.stringify(next)); }
    catch { setStorage("session"); }
    setFunds(prev => prev.map((f,i)=>i===index?next:f));
  }

  return <Canvas variant="white">
    <header className="thea-page flex flex-wrap items-center justify-between gap-3" style={{paddingTop:"var(--thea-safe-top)"}}>
      <BalanceNumber key={board.id} {...fund} {...budget(board.items, fund, board.name)} onUpdate={update}
        onCurrencyChange={currency=>update({currency,bankBalance:money(fund.bankBalance,fund.currency,currency)})} />
      <nav aria-label="Boards" className="order-last flex w-full gap-3 overflow-auto sm:gap-5 lg:order-none lg:w-auto text-[15px]">
        {boards.map((b,i)=><a key={b.id} href={"#"+b.id} aria-current={i===index?"page":undefined}
          className={`thea-button-text whitespace-nowrap ${i===index?"underline":"opacity-70 hover:opacity-100"}`}>{labels[i]}</a>)}
      </nav>
      <a href="https://buildthea.com/" aria-label="Open the full Thea site"><BrandMark tone="dark"/></a>
    </header>
    <main key={board.id} className="thea-workspace-page overflow-auto pb-24 mt-1.5">
      <div className="flex flex-wrap justify-between gap-2 text-[15px] italic py-3">
        <p>Tap once to consider, twice to commit, and again to undo. Only commitments affect your balance.</p>
        <p className="opacity-70">Sample exchange rates · {storage==="local"?"Saved on this device":"Session only"}</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
        {board.items.map(item=><GridCard key={item.id} image={item} state={fund.choices[item.id]??"dreaming"}
          onSelect={()=>update({choices:{...fund.choices,[item.id]:nextChoice(fund.choices[item.id])}})} />)}
      </div>
    </main>
  </Canvas>;
}
