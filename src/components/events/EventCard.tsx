import type { CityEvent } from "@/types";
import { useApp } from "@/context/AppContext";
import { useToast } from "@/context/ToastContext";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { eventDateBadge, formatDate, formatEventRange, formatWeekday } from "@/lib/utils";
import { tr } from "@/i18n/runtime";
import { Icon } from "@/components/ui/Icon";
import { IconButton } from "@/components/ui/Button";
import { CategoryLabel } from "@/components/ui/Category";

interface EventCardProps {
  event: CityEvent;
  onOpen: (event: CityEvent) => void;
  variant?: "default" | "row";
}

export function EventCard({ event, onOpen, variant = "default" }: EventCardProps) {
  const { savedEventIds, toggleSaveEvent, placeMap } = useApp();
  const { toast } = useToast();
  const requireAuth = useRequireAuth();
  const saved = savedEventIds.includes(event.id);
  const place = placeMap[event.placeId];
  const date = eventDateBadge(event.dateISO);
  const placeName = place?.name ?? tr("Өскемен");

  const handleSave = () => {
    requireAuth(() => {
      toggleSaveEvent(event.id);
      toast({
        title: saved ? tr("Событие убрано") : tr("Событие сохранено"),
        description: event.title,
        variant: saved ? "info" : "success",
      });
    });
  };

  if (variant === "row") {
    return (
      <article className="card card-interactive relative flex min-w-0 items-center gap-3.5 p-3">
        <button
          type="button"
          onClick={() => onOpen(event)}
          className="absolute inset-0 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          aria-label={tr("Открыть событие") + ": " + event.title}
        />
        <div className="pointer-events-none flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-accent-soft font-mono text-accent-ink">
          <span className="text-xl font-medium leading-none">{date.day}</span>
          <span className="mt-1 text-[12px] font-medium leading-none">{date.month}</span>
        </div>
        <div className="pointer-events-none min-w-0 flex-1">
          <p className="line-clamp-2 text-sm font-semibold leading-snug text-fg">{event.title}</p>
          <p className="mt-0.5 truncate text-meta text-muted">
            <time dateTime={event.dateISO}>{date.weekday}, {formatEventRange(event.dateISO, event.endTime)}</time> · {placeName}
          </p>
        </div>
        <IconButton
          icon="bookmark"
          label={saved ? tr("Убрать событие из сохранённых") : tr("Сохранить событие")}
          size="sm"
          active={saved}
          onClick={handleSave}
          className="relative z-10"
        />
      </article>
    );
  }

  return (
    <article className="card card-interactive group relative flex h-full flex-col overflow-hidden">
      <button
        type="button"
        onClick={() => onOpen(event)}
        className="absolute inset-0 z-0 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
        aria-label={tr("Открыть событие") + ": " + event.title}
      />
      <div className="card-media pointer-events-none">
        <img
          src={event.image}
          alt=""
          className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.03]"
          loading="lazy"
        />
        <span className="badge absolute left-3 top-3 bg-surface/95 text-fg shadow-card">
          <Icon name="calendarDays" size={14} />
          {formatDate(event.dateISO, { day: "numeric", month: "long" })}
        </span>
        <IconButton
          icon="bookmark"
          label={saved ? tr("Убрать событие из сохранённых") : tr("Сохранить событие")}
          variant="media"
          active={saved}
          onClick={handleSave}
          className="pointer-events-auto absolute right-3 top-3 z-10"
        />
      </div>

      <div className="card-body pointer-events-none relative z-0">
        <h3 className="card-title">{event.title}</h3>
        <p className="flex items-center gap-1.5 text-meta text-muted">
          <Icon name="clock" size={14} />
          <time dateTime={event.dateISO}>{formatWeekday(event.dateISO)}, {formatEventRange(event.dateISO, event.endTime)}</time>
        </p>
        <p className="flex items-center gap-1.5 text-sm text-muted">
          <Icon name="location" size={14} className="shrink-0" />
          <span className="truncate">{placeName}</span>
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <span className="flex min-w-0 items-center gap-1.5 text-meta text-muted">
            <Icon name="ticket" size={14} className="shrink-0" />
            <span className="truncate font-mono">{event.priceLabel}</span>
          </span>
          <CategoryLabel category={event.category} />
        </div>
      </div>
    </article>
  );
}

export function EventCardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="card-media skeleton rounded-xl" />
      <div className="space-y-3 p-4">
        <div className="skeleton h-3 w-2/5" />
        <div className="skeleton h-4 w-4/5" />
        <div className="skeleton h-3 w-3/5" />
      </div>
    </div>
  );
}
