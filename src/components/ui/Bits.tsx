import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Icon, type IconName } from "@/components/ui/Icon";
import { ButtonLink } from "@/components/ui/Button";

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
  /** data-tour для онбординга: подсветка шапки раздела в обучающем туре. */
  dataTour?: string;
}

/** Единый заголовок страницы: название, короткое пояснение и действия справа. */
export function PageHeader({ title, description, actions, className, dataTour }: PageHeaderProps) {
  return (
    <header data-tour={dataTour} className={cn("flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-6", className)}>
      <div className="min-w-0 max-w-2xl">
        <h1 className="page-title">{title}</h1>
        {description ? <p className="mt-2 text-[15px] leading-relaxed text-muted">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

interface SectionHeadingProps {
  title: string;
  description?: string;
  action?: { label: string; to: string };
  className?: string;
}

export function SectionHeading({ title, description, action, className }: SectionHeadingProps) {
  return (
    <div className={cn("flex flex-wrap items-center justify-between gap-x-4 gap-y-2", className)}>
      <div className="min-w-0">
        <h2 className="section-title">{title}</h2>
        {description ? <p className="mt-1 text-sm leading-relaxed text-muted">{description}</p> : null}
      </div>
      {action ? (
        <ButtonLink to={action.to} variant="soft" size="sm" iconRight="arrowRight" className="min-h-11 shrink-0 sm:min-h-9">
          {action.label}
        </ButtonLink>
      ) : null}
    </div>
  );
}

interface EmptyStateProps {
  icon: IconName;
  title: string;
  description?: string;
  action?: ReactNode;
  tone?: "neutral" | "danger";
  className?: string;
}

/** Пустое состояние и состояние ошибки: иконка, короткий текст и одно понятное действие. */
export function EmptyState({ icon, title, description, action, tone = "neutral", className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl bg-surface px-6 py-14 text-center",
        className,
      )}
    >
      <span
        className={cn(
          "mb-4 flex h-12 w-12 items-center justify-center rounded-full",
          tone === "danger" ? "bg-danger-soft text-danger-ink" : "bg-sunken text-muted",
        )}
      >
        <Icon name={icon} size={22} />
      </span>
      <h3 className="text-lg font-semibold text-fg">{title}</h3>
      {description ? <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted">{description}</p> : null}
      {action ? <div className="mt-5 flex flex-wrap justify-center gap-2">{action}</div> : null}
    </div>
  );
}
