"use client";

import { cursorForCanvasState } from "@/lib/canvas-cursor";
import { isFinanciallyCommitted, type ProductDecisionState } from "@/lib/artifact-state";
import { nextChoice, type Item } from "@/lib/board";

export default function GridCard({image, state, onSelect}: {
  image: Item;
  state: ProductDecisionState;
  onSelect: () => void;
}) {
  const selectable = image.kind === "product" && Boolean(image.price);
  const selected = selectable && isFinanciallyCommitted(state);
  const content = <>
    <div className={`aspect-square overflow-hidden rounded-md border transition-colors bg-[#e8e3dd] ${selected ? "border-[#2a2520]/45" : "border-current/8"}`}>
      <img src={image.src} alt={image.description} referrerPolicy="no-referrer"
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
    </div>
    <div className="mt-1.5 px-0.5">
      <p className="text-[15px] italic truncate opacity-85" title={image.description}>{image.description}</p>
      <div className="flex flex-wrap items-center gap-1.5 mt-0.5 text-[13px]">
        {image.price && <span className="opacity-70">{image.price} {image.currency}</span>}
        <span className={selected ? "font-medium underline" : "italic opacity-70"}>
          {selectable ? state : image.kind === "reference" ? "reference" : "unpriced"}
        </span>
      </div>
    </div>
  </>;
  if (!selectable) return <div className="overflow-hidden">{content}</div>;
  return <button type="button" className="group text-left transition-all overflow-hidden"
      aria-label={`${image.description}, ${image.price} ${image.currency}, ${state}. Change to ${nextChoice(state)}`}
      style={{cursor:cursorForCanvasState("hovering-control")}} onClick={onSelect}>
    {content}
  </button>;
}
