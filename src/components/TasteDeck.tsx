"use client";

import { useMemo, useRef, useState } from "react";
import { DishPhoto } from "@/components/DishPhoto";
import { applyTasteVote, EMPTY_TASTE, tasteDeckRecipes, type TastePrefs } from "@/lib/taste";
import type { MenuModeId } from "@/lib/types";

export function TasteDeck({
  mode,
  onClose,
  onDone,
}: {
  mode: MenuModeId;
  onClose: () => void;
  onDone: (prefs: TastePrefs) => void;
}) {
  const cards = useMemo(() => tasteDeckRecipes(mode), [mode]);
  const [index, setIndex] = useState(0);
  const [prefs, setPrefs] = useState<TastePrefs>(EMPTY_TASTE);
  const [fly, setFly] = useState<"left" | "right" | null>(null);
  const startX = useRef<number | null>(null);
  const card = cards[index];

  function vote(liked: boolean) {
    if (!card || fly) return;
    const nextPrefs = applyTasteVote(prefs, card, liked);
    setPrefs(nextPrefs);
    setFly(liked ? "right" : "left");
    window.setTimeout(() => {
      const nextIndex = index + 1;
      setFly(null);
      if (nextIndex >= cards.length) {
        onDone(nextPrefs);
        return;
      }
      setIndex(nextIndex);
    }, 280);
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    startX.current = event.clientX;
  }

  function onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (startX.current == null) return;
    const delta = event.clientX - startX.current;
    startX.current = null;
    if (delta > 70) vote(true);
    if (delta < -70) vote(false);
  }

  return (
    <div className="recipe-modal-backdrop" onClick={onClose} role="presentation">
      <div className="taste-deck" role="dialog" aria-modal="true" aria-label="Подобрать по вкусу" onClick={(event) => event.stopPropagation()}>
        <div className="taste-deck-head">
          <div>
            <p className="recipe-kicker">10 карточек · по желанию</p>
            <h2 className="serif text-[26px] leading-tight">Выбрать любимые блюда</h2>
          </div>
          <button type="button" className="recipe-close taste-close" onClick={onClose} aria-label="Закрыть">
            ✕
          </button>
        </div>
        {card ? (
          <>
            <div
              className={`taste-card ${fly === "left" ? "fly-left" : ""} ${fly === "right" ? "fly-right" : ""}`}
              onPointerDown={onPointerDown}
              onPointerUp={onPointerUp}
            >
              <DishPhoto name={card.name} groups={card.baseGroups} className="taste-photo" />
              <div className="taste-card-body">
                <h3>{card.name}</h3>
                <p className="taste-caption">{card.description}</p>
                <div className="taste-tags">
                  <span>{card.minutes} мин</span>
                  {card.baseGroups.slice(0, 2).map((group) => {
                    const label = groupLabel(group);
                    return label ? <span key={group}>{label}</span> : null;
                  })}
                </div>
              </div>
            </div>
            <p className="taste-progress">
              {index + 1} / {cards.length}
            </p>
            <div className="taste-actions">
              <button type="button" className="taste-no" onClick={() => vote(false)} aria-label="Не нравится">
                ✕
              </button>
              <button type="button" className="taste-yes" onClick={() => vote(true)} aria-label="Нравится">
                ❤
              </button>
            </div>
          </>
        ) : (
          <p className="muted">Недостаточно блюд для этой подборки.</p>
        )}
      </div>
    </div>
  );
}

function groupLabel(group: string) {
  const map: Record<string, string> = {
    soup: "суп",
    salad: "салат",
    chicken: "курица",
    fish: "рыба",
    pasta: "паста",
    porridge: "каша",
    potato: "картофель",
    rice: "рис",
    eggs: "яйца",
    cottage_cheese: "творог",
    pancakes: "блины",
    sandwich: "бутерброд",
    beef: "говядина",
    pork: "свинина",
    turkey: "индейка",
  };
  return map[group] ?? "";
}

