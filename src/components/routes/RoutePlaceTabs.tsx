import type { KeyboardEvent } from "react";
import { categories, categoryMap } from "@/data/categories";
import { tr } from "@/i18n/runtime";
import type { CategoryId } from "@/types";
import { cn } from "@/lib/utils";
import { CategoryIcon } from "@/components/ui/Category";

export type RoutePlaceTab = "all" | CategoryId;

interface RoutePlaceTabsProps {
  available: ReadonlySet<CategoryId>;
  value: RoutePlaceTab;
  onChange: (value: RoutePlaceTab) => void;
  panelId: string;
}

export function RoutePlaceTabs({ available, value, onChange, panelId }: RoutePlaceTabsProps) {
  const tabs: RoutePlaceTab[] = ["all", ...categories.filter(({ id }) => available.has(id)).map(({ id }) => id)];

  function handleKey(event: KeyboardEvent<HTMLDivElement>) {
    const activeIndex = tabs.indexOf(value);
    const lastIndex = tabs.length - 1;
    const nextIndex = event.key === "ArrowRight" ? (activeIndex + 1) % tabs.length
      : event.key === "ArrowLeft" ? (activeIndex + lastIndex) % tabs.length
      : event.key === "Home" ? 0
      : event.key === "End" ? lastIndex
      : -1;
    if (nextIndex < 0) return;
    event.preventDefault();
    onChange(tabs[nextIndex]);
    event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[nextIndex]?.focus();
  }

  return (
    <div className="flex flex-wrap gap-2" role="tablist" aria-label={tr("Категории выбранных мест")} onKeyDown={handleKey}>
      {tabs.map((tab) => (
        <button
          key={tab}
          id={`${panelId}-${tab}`}
          role="tab"
          type="button"
          aria-selected={value === tab}
          aria-controls={panelId}
          tabIndex={value === tab ? 0 : -1}
          onClick={() => onChange(tab)}
          className={cn("chip min-h-10", value === tab && "chip-active")}
        >
          {tab === "all" ? tr("Все") : <><CategoryIcon category={tab} />{categoryMap[tab].shortLabel}</>}
        </button>
      ))}
    </div>
  );
}
