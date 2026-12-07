import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { useToast } from "@/context/ToastContext";
import { tr } from "@/i18n/runtime";
import { downloadOfflineRoute } from "@/lib/offlineRoute";
import { supabaseConfigured } from "@/lib/supabase";
import {
  addEveningPlace, createEvening, eveningPlaceLimit, getEveningVoter,
  readEvening, voteForEveningPlace, type SharedEvening,
} from "@/lib/sharedEvening";
import { normalize, shareLink } from "@/lib/utils";
import { EmptyState } from "@/components/ui/Bits";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Field, Input, Select } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function CreateEvening() {
  const { getRoute, placeMap } = useApp();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const base = getRoute(params.get("from") ?? "");
  const [title, setTitle] = useState(base?.title.slice(0, 100) ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (title.trim().length < 2 || busy) return;
    setBusy(true);
    setError("");
    let id: string | undefined;

    try {
      id = await createEvening(title.trim());
      const places = Array.from(new Set(base?.stops.map((stop) => stop.placeId))).slice(0, eveningPlaceLimit);
      for (const placeId of places) {
        const place = placeMap[placeId];
        if (place) await addEveningPlace(id, place);
      }
      navigate(`/routes/together/${id}`, { replace: true });
    } catch {
      if (id) {
        navigate(`/routes/together/${id}`, { replace: true, state: { partial: true } });
      } else {
        setError(tr("Не удалось создать вечер. Попробуйте ещё раз."));
        setBusy(false);
      }
    }
  }

  return (
    <div className="page-wrap">
      <Link to="/routes" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted hover:text-fg">
        <Icon name="arrowLeft" size={16} /> {tr("К маршрутам")}
      </Link>
      <div className="grid overflow-hidden rounded-3xl border border-line bg-surface lg:grid-cols-2">
        <div className="relative isolate flex min-h-[210px] items-end bg-[#112725] p-6 sm:p-8">
          <img src="/images/embankment-mobile.webp" alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#092522] via-[#092522]/75 to-transparent" />
          <h1 className="max-w-[14ch] font-display text-4xl font-semibold text-white sm:text-5xl">
            {tr("Собрать вечер с друзьями")}
          </h1>
        </div>
        <div className="p-5 sm:p-8">
          <p className="max-w-md text-muted">{tr("Создайте план, отправьте ссылку друзьям и голосуйте за места.")}</p>
          <form className="mt-5 grid gap-4" onSubmit={create}>
            <Field id="evening-title" label={tr("Название вечера")}>
              <Input id="evening-title" value={title} onChange={(event) => setTitle(event.target.value)}
                minLength={2} maxLength={100} required placeholder={tr("Например, суббота у Иртыша")} />
            </Field>
            {error && <p role="alert" className="text-sm text-danger-ink">{error}</p>}
            <Button type="submit" variant="primary" iconRight="arrowRight" loading={busy} disabled={title.trim().length < 2}>
              {tr("Создать вечер")}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}

function EveningBoard({ id, partial }: { id: string; partial: boolean }) {
  const { places, placeMap } = useApp();
  const { toast } = useToast();
  const [evening, setEvening] = useState<SharedEvening | null>();
  const [initialError, setInitialError] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("");
  const [busy, setBusy] = useState(false);
  const mutating = useRef(false);
  const revision = useRef(0);

  useEffect(() => {
    let active = true;
    let reading = false;
    async function load() {
      if (reading || mutating.current) return;
      reading = true;
      const requestRevision = revision.current;
      try {
        const data = await readEvening(id, getEveningVoter());
        if (active && requestRevision === revision.current) {
          setEvening(data);
          setInitialError(false);
        }
      } catch {
        if (active && requestRevision === revision.current) setInitialError(true);
      } finally {
        reading = false;
      }
    }
    void load();
    const interval = window.setInterval(load, 5000);
    window.addEventListener("focus", load);
    window.addEventListener("storage", load);
    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener("focus", load);
      window.removeEventListener("storage", load);
    };
  }, [id, refresh]);

  async function update(action: () => Promise<void>) {
    if (mutating.current) return;
    mutating.current = true;
    revision.current += 1;
    setBusy(true);
    try {
      await action();
      setEvening(await readEvening(id, getEveningVoter()));
    } catch {
      toast({ title: tr("Не удалось обновить план"), variant: "error" });
    } finally {
      mutating.current = false;
      setBusy(false);
    }
  }

  async function invite() {
    if (!evening) return;
    const result = await shareLink({
      title: evening.title,
      text: tr("Выбери, куда пойдём"),
      url: `${window.location.origin}/routes/together/${id}`,
    });
    if (result === "copied") toast({ title: tr("Ссылка скопирована") });
    if (result === "failed") toast({ title: tr("Не удалось скопировать ссылку"), variant: "error" });
  }

  if (!evening) {
    const title = initialError ? tr("Не удалось открыть план")
      : evening === null ? tr("План недоступен") : tr("Открываем план…");
    return (
      <div className="page-wrap" aria-busy={evening === undefined && !initialError}>
        <EmptyState icon="users" title={title} action={initialError ? (
          <Button variant="secondary" onClick={() => setRefresh((value) => value + 1)}>{tr("Попробовать снова")}</Button>
        ) : evening === null ? (
          <ButtonLink to="/routes/together" variant="secondary">{tr("Создать вечер")}</ButtonLink>
        ) : undefined} />
      </div>
    );
  }

  const proposed = new Set(evening.places.map((item) => item.id));
  const search = normalize(query);
  const available = places.filter((place) => !proposed.has(place.id)
    && normalize(`${place.name} ${place.address}`).includes(search));
  const limitReached = evening.places.length >= eveningPlaceLimit;

  return (
    <div className="page-wrap">
      <Link to="/routes" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted hover:text-fg">
        <Icon name="arrowLeft" size={16} /> {tr("К маршрутам")}
      </Link>
      <header className="rounded-3xl border border-accent/20 bg-accent-soft p-5 sm:p-8">
        <h1 className="page-title break-words">{evening.title}</h1>
        <div className="mt-4 flex flex-wrap gap-2">
          {supabaseConfigured && <Button variant="primary" icon="share" onClick={invite}>{tr("Пригласить друзей")}</Button>}
          <Button variant="secondary" icon="download" disabled={!evening.places.length}
            onClick={() => downloadOfflineRoute(evening.title, evening.places)}>
            {tr("Скачать для офлайна")}
          </Button>
        </div>
        {initialError && <p role="status" className="mt-3 text-sm text-danger-ink">{tr("Не удалось обновить план")}</p>}
        {partial && <p className="mt-3 text-sm text-muted">{tr("Некоторые остановки не добавились. Их можно предложить вручную.")}</p>}
      </header>

      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(280px,360px)] lg:items-start">
        <form className="card grid gap-3 p-4 sm:p-5 lg:col-start-2 lg:row-start-1" onSubmit={(event) => {
          event.preventDefault();
          const place = available.find((item) => item.id === selected);
          if (!place || limitReached) return;
          void update(async () => {
            await addEveningPlace(id, place);
            setSelected("");
            setQuery("");
          });
        }}>
          <h2 className="section-title">{tr("Предложить место")}</h2>
          {limitReached ? <p className="text-sm text-muted">{tr("В плане уже 24 места")}</p> : (
            <>
              <Input value={query} onChange={(event) => { setQuery(event.target.value); setSelected(""); }}
                aria-label={tr("Поиск по названию или адресу")} placeholder={tr("Поиск по названию или адресу")} leadingIcon="search" />
              <Select aria-label={tr("Выбрать место")} value={selected} onChange={(event) => setSelected(event.target.value)} required>
                <option value="">{available.length ? tr("Выбрать место") : tr("Места не найдены")}</option>
                {available.map((place) => <option key={place.id} value={place.id}>{place.name}</option>)}
              </Select>
              <Button type="submit" variant="primary" icon="plus" disabled={!selected || busy}>{tr("Добавить место")}</Button>
            </>
          )}
        </form>

        <section className="min-w-0 lg:col-start-1 lg:row-start-1" aria-labelledby="evening-places">
          <h2 id="evening-places" className="section-title mb-3">{tr("Места и голоса")}</h2>
          {evening.places.length ? (
            <ul className="grid gap-2">
              {evening.places.map((place) => (
                <li key={place.id} className="card flex items-center gap-3 p-3 sm:p-4">
                  {placeMap[place.id]?.image && (
                    <img src={placeMap[place.id].image} alt="" className="hidden h-14 w-16 rounded-lg object-cover xs:block" loading="lazy" />
                  )}
                  <div className="min-w-0 flex-1 break-words">
                    <h3 className="text-base text-fg">{placeMap[place.id]?.name ?? place.name}</h3>
                    <p className="mt-1 text-sm text-muted">{placeMap[place.id]?.address ?? place.address}</p>
                  </div>
                  <Button variant={place.voted ? "primary" : "secondary"} icon="heart" aria-pressed={place.voted}
                    aria-label={tr("Голос за {place}", { place: placeMap[place.id]?.name ?? place.name })} disabled={busy}
                    onClick={() => void update(() => voteForEveningPlace(id, place.id, getEveningVoter(), !place.voted))}>
                    {place.votes}
                  </Button>
                </li>
              ))}
            </ul>
          ) : <EmptyState icon="location" title={tr("Пока без предложений")} />}
        </section>
      </div>
    </div>
  );
}

export function SharedEveningPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const location = useLocation();
  if (!id) return <CreateEvening key={params.get("from")} />;
  if (!uuidPattern.test(id)) return (
    <div className="page-wrap">
      <EmptyState icon="users" title={tr("План недоступен")} action={
        <ButtonLink to="/routes/together" variant="secondary">{tr("Создать вечер")}</ButtonLink>
      } />
    </div>
  );
  return <EveningBoard key={id} id={id} partial={location.state?.partial === true} />;
}
