import { useNavigate } from "react-router-dom";
import type { Place } from "@/types";
import { useApp } from "@/context/AppContext";
import { useToast } from "@/context/ToastContext";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { cn, priceLabel } from "@/lib/utils";
import { track } from "@/lib/analytics";
import { tr } from "@/i18n/runtime";
import { onboardingGate } from "@/components/onboarding/Onboarding";
import { categoryMap } from "@/data/categories";
import { CategoryIcon } from "@/components/ui/Category";
import { Icon } from "@/components/ui/Icon";
import { Button } from "@/components/ui/Button";

interface PlaceCardProps {
  place: Place;
  onOpen?: (place: Place) => void;
  variant?: "default" | "compact";
}

/**
 * Карточка места. Весь блок открывает подробности, а кнопки действий стоят
 * над ним (z-index), поэтому их можно нажимать независимо.
 */
export function PlaceCard({ place, onOpen, variant = "default" }: PlaceCardProps) {
  const { favorites, toggleFavorite, draft, addPlaceToDraft } = useApp();
  const { toast } = useToast();

  const requireAuth = useRequireAuth();
  const navigate = useNavigate();
  const favorite = favorites.includes(place.id);
  const inDraft = Boolean(draft?.stops.some((stop) => stop.placeId === place.id));

  const handleFavorite = () => {
    requireAuth(() => {
      if (!onboardingGate.gate()) return;
      toggleFavorite(place.id);
      track("place_favorite", { place_id: place.id, saved: !favorite });
      toast({
        title: favorite ? tr("Убрано из избранного") : tr("Сохранено в избранное"),
        description: place.name,
        variant: favorite ? "info" : "success",
      });
    });
  };

  const handleAddRoute = () => {
    requireAuth(() => {
      if (!onboardingGate.gate()) return;
      const result = addPlaceToDraft(place.id);
      if (result === "exists") {
        toast({ title: tr("Место уже в маршруте"), description: tr("Откройте конструктор, чтобы изменить порядок."), variant: "info" });
        return;
      }
      track("place_in_route", { place_id: place.id });
      toast({
        title: tr("Добавлено в маршрут"),
        description: place.name,
        action: { label: tr("Открыть конструктор"), onClick: () => navigate("/routes/new") },
      });
    }, tr("Войдите, чтобы добавлять места в маршрут"));
  };

  if (variant === "compact") {
    return (
      <article className="card card-interactive relative flex items-center gap-3 p-2.5">
        <button
          type="button"
          onClick={() => onOpen?.(place)}
          className="absolute inset-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          aria-label={tr("Открыть место") + ": " + place.name}
        />
        <img src={place.image} alt="" className="pointer-events-none h-14 w-14 shrink-0 rounded-lg object-cover" loading="lazy" />
        <div className="pointer-events-none min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-fg">{place.name}</p>
          <p className="mt-0.5 flex items-center gap-1.5 truncate text-meta text-muted">
            <CategoryIcon category={place.category} size={13} />
            {categoryMap[place.category].shortLabel} · {place.district}
          </p>
        </div>
        <button
          type="button"
          onClick={handleFavorite}
          aria-label={favorite ? tr("Убрать из избранного") : tr("В избранное")}
          aria-pressed={favorite}
          className={cn("relative z-10 flex h-9 w-9 items-center justify-center rounded-full transition-colors", favorite ? "bg-danger-soft text-danger-ink" : "text-muted hover:text-fg")}
        >
          <Icon name="heart" size={16} />
        </button>
      </article>
    );
  }

  return (
    <article className="card card-interactive group relative flex h-full flex-col overflow-hidden">
      <button
        type="button"
        onClick={() => onOpen?.(place)}
        className="absolute inset-0 z-0 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
        aria-label={tr("Открыть место") + ": " + place.name}
      />
      <div className="card-media pointer-events-none">
        <img
          src={place.image}
          alt=""
          className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.03]"
          loading="lazy"
        />
        <button
          type="button"
          onClick={handleFavorite}
          aria-label={favorite ? tr("Убрать из избранного") : tr("В избранное")}
          aria-pressed={favorite}
          className={cn(
            "pointer-events-auto absolute right-2 top-2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-surface text-fg shadow-card transition-colors hover:bg-accent-soft hover:text-accent-ink",
            favorite && "bg-danger-soft text-danger-ink hover:bg-danger-soft hover:text-danger-ink",
          )}
        >
          <Icon name="heart" size={16} />
        </button>
      </div>

      <div className="card-body pointer-events-none relative z-0">
        <h3 className="card-title">{place.name}</h3>
        <p className="flex items-center gap-1.5 text-meta text-muted">
          <CategoryIcon category={place.category} size={14} />
          <span className="truncate">
            {categoryMap[place.category].shortLabel} · {place.district}
          </span>
        </p>
        <p className="line-clamp-2 text-sm leading-relaxed text-muted">{place.shortDescription}</p>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-2 gap-y-2 pt-2">
          <span className="font-mono text-[12px] font-medium text-muted">{priceLabel(place.priceLevel)}</span>
          <Button
            size="sm"
            variant="soft"
            icon={inDraft ? "check" : "plus"}
            onClick={handleAddRoute}
            className="pointer-events-auto relative z-10 px-2.5"
          >
            {inDraft ? tr("В маршруте") : tr("В маршрут")}
          </Button>
        </div>
      </div>
    </article>
  );
}

export function PlaceCardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="card-media skeleton rounded-xl" />
      <div className="space-y-3 p-4">
        <div className="skeleton h-3 w-1/3" />
        <div className="skeleton h-4 w-3/4" />
        <div className="skeleton h-3 w-full" />
        <div className="skeleton h-3 w-4/5" />
      </div>
    </div>
  );
}
