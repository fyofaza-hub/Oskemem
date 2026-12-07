import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import type { CityEvent, Place, Post } from "@/types";
import { categories } from "@/data/categories";
import { useApp } from "@/context/AppContext";
import { tr } from "@/i18n/runtime";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/Bits";
import { CategoryDot } from "@/components/ui/Category";
import { PlaceCard } from "@/components/places/PlaceCard";
import { PlaceDetail } from "@/components/places/PlaceDetail";
import { PostCard } from "@/components/feed/PostCard";
import { PostDetailModal } from "@/components/feed/PostDetailModal";
import { RouteCard } from "@/components/routes/RouteCard";
import { EventCard } from "@/components/events/EventCard";
import { EventDetailModal } from "@/components/events/EventDetailModal";

const collections = [
  {
    id: "popular",
    label: "Популярное",
    places: ["place-embankment", "place-history-museum", "place-theatre", "place-qurt-wine"],
  },
  {
    id: "waterfront",
    label: "У воды",
    places: ["place-strelka", "place-embankment", "place-ulba-bridge"],
  },
] as const;
const routeOrder = ["route-saturday", "route-culture", "route-evening-light"];

/**
 * Фон иммерсивного баннера: закат над Иртышом с набережной (автор Bok, CC BY 4.0,
 * кредит уже в src/data/credits.ts). Самый атмосферный кадр проекта.
 */
const HERO_IMAGE = "/images/embankment.webp";

export function HomePage() {
  const { events, posts, placeMap, getRoute } = useApp();
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<CityEvent | null>(null);
  const [collection, setCollection] = useState<(typeof collections)[number]>(collections[0]);

  const featured = collection.places
    .map((id) => placeMap[id])
    .filter((place): place is Place => Boolean(place));
  const homeRoutes = useMemo(
    () =>
      routeOrder
        .map((id) => getRoute(id))
        .filter((route): route is NonNullable<typeof route> => Boolean(route)),
    [getRoute],
  );
  const homePosts = posts.slice(0, 2);
  const homeEvents = events.slice(0, 4);

  return (
    <div className="page-wrap">
      <section
        data-reveal
        className="home-hero relative isolate overflow-hidden rounded-3xl border border-line/60"
      >
        <picture>
          <source media="(max-width: 639px)" srcSet="/images/embankment-mobile.webp" />
          <img
            src={HERO_IMAGE}
            alt=""
            fetchPriority="high"
            className="absolute inset-0 h-full w-full object-cover object-[60%_48%] sm:object-center"
          />
        </picture>

        <div className="relative z-10 flex min-h-[360px] flex-col justify-end gap-3 p-5 sm:min-h-[440px] sm:justify-center sm:gap-4 sm:p-10 lg:min-h-[500px] lg:p-14">
          <h1 className="max-w-xl font-display text-[clamp(2.35rem,7.5vw,4.75rem)] font-semibold leading-[0.98] tracking-[-0.05em] text-white">
            {tr("Открой свой город")}
          </h1>
          <p className="max-w-md text-base text-white/90 sm:text-lg">
            {tr("Места, события и маршруты Өскемена")}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2 sm:mt-4 sm:gap-3" data-tour="plan-cta">
            <ButtonLink to="/plan" variant="primary" size="lg" icon="plan">
              {tr("Куда сходить?")}
            </ButtonLink>
            <ButtonLink
              to="/guide"
              variant="secondary"
              size="lg"
              icon="guide"
              className="home-hero-action"
            >
              {tr("Смотреть места")}
            </ButtonLink>
          </div>
        </div>
      </section>

      <nav aria-label={tr("Категории")} className="no-scrollbar -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:mt-8 sm:flex-wrap sm:px-0">
        {categories.map((category) => (
          <Link key={category.id} to={`/guide?category=${category.id}`} className="chip">
            <CategoryDot category={category.id} />
            {category.label}
          </Link>
        ))}
      </nav>

      <section data-reveal className="mt-10 sm:mt-14">
        <SectionHeading
          title={tr("Подборки мест")}
          action={{ label: tr("Все места"), to: "/guide" }}
        />
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={tr("Подборки мест")}>
          {collections.map((item) => (
            <button key={item.id} type="button" className={`chip min-h-11 ${item === collection ? "chip-active" : ""}`}
              onClick={() => setCollection(item)} aria-pressed={item === collection}>
              {tr(item.label)}
            </button>
          ))}
        </div>
        <div key={collection.id} className="no-scrollbar -mx-4 mt-4 grid snap-x snap-mandatory auto-cols-[minmax(240px,82%)] grid-flow-col gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:auto-cols-auto sm:grid-flow-row sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-4">
          {featured.map((place) => (
            <div key={place.id} className="min-w-0 snap-start scroll-ml-4">
              <PlaceCard place={place} onOpen={setSelectedPlace} />
            </div>
          ))}
        </div>
      </section>

      <section data-reveal className="mt-10 sm:mt-14">
        <SectionHeading
          title={tr("Готовые маршруты")}
          action={{ label: tr("Все маршруты"), to: "/routes" }}
        />
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {homeRoutes.map((route) => <RouteCard key={route.id} route={route} />)}
        </div>
      </section>

      <section data-reveal className="mt-10 sm:mt-14">
        <SectionHeading
          title={tr("Ближайшие события")}
          action={{ label: tr("Вся афиша"), to: "/events" }}
        />
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {homeEvents.map((event) => <EventCard key={event.id} event={event} onOpen={setSelectedEvent} variant="row" />)}
        </div>
      </section>

      <section data-reveal className="mt-10 grid gap-8 sm:mt-14 lg:grid-cols-[1.2fr_0.8fr] lg:gap-10">
        <div className="min-w-0">
          <SectionHeading
            title={tr("Из ленты")}
            action={{ label: tr("Вся лента"), to: "/feed" }}
          />
          <div className="mt-6 space-y-3">
            {homePosts.map((post) => <PostCard key={post.id} post={post} onOpen={setSelectedPost} variant="compact" />)}
          </div>
        </div>

        <aside className="flex min-w-0 flex-col justify-center gap-5 rounded-3xl bg-accent-soft p-5 sm:p-7">
          <h2 className="section-title">{tr("Поделитесь находкой")}</h2>
          <div className="flex flex-wrap gap-2">
            <ButtonLink to="/feed?create=1" variant="primary" icon="plus">
              {tr("Написать пост")}
            </ButtonLink>
            <ButtonLink to="/map?add=1" variant="secondary" icon="location">
              {tr("Добавить место")}
            </ButtonLink>
          </div>
        </aside>
      </section>

      <PlaceDetail place={selectedPlace} onClose={() => setSelectedPlace(null)} onSelectPlace={setSelectedPlace} />
      <PostDetailModal post={selectedPost} onClose={() => setSelectedPost(null)} />
      <EventDetailModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />
    </div>
  );
}

