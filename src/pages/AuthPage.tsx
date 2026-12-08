import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { useToast } from "@/context/ToastContext";
import { isValidEmail } from "@/lib/validation";
import { supabaseConfigured, signInWithGoogle } from "@/lib/supabase";
import { tr } from "@/i18n/runtime";
import { Logo } from "@/components/ui/Logo";
import { Button, IconButton } from "@/components/ui/Button";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { Field, Input } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { requestTour } from "@/components/onboarding/Onboarding";
import { track } from "@/lib/analytics";
import { ThemeSwitcher } from "@/components/layout/ThemeSwitcher";

type AuthMode = "login" | "register";

const authNav = [
  { to: "/guide", label: "Места" },
  { to: "/events", label: "Афиша" },
  { to: "/routes", label: "Маршруты" },
  { to: "/map", label: "Карта" },
] as const;

export function AuthPage() {
  const { currentUser, login, register } = useApp();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState<AuthMode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const stateFrom = (location.state as { from?: string } | null)?.from;
  const from = searchParams.get("from") ?? stateFrom ?? "";
  const target =
    from.startsWith("/") && !from.startsWith("//") && !from.startsWith("/auth") ? from : "/";

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    setError("");
  }, [mode]);

  const finish = (isLogin: boolean) => {
    track(isLogin ? "auth_login" : "auth_register");
    toast({
      title: isLogin ? tr("С возвращением") : tr("Аккаунт создан"),
      description: `${
        isLogin ? tr("Вы вошли в локальный профиль.") : tr("Добро пожаловать в Oskemen Culture.")
      } ${isLogin ? "" : tr("Начнём с короткого обучения.")}`,
    });
    if (!isLogin) {
      // После регистрации сразу открываем раздел «Навигация по сайту» с обучением
      // и закладываем флаг: на главной стартует интерактивный тур по разделам.
      requestTour();
      navigate("/navigation", { replace: true, state: { welcome: true } });
      return;
    }
    navigate(target, { replace: true });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (mode === "register" && name.trim().length < 2) {
      setError(tr("Укажите имя — хотя бы два символа"));
      return;
    }
    if (!email.trim()) {
      setError(tr("Введите почту"));
      return;
    }
    if (!isValidEmail(email)) {
      setError(tr("Проверьте формат почты"));
      return;
    }
    if (password.length < 8 || !/^[A-Za-z0-9!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]+$/.test(password)) {
      setError(tr("Пароль должен содержать только латиницу, цифры и символы, минимум 8 символов"));
      return;
    }

    setBusy(true);
    const result = mode === "login" ? await login(email, password) : await register(name, email, password);
    if (!result.ok) {
      setError(result.error ?? tr("Не удалось выполнить действие"));
      setBusy(false);
      return;
    }

    finish(mode === "login");
  };

  return (
    <div className="auth-page app-safe-top flex min-h-[100svh] flex-col">
      <header className="relative z-20 bg-surface">
        <div className="auth-width auth-header">
          <Logo />
          <nav aria-label={tr("Основная навигация")} className="auth-nav">
            {authNav.map(({ to, label }) => (
              <Link key={to} to={to} className="auth-nav-link">
                {tr(label)}
              </Link>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-1">
            <LanguageSwitcher />
            <ThemeSwitcher className="[&>button]:h-10 [&>button]:w-10 [&>button]:border-transparent [&>button]:bg-transparent [&>button:hover]:bg-sunken" />
          </div>
        </div>
      </header>

      <main className="auth-width auth-layout">
        <section className="auth-city">
          <img
            src="/images/panorama-compact.webp"
            srcSet="/images/panorama-compact.webp 720w, /images/panorama.webp 1400w"
            sizes="(min-width: 1600px) 820px, (min-width: 900px) 54vw, 100vw"
            alt=""
            fetchPriority="high"
            className="absolute inset-0 -z-20 h-full w-full object-cover object-[50%_44%]"
          />
          <div>
            <p className="mb-2 flex items-center gap-2 text-sm font-medium text-white/90 lg:mb-4">
              <Icon name="location" size={16} />
              {tr("Өскемен, Казахстан")}
            </p>
            <h2 className="auth-city-title">
              {tr("Открой свой город")}
            </h2>
            <Link to="/guide" className="auth-city-link">
              {tr("Смотреть места")}
              <Icon name="arrowRight" size={17} />
            </Link>
          </div>
        </section>

        <section className="auth-panel" aria-labelledby="auth-title">
          <div className="w-full max-w-[400px]">
            {currentUser ? (
              <div className="mb-5 flex items-start gap-3 rounded-xl border border-accent/25 bg-accent-soft p-3.5">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface text-accent-ink">
                  <Icon name="check" size={13} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-fg">{tr("Вы уже вошли как")} {currentUser.name}</p>
                </div>
                <Link
                  to={target}
                  className="shrink-0 text-sm font-medium text-accent-ink hover:underline"
                >
                  {tr("Продолжить")}
                </Link>
              </div>
            ) : null}

            <h1 id="auth-title" className="auth-title">
              {mode === "login" ? tr("С возвращением") : tr("Присоединяйтесь")}
            </h1>
            <div className="auth-modes" role="group" aria-label={tr("Режим входа")}>
              {(["login", "register"] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setMode(item)}
                  aria-pressed={mode === item}
                  className="auth-mode"
                >
                  {item === "login" ? tr("Вход") : tr("Регистрация")}
                </button>
              ))}
            </div>

            <form className="auth-form space-y-4" onSubmit={handleSubmit} noValidate>
              {mode === "register" ? (
                <Field id="auth-name" label={tr("Имя")}>
                  <Input
                    id="auth-name"
                    type="text"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder={tr("Как вас зовут?")}
                    leadingIcon="user"
                    autoComplete="name"
                    maxLength={50}
                  />
                </Field>
              ) : null}

              <Field id="auth-email" label={tr("Почта")}>
                <Input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@oskemen.kz"
                  leadingIcon="mail"
                  autoComplete="email"
                  inputMode="email"
                />
              </Field>

              <Field id="auth-password" label={tr("Пароль")}>
                <Input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  minLength={8}
                  leadingIcon="lock"
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  trailing={
                    <IconButton
                      icon={showPassword ? "eyeOff" : "eye"}
                      label={showPassword ? tr("Скрыть пароль") : tr("Показать пароль")}
                      size="sm"
                      onClick={() => setShowPassword((value) => !value)}
                    />
                  }
                />
              </Field>

              {error ? (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-danger/25 bg-danger-soft px-3.5 py-3 text-sm leading-relaxed text-danger-ink"
                >
                  <Icon name="alert" size={16} className="mt-0.5 shrink-0" />
                  {error}
                </div>
              ) : null}

              <Button type="submit" variant="primary" size="lg" fullWidth iconRight="arrowRight" loading={busy} className="auth-submit">
                {mode === "login" ? tr("Войти") : tr("Создать профиль")}
              </Button>
            </form>

            {supabaseConfigured ? (
              <>
                <p className="my-4 text-center text-meta text-faint">{tr("или")}</p>

                <button
                  type="button"
                  onClick={async () => {
                    const result = await signInWithGoogle(target || window.location.origin + "/");
                    if (result?.error) setError(result.error);
                  }}
                  className="flex min-h-12 w-full items-center justify-center gap-3 rounded-[10px] border border-line-strong bg-surface px-4 transition-colors hover:bg-sunken focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {/* Фирменный логотип Google (4 цвета) */}
                  <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true" className="shrink-0">
                    <path fill="#FFC107" d="M43.6 20.1H24v7.9h11.3C33.7 33.4 29.3 36.5 24 36.5c-6.9 0-12.5-5.6-12.5-12.5S17.1 11.5 24 11.5c3.2 0 6.1 1.2 8.3 3.2l5.7-5.7C34.5 5.6 29.5 3.5 24 3.5 12.7 3.5 3.5 12.7 3.5 24S12.7 44.5 24 44.5c11.2 0 19.5-8.1 19.5-20.5 0-1.3-.1-2.6-.4-3.9z"/>
                    <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 14.1 19 11.5 24 11.5c3.2 0 6.1 1.2 8.3 3.2l5.7-5.7C34.5 5.6 29.5 3.5 24 3.5 16.3 3.5 9.7 8 6.3 14.7z"/>
                    <path fill="#4CAF50" d="M24 44.5c5.4 0 10.4-2.1 14.1-5.5l-6.5-5.5C29.5 35.4 26.9 36.5 24 36.5c-5.2 0-9.6-3.1-11.2-7.5l-6.6 5.1C9.7 40.3 16.3 44.5 24 44.5z"/>
                    <path fill="#1976D2" d="M43.1 20.1H24v7.9h11.3c-.5 2.9-2 5.3-4.2 7l6.5 5.5c3.7-3.4 5.9-8.6 5.9-14.7 0-2-.3-3.9-.4-5.6z"/>
                  </svg>
                  <span className="text-sm font-medium text-fg">{tr("Войти через Google")}</span>
                </button>
              </>
            ) : null}
          </div>
        </section>
      </main>
    </div>
  );
}
