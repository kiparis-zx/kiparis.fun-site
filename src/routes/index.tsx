import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Signal } from "@/components/site/Signal";
import {
  Github,
  Send,
  Gamepad2,
  MessageCircle,
  TerminalSquare,
} from "lucide-react";
import { setLang, useI18n } from "@/lib/i18n";
import { ClickGate } from "@/components/site/ClickGate";
import { Projects } from "@/components/site/Projects";
import { Terminal } from "@/components/site/Terminal";

export const Route = createFileRoute("/")({
  component: Index,
});

const CONTACTS = [
  {
    label: "github",
    value: "kiparis-zx",
    href: "https://github.com/kiparis-zx",
  },
  {
    label: "github",
    value: "Corrupted-Code",
    href: "https://github.com/Corrupted-Code",
  },
  { label: "telegram", value: "@ciskwn", href: "https://t.me/ciskwn" },
  {
    label: "steam",
    value: "kiparis-",
    href: "https://steamcommunity.com/id/kiparis-/",
  },
  { label: "discord", value: ".kiparis_", href: null },
];

const themes = ["green", "violet", "cyan", "mono"] as const;
const sections = ["about", "projects", "contact"] as const;
const icons: Record<string, typeof Github> = {
  github: Github,
  telegram: Send,
  steam: Gamepad2,
  discord: MessageCircle,
};
function Index() {
  const [theme, setTheme] = useState("green");
  const [active, setActive] = useState("");
  useEffect(() => {
    try {
      setTheme(localStorage.getItem("theme") || "green");
    } catch {
      /* optional */
    }
    function track() {
      const bottom =
        window.innerHeight + scrollY >=
        document.documentElement.scrollHeight - 3;
      setActive(
        bottom
          ? "contact"
          : sections
              .filter(
                (id) =>
                  (document.getElementById(id)?.getBoundingClientRect().top ??
                    Infinity) <
                  innerHeight * 0.38,
              )
              .pop() || "",
      );
    }
    track();
    window.addEventListener("scroll", track);
    return () => window.removeEventListener("scroll", track);
  }, []);
  const [termOpen, setTermOpen] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  const { t, lang } = useI18n();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || e.key === "`") {
        e.preventDefault();
        setTermOpen((v) => !v);
      }
      if (e.key === "Escape") setTermOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(text);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div data-theme={theme} className="studio grid-bg min-h-screen">
      <ClickGate />
      <header className="dock">
        <a href="#home" className="font-bold text-accent">
          k._
        </a>
        <nav>
          {sections.map((id) => (
            <a
              key={id}
              href={"#" + id}
              aria-current={active === id ? "location" : undefined}
            >
              {t[id]}
            </a>
          ))}
        </nav>
        <button onClick={() => setLang(lang === "en" ? "ru" : "en")}>
          {lang === "en" ? "RU" : "EN"}
        </button>
        <button aria-label={t.openShell} onClick={() => setTermOpen(true)}>
          <TerminalSquare size={18} />
        </button>
      </header>
      <section
        id="home"
        className="hero mx-auto grid max-w-5xl items-center gap-8 px-5"
      >
        <div>
          <p className="text-xs tracking-[.22em] text-accent">
            ● &nbsp; KIPARIS.FUN &nbsp; / &nbsp; DEV
          </p>
          <h1 className="my-5 font-bold tracking-tighter">
            kiparis<span className="animate-blink text-accent">_</span>
          </h1>
          <p className="max-w-md leading-relaxed text-muted-foreground">
            {t.tagline}
          </p>
          <div className="my-8 flex flex-wrap gap-3 text-xs">
            <a
              href="#projects"
              className="rounded-md bg-accent px-4 py-3 font-bold text-background"
            >
              {t.viewProjects} ↘
            </a>
            <button
              className="rounded-md border px-4 py-3 hover:border-accent"
              onClick={() => setTermOpen(true)}
            >
              &gt;_ {t.openShell}
            </button>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            {themes.map((color) => (
              <button
                key={color}
                data-theme={color}
                className="swatch"
                aria-label={color}
                aria-pressed={color === theme}
                onClick={() => {
                  setTheme(color);
                  try {
                    localStorage.setItem("theme", color);
                  } catch {
                    /* optional */
                  }
                }}
              />
            ))}
            <span className="ml-2">/ {theme}</span>
          </div>
        </div>
        <Signal />
      </section>
      {/* about */}
      <section id="about" className="mx-auto w-full max-w-5xl px-5 py-24">
        <header className="mb-8 border-b border-border pb-4">
          <p className="text-xs text-accent glow-accent">$ cat ./about.md</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight">/about</h2>
        </header>
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            {
              t: t.automation,
              d: t.automationD,
            },
            {
              t: t.web,
              d: t.webD,
            },
            {
              t: t.tooling,
              d: t.toolingD,
            },
          ].map((c) => (
            <div key={c.t} className="surface p-5">
              <h3 className="text-sm font-semibold text-accent">{c.t}</h3>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                {c.d}
              </p>
            </div>
          ))}
        </div>
      </section>

      <Projects />

      {/* contact */}
      <section id="contact" className="mx-auto w-full max-w-5xl px-5 py-24">
        <header className="mb-8 border-b border-border pb-4">
          <p className="text-xs text-accent glow-accent">$ ./contact --list</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight">/contact</h2>
        </header>
        <div className="grid gap-3 sm:grid-cols-2">
          {CONTACTS.map((c) => {
            const Icon = icons[c.label] ?? MessageCircle;
            return (
              <div
                key={c.label + c.value}
                className="surface flex flex-wrap items-center justify-between gap-4 px-4 py-3"
              >
                <div>
                  <p className="text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
                    <Icon size={15} className="mr-2 inline text-accent" />
                    {c.label}
                  </p>
                  <p className="text-sm">{c.value}</p>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <button
                    onClick={() => copy(c.value)}
                    className="border border-border px-2 py-1 text-muted-foreground transition-colors hover:border-accent hover:text-accent"
                  >
                    {copied === c.value ? t.copied : t.copy}
                  </button>
                  {c.href && (
                    <a
                      href={c.href}
                      target="_blank"
                      rel="noreferrer"
                      className="border border-border px-2 py-1 transition-colors hover:border-accent hover:text-accent"
                    >
                      {t.open}
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
      {copied && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-30 -translate-x-1/2 rounded bg-accent p-3 text-sm text-background"
        >
          ✓ {t.copied} · {copied}
        </div>
      )}
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-8 text-xs text-muted-foreground">
          <span>
            © {new Date().getFullYear()}{" "}
            <span className="text-foreground">kiparis</span>._{" "}
            <span className="animate-blink">EOF</span>
          </span>
          <span>{t.footer}</span>
        </div>
      </footer>

      <Terminal open={termOpen} onClose={() => setTermOpen(false)} />
    </div>
  );
}
