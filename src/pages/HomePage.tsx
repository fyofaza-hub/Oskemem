import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import type { CityEvent, Place, Post } from "@/types";
import { categories } from "@/data/categories";
import { useApp } from "@/context/AppContext";
import { tr } from "@/i18n/runtime";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { SectionHeading } from "@/components/ui/Bits";
import { CategoryIcon } from "@/components/ui/Category";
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
    places: ["place-jambyl-park", "place-history-museum", "place-theatre", "place-coffee-boom"],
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
      <section className="home-feature grid items-center gap-2 overflow-hidden rounded-3xl p-2 sm:gap-3 sm:p-3 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="min-w-0 px-4 pb-5 pt-6 sm:px-7 sm:py-8 xl:px-10">
          <h1 className="font-display text-[clamp(2.6rem,5.2vw,5.25rem)] font-semibold leading-[1.03] tracking-[-0.06em] text-fg">
            {tr("Открой свой город")}
          </h1>
          <p className="mt-4 max-w-[30ch] text-[15px] leading-relaxed text-muted sm:text-lg">
            {tr("Места, события и маршруты Өскемена")}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-2.5 sm:mt-8" data-tour="plan-cta">
            <ButtonLink to="/guide" variant="primary" size="md" iconRight="arrowRight" className="px-3 sm:h-12 sm:px-5 sm:text-[15px]">
              {tr("Смотреть места")}
            </ButtonLink>
            <ButtonLink to="/plan" variant="secondary" size="md" className="px-3 sm:h-12 sm:px-4 sm:text-[15px]">
              {tr("Куда сходить?")}
            </ButtonLink>
          </div>
        </div>

        <Link
          to="/guide?place=place-embankment"
          aria-label={tr("Открыть карточку набережной")}
          className="group relative block aspect-[4/3] self-stretch overflow-hidden rounded-[1.125rem] bg-sunken focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:aspect-[5/3] md:aspect-auto md:min-h-[340px] xl:min-h-[410px]"
        >
          <picture>
            <source media="(max-width: 639px)" srcSet="/images/embankment-mobile.webp" />
            <img
              src={HERO_IMAGE}
              alt=""
              fetchPriority="high"
              className="absolute inset-0 h-full w-full object-cover object-[50%_58%] motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.025]"
            />
          </picture>
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-lg bg-surface px-3 py-2 font-mono text-meta font-medium text-fg sm:bottom-4 sm:left-4">
            <Icon name="location" size={15} />
            {tr("Набережная Иртыша")}
            <Icon name="arrowRight" size={15} className="text-muted transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>
      </section>

      <nav aria-label={tr("Категории")} className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-7 sm:grid-cols-4 xl:grid-cols-7">
        {categories.map((category) => (
          <Link
            key={category.id}
            to={`/guide?category=${category.id}`}
            className="flex min-h-12 items-center gap-2.5 rounded-xl bg-surface px-2.5 py-2 text-sm font-semibold text-fg shadow-card transition-colors hover:bg-accent-soft hover:text-accent-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent xl:px-3"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent-ink">
              <CategoryIcon category={category.id} size={17} />
            </span>
            {category.shortLabel}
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
        <div key={collection.id} className="place-grid home-place-grid no-scrollbar -mx-4 mt-4 snap-x snap-mandatory overflow-x-auto px-4 pb-2 sm:mx-0 sm:overflow-visible sm:px-0">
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
        <div className="place-grid mt-6">
          {homeEvents.map((event) => <EventCard key={event.id} event={event} onOpen={setSelectedEvent} />)}
        </div>
      </section>

      <section data-reveal className="mt-10 sm:mt-14">
        <SectionHeading
          title={tr("Из ленты")}
          action={{ label: tr("Вся лента"), to: "/feed" }}
        />
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {homePosts.map((post) => <PostCard key={post.id} post={post} onOpen={setSelectedPost} />)}
        </div>
      </section>

      <PlaceDetail place={selectedPlace} onClose={() => setSelectedPlace(null)} onSelectPlace={setSelectedPlace} />
      <PostDetailModal post={selectedPost} onClose={() => setSelectedPost(null)} />
      <EventDetailModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />
    </div>
  );
}

