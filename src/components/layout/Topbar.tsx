import { Link } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { cn } from "@/lib/utils";
import { tr } from "@/i18n/runtime";
import { Logo } from "@/components/ui/Logo";
import { Avatar } from "@/components/ui/Avatar";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { ThemeSwitcher } from "@/components/layout/ThemeSwitcher";
import { UserMenu } from "@/components/layout/UserMenu";
import { VoiceSearchButton } from "@/components/search/VoiceSearch";

interface TopbarProps {
  onSearch: () => void;
  onVoice: () => void;
}

export function Topbar({ onSearch, onVoice }: TopbarProps) {
  const { currentUser } = useApp();

  return (
    <header className="app-safe-top sticky top-0 z-30 bg-chrome/95 backdrop-blur-xl">
      <div className="toolbar-layout flex h-14 items-center gap-2 sm:gap-3 lg:h-[4.5rem]">
        <Logo compact className="shrink-0 lg:hidden" />
        <div className="flex min-w-0 flex-1 items-center gap-1.5 lg:max-w-sm">
          <button
            type="button"
            onClick={onSearch}
            aria-label={tr("Открыть поиск")}
            aria-keyshortcuts="Control+K Meta+K"
            className="search-control flex min-w-0 flex-1 items-center gap-2.5 px-3 text-left text-sm text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <Icon name="search" size={18} className="shrink-0" />
            <span className="truncate">{tr("Поиск…")}</span>
          </button>
          <VoiceSearchButton onClick={onVoice} />
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-0.5 sm:gap-1.5">
          <div className="hidden lg:block">
            <LanguageSwitcher />
          </div>

          <div className="hidden lg:block">
            <ThemeSwitcher className="[&>button]:border-transparent [&>button]:bg-transparent [&>button:hover]:bg-sunken" />
          </div>

          {currentUser ? (
            <div className="hidden lg:block">
              <UserMenu />
            </div>
          ) : (
            <ButtonLink to="/auth" variant="primary" size="sm" className="hidden lg:inline-flex">
              {tr("Войти")}
            </ButtonLink>
          )}

          <Link
            to={currentUser ? "/profile" : "/auth"}
            aria-label={currentUser ? tr("Профиль") : tr("Войти")}
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-xl transition-colors hover:bg-sunken lg:hidden",
              !currentUser && "text-muted",
            )}
          >
            {currentUser ? (
              <Avatar user={currentUser} size="sm" />
            ) : (
              <Icon name="user" size={19} />
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
