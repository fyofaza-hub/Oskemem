import { useState } from "react";
import { photoCredits, unsplashNote } from "@/data/credits";
import { tr } from "@/i18n/runtime";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";

export function Footer() {
  const [creditsOpen, setCreditsOpen] = useState(false);

  return (
    <>
      <footer className="bg-surface">
        <div className="mx-auto flex w-full max-w-[1240px] flex-wrap items-center gap-x-5 gap-y-1 px-4 pt-2 pb-[calc(4.5rem_+_env(safe-area-inset-bottom))] text-meta text-muted sm:px-6 lg:px-8 lg:pb-2">
          <button
            type="button"
            onClick={() => setCreditsOpen(true)}
            className="inline-flex min-h-11 items-center gap-1.5 transition-colors hover:text-fg"
          >
            <Icon name="image" size={14} />
            {tr("Фото и данные")}
          </button>
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 transition-colors hover:text-fg"
          >
            <Icon name="link" size={14} />
            OpenStreetMap
          </a>
        </div>
      </footer>

      <Modal
        open={creditsOpen}
        onClose={() => setCreditsOpen(false)}
        title={tr("Фотографии и данные")}
        description={tr("Часть изображений — реальные кадры Өскемена, часть — иллюстративные.")}
        size="lg"
      >
        <div className="space-y-5 p-5 sm:p-6">
          <p className="rounded-xl bg-sunken p-4 text-sm leading-relaxed text-muted">
            {tr("Адреса и координаты мест сверены с OpenStreetMap. Мы не публикуем выдуманные часы работы, цены и точные адреса — их стоит уточнять у самого места.")}
          </p>

          <ul className="space-y-2">
            {photoCredits.map((credit) => (
              <li
                key={credit.image}
                className="flex items-center gap-3 rounded-xl border border-line p-2.5"
              >
                <img src={credit.image} alt="" className="h-12 w-16 shrink-0 rounded-lg object-cover" loading="lazy" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-fg">{tr(credit.title)}</p>
                  <p className="mt-0.5 truncate font-mono text-meta text-muted">
                    {credit.author} · {credit.source} · {credit.license}
                  </p>
                </div>
                <a
                  href={credit.url}
                  target="_blank"
                  rel="noreferrer"
                  className="shrink-0 rounded-lg px-2.5 py-1.5 text-sm font-medium text-accent-ink transition-colors hover:bg-accent-soft"
                >
                  {tr("Источник")}
                </a>
              </li>
            ))}
          </ul>

          <p className="text-meta leading-relaxed text-muted">{unsplashNote}</p>
          <p className="text-meta leading-relaxed text-muted">
            <a href="https://www.streamlinehq.com/" target="_blank" rel="noreferrer" className="underline underline-offset-2">
              {tr("Иконки Streamline")}
            </a>
            {" · "}
            <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer" className="underline underline-offset-2">
              CC BY 4.0
            </a>
          </p>
        </div>
      </Modal>
    </>
  );
}
