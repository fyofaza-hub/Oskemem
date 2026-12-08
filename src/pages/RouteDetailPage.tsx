import { useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { categoryMap } from "@/data/categories";
import { useApp } from "@/context/AppContext";
import { useToast } from "@/context/ToastContext";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { cn, durationLabel, pluralizeStops, shareLink } from "@/lib/utils";
import { downloadOfflineRoute } from "@/lib/offlineRoute";
import { tr } from "@/i18n/runtime";
import { Avatar } from "@/components/ui/Avatar";
import { Button, ButtonLink, IconButton } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/Bits";
import { Icon } from "@/components/ui/Icon";
import { MapView } from "@/components/map/MapView";
import { RouteCard } from "@/components/routes/RouteCard";

export function RouteDetailPage() {
  const { id } = useParams();
  const {
    getRoute,
    getUser,
    savedRouteIds,
    toggleSaveRoute,
    copyRoute,
    startDraft,
    routes,
    placeMap,
  } = useApp();
  const { toast } = useToast();
  const requireAuth = useRequireAuth();
  const navigate = useNavigate();
  const [activeStopId, setActiveStopId] = useState<string | null>(null);
  const overviewRef = useRef<HTMLElement>(null);

  const route = id ? getRoute(id) : undefined;

  if (!route) {
    return (
      <div className="page-wrap">
        <EmptyState
          icon="routes"
          title={tr("Маршрут не найден")}
          description={tr("Возможно, он был создан в другом браузере или ссылка устарела. В библиотеке есть готовые сценарии.")}
          action={
            <ButtonLink to="/routes" variant="primary" icon="arrowLeft">
              {tr("К маршрутам")}
            </ButtonLink>
          }
        />
      </div>
    );
  }

  const author = getUser(route.authorId);
  const saved = savedRouteIds.includes(route.id);
  const stopPlaces = route.stops.flatMap((stop) => {
    const place = placeMap[stop.placeId];
    return place ? [{ stop, place }] : [];
  });
  const markers = stopPlaces.map(({ place }) => ({
    id: place.id,
    name: place.name,
    coords: place.coords,
    category: place.category,
  }));
  const points = stopPlaces.map(({ place }) => place.coords);
  const related = routes
    .filter(
      (item) =>
        item.id !== route.id && item.categories.some((category) => route.categories.includes(category)),
    )
    .slice(0, 3);

  const handleSave = () => {
    requireAuth(() => {
      toggleSaveRoute(route.id);
      toast({
        title: saved ? tr("Маршрут убран из сохранённых") : tr("Маршрут сохранён"),
        description: route.title,
        variant: saved ? "info" : "success",
      });
    });
  };

  const handleCopy = () => {
    requireAuth(() => {
      const copy = copyRoute(route.id);
      if (!copy) {
        toast({ title: tr("Не удалось создать копию"), variant: "error" });
        return;
      }
      toast({
        title: tr("Копия маршрута создана"),
        description: tr("Она уже в профиле, в разделе «Мои маршруты»."),
      });
      navigate(`/routes/${copy.id}`);
    });
  };

  const handleShare = async () => {
    const result = await shareLink({
      title: route.title,
      text: `${route.title} · ${pluralizeStops(route.stops.length)} · ${durationLabel(route.durationMin)}`,
      url: `${window.location.origin}/routes/${route.id}`,
    });
    if (result === "copied") {
      toast({ title: tr("Ссылка на маршрут скопирована"), description: tr("Отправьте её друзьям.") });
    } else if (result === "failed") {
      toast({ title: tr("Не удалось скопировать ссылку"), variant: "error" });
    }
  };

  const handleDownload = () => {
    downloadOfflineRoute(route.title, route.stops.map((stop) => {
      const place = placeMap[stop.placeId];
      return {
        name: place?.name ?? tr("Место недоступно"),
        address: place?.address,
        addressNote: place?.addressNote,
        time: stop.time,
        note: stop.note,
      };
    }), route.description);
  };

  const handleUseAsBase = () => {
    requireAuth(() => {
      startDraft(
        route.stops.map((stop) => stop.placeId),
        {
          title: `${route.title} · ${tr("моя версия")}`,
          description: route.description,
        },
      );
      toast({
        title: tr("Основа маршрута перенесена в конструктор"),
        description: tr("Измените порядок, время и заметки."),
      });
      navigate("/routes/new");
    });
  };

  const showStopOnMap = (placeId: string) => {
    setActiveStopId(placeId);
    overviewRef.current?.scrollIntoView({ block: "nearest" });
  };

  return (
    <div className="page-wrap">
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(280px,340px)] xl:gap-6">
        <article aria-labelledby="route-title" className="card min-w-0 overflow-hidden">
          <header>
            <div className="relative h-[clamp(160px,28vw,340px)] overflow-hidden bg-sunken">
              <img src={route.cover} alt="" className="absolute inset-0 h-full w-full object-cover" />
            </div>

            <div className="p-5 sm:p-6">
              <h1 id="route-title" className="font-display text-[26px] font-semibold leading-tight tracking-[-0.02em] text-fg sm:text-[32px]">
                {route.title}
              </h1>
              {route.description && (
                <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-muted">{route.description}</p>
              )}

              <div className="mt-4 flex items-center gap-2.5">
                <Avatar user={author} size="sm" />
                <p className="min-w-0 truncate text-sm font-medium text-fg">
                  {author?.name ?? tr("Городской автор")}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <Button
                  variant={saved ? "primary" : "secondary"}
                  size="sm"
                  icon="bookmark"
                  onClick={handleSave}
                  aria-pressed={saved}
                >
                  {saved ? tr("Сохранено") : tr("Сохранить")}
                </Button>
                <Button variant="secondary" size="sm" icon="share" onClick={handleShare}>
                  {tr("Поделиться")}
                </Button>
                <ButtonLink to={`/routes/together?from=${encodeURIComponent(route.id)}`} variant="secondary" size="sm" icon="users">
                  {tr("Обсудить с друзьями")}
                </ButtonLink>
                <Button variant="secondary" size="sm" icon="download" onClick={handleDownload} disabled={!route.stops.length}>
                  {tr("Скачать для офлайна")}
                </Button>
                <Button variant="ghost" size="sm" icon="copy" onClick={handleCopy}>
                  {tr("Себе")}
                </Button>
              </div>
            </div>
          </header>

          <section className="mx-5 pb-5 pt-2 sm:mx-6 sm:pb-6">
            <h2 className="section-title">{tr("Как пройдёт вечер")}</h2>

            <div className="mt-4">
              {stopPlaces.length ? (
                stopPlaces.map(({ stop, place }, index) => {
                  const active = activeStopId === place.id;
                  return (
                    <div key={stop.placeId} className="relative flex gap-3 sm:gap-4">
                      <div className="flex w-8 shrink-0 flex-col items-center">
                        <button
                          type="button"
                          onClick={() => showStopOnMap(place.id)}
                          className={cn(
                            "relative z-10 flex h-8 w-8 items-center justify-center rounded-full border text-[13px] font-semibold transition-colors",
                            active
                              ? "border-accent bg-accent text-accent-on"
                              : "border-line bg-surface text-muted hover:border-accent hover:text-accent-ink",
                          )}
                          aria-label={`${tr("Показать на карте")}: ${place.name}`}
                          aria-pressed={active}
                        >
                          {index + 1}
                        </button>
                      </div>
                      <div className={cn("min-w-0 flex-1", index < stopPlaces.length - 1 ? "pb-3" : "")}>
                        <div
                          className={cn(
                            "flex flex-col gap-3 rounded-xl p-3 transition-colors sm:flex-row sm:items-center",
                            active ? "bg-accent-soft" : "bg-sunken/60",
                          )}
                        >
                          <img
                            src={place.image}
                            alt=""
                            className="h-20 w-full shrink-0 rounded-lg object-cover sm:h-[72px] sm:w-[84px]"
                            loading="lazy"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="badge badge-accent">{stop.time}</span>
                              <span className="text-meta text-muted">
                                {categoryMap[place.category].shortLabel}
                              </span>
                            </div>
                            <Link
                              to={`/guide?place=${place.id}`}
                              className="mt-1.5 block truncate text-[16px] font-semibold text-fg transition-colors hover:text-accent-ink"
                            >
                              {place.name}
                            </Link>
                            <p className="mt-0.5 flex items-center gap-1.5 text-meta text-muted">
                              <Icon name="location" size={13} className="shrink-0" />
                              <span className="truncate">{place.address}</span>
                            </p>
                            <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">
                              {stop.note || place.shortDescription}
                            </p>
                          </div>
                          <IconButton
                            icon="map"
                            label={`${tr("Показать на карте")}: ${place.name}`}
                            size="sm"
                            variant="bordered"
                            onClick={() => showStopOnMap(place.id)}
                            className="self-start sm:self-center"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <EmptyState
                  icon="location"
                  title={tr("В маршруте нет точек")}
                  description={tr("Добавьте места в конструкторе — они появятся здесь по порядку.")}
                  className="border-0 bg-transparent py-8"
                />
              )}
            </div>
            <div className="mt-4">
              <Button variant="secondary" size="sm" icon="routePlanner" onClick={handleUseAsBase}>
                {tr("Взять за основу")}
              </Button>
            </div>
            <p className="mt-3 flex items-start gap-2 text-meta leading-relaxed text-muted">
              <Icon name="info" size={14} className="mt-0.5 shrink-0" />
              {tr("Время и дистанция рассчитаны по точкам маршрута, а не по расписанию мест. Проверяйте актуальную информацию перед выходом.")}
            </p>
          </section>
        </article>

        <aside className="min-w-0">
          <section
            ref={overviewRef}
            className="card scroll-mt-[88px] overflow-hidden"
            aria-labelledby="route-overview-title"
          >
            <MapView
              markers={markers}
              routeStops={markers}
              route={points}
              activeId={activeStopId}
              onMarkerClick={setActiveStopId}
              className="h-[260px] sm:h-[300px]"
              showLocate={false}
              scrollWheelZoom={false}
            />
            <div className="p-5">
              <h2 id="route-overview-title" className="text-sm font-semibold text-fg">
                {tr("Детали маршрута")}
              </h2>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted">{tr("Остановок")}</dt>
                  <dd className="font-mono font-medium text-fg">{route.stops.length}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted">{tr("Длительность")}</dt>
                  <dd className="font-mono font-medium text-fg">{durationLabel(route.durationMin)}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted">{tr("Дистанция")}</dt>
                  <dd className="font-mono font-medium text-fg">≈ {route.distanceKm} {tr("км")}</dd>
                </div>
                {route.categories.length > 0 && (
                  <div className="flex items-start justify-between gap-3">
                    <dt className="shrink-0 text-muted">{tr("Категории")}</dt>
                    <dd className="text-right font-medium text-fg">
                      {route.categories.map((category) => categoryMap[category].shortLabel).join(", ")}
                    </dd>
                  </div>
                )}
              </dl>
              <ButtonLink to={`/map?route=${route.id}`} variant="secondary" size="sm" icon="map" fullWidth className="mt-5">
                {tr("Показать на карте целиком")}
              </ButtonLink>
            </div>
          </section>
        </aside>
      </div>

      {related.length ? (
        <section className="mt-10">
          <div className="flex items-end justify-between gap-4">
            <h2 className="section-title">{tr("Похожие маршруты")}</h2>
            <ButtonLink to="/routes" variant="ghost" size="sm" iconRight="arrowRight">
              {tr("Все маршруты")}
            </ButtonLink>
          </div>
          <div className="mt-4 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {related.map((item) => (
              <RouteCard key={item.id} route={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
