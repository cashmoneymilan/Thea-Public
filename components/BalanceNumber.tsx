"use client";

import { useState, useRef, useEffect, useCallback } from "react";

export type Currency = "USD" | "GBP" | "EUR" | "CAD";

const CURRENCY_SYMBOLS: Record<Currency, string> = {
  USD: "$",
  GBP: "£",
  EUR: "€",
  CAD: "$",
};

export function formatBalance(amount: number, currency: Currency): string {
  const symbol = CURRENCY_SYMBOLS[currency];
  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(amount));
  return amount < 0 ? `-${symbol}${formatted}` : `${symbol}${formatted}`;
}

export interface PricedItem {
  description: string;
  price: string;
  spaceName: string;
}

interface BalanceNumberProps {
  bankName: string;
  bankBalance: number;
  totalDeductions: number;
  currency: Currency;
  pricedItems: PricedItem[];
  onUpdate: (updates: { bankName?: string; bankBalance?: number }) => void;
  onCurrencyChange: (currency: Currency) => void;
}

export default function BalanceNumber({
  bankName,
  bankBalance,
  totalDeductions,
  currency,
  pricedItems,
  onUpdate,
  onCurrencyChange,
}: BalanceNumberProps) {
  const [editingBalance, setEditingBalance] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [balanceInput, setBalanceInput] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [hovering, setHovering] = useState(false);
  const balanceRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  const netBalance = bankBalance - totalDeductions;

  useEffect(() => {
    if (editingBalance && balanceRef.current) {
      balanceRef.current.focus();
      balanceRef.current.select();
    }
  }, [editingBalance]);

  useEffect(() => {
    if (editingName && nameRef.current) {
      nameRef.current.focus();
      nameRef.current.select();
    }
  }, [editingName]);

  const commitBalance = useCallback(() => {
    const cleaned = balanceInput.replace(/[^0-9.]/g, "");
    const parsed = parseFloat(cleaned);
    if (Number.isFinite(parsed) && parsed >= 0 && parsed < 1e10) {
      onUpdate({ bankBalance: parsed });
    }
    setEditingBalance(false);
  }, [balanceInput, onUpdate]);

  const commitName = useCallback(() => {
    onUpdate({ bankName: nameInput.trim() || "bank" });
    setEditingName(false);
  }, [nameInput, onUpdate]);

  const cycleCurrency = useCallback(() => {
    const order: Currency[] = ["USD", "GBP", "EUR", "CAD"];
    const idx = order.indexOf(currency);
    onCurrencyChange(order[(idx + 1) % order.length]);
  }, [currency, onCurrencyChange]);

  return (
    <div
      className="relative z-[80]"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
    >
      {/* Bank name */}
      {editingName ? (
        <input
          ref={nameRef}
          type="text"
          value={nameInput}
          onChange={(e) => setNameInput(e.target.value)}
          onBlur={commitName}
          onKeyDown={(e) => {
            if (e.key === "Enter") commitName();
            if (e.key === "Escape") setEditingName(false);
          }}
          aria-label="Fund name" className="bg-transparent text-[17px] italic tracking-wider opacity-50 outline-none border-b border-current/20 w-48 cursor-text"
        />
      ) : (
        <button
          onClick={() => {
            setNameInput(bankName);
            setEditingName(true);
          }}
          className="thea-button-text justify-start p-0 text-[17px] opacity-70 transition-opacity hover:opacity-100"
        >
          {bankName || "click to name account"}
        </button>
      )}

      {/* Balance number */}
      {editingBalance ? (
        <input
          ref={balanceRef}
          type="text"
          value={balanceInput}
          onChange={(e) => setBalanceInput(e.target.value)}
          onBlur={commitBalance}
          onKeyDown={(e) => {
            if (e.key === "Enter") commitBalance();
            if (e.key === "Escape") setEditingBalance(false);
          }}
          aria-label="Fund amount" inputMode="decimal" className="mt-1 block bg-transparent text-[25px] tracking-wide opacity-80 outline-none border-b border-current/20 w-48 cursor-text"
        />
      ) : (
        <div className="flex items-baseline gap-2">
          <button
            onClick={() => {
              setBalanceInput(bankBalance.toString());
              setEditingBalance(true);
            }}
            className="group cursor-text bg-transparent text-left outline-none"
          >
            <span aria-live="polite" className="text-[25px] tracking-wide opacity-80 group-hover:opacity-100 transition-opacity">
              {formatBalance(netBalance, currency)}
            </span>
          </button>
          <button
            onClick={cycleCurrency}
            className="thea-button-text min-h-7 px-1 text-[13px] opacity-70 transition-opacity hover:opacity-100"
            title="Change currency"
          >
            {currency}
          </button>
        </div>
      )}

      {/* Deductions summary — always visible when items exist */}
      {totalDeductions > 0 && (
        <span className="block text-[13px] italic opacity-70 mt-0.5 tracking-wider">
          {formatBalance(bankBalance, currency)} &minus; {formatBalance(totalDeductions, currency)} in items
        </span>
      )}

      {/* Inline breakdown — appears on hover under the existing text */}
      {hovering && pricedItems.length > 0 && !editingBalance && (
        <div className="thea-overlay-surface absolute mt-1.5 flex flex-col gap-0.5 p-3 rounded-md">
          {pricedItems.map((item, i) => (
            <div key={i} className="flex justify-between gap-4 text-[10px] italic">
              <span className="opacity-70 truncate max-w-[140px]">
                {item.description || "Untitled"}
              </span>
              <span className="opacity-70 whitespace-nowrap">
                &minus;{item.price}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
