import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { startMelt } from "@/components/melt/animation";

export const Route = createFileRoute("/")({ component: Portfolio });

function Arrow() {
  return (
    <svg className="arrow" aria-hidden="true">
      <use href="#arr" />
    </svg>
  );
}

function Portfolio() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    return root.current ? startMelt(root.current) : undefined;
  }, []);
  return (
    <>
      <svg
        style={{ position: "absolute", width: 0, height: 0 }}
        aria-hidden="true"
      >
        <symbol id="arr" viewBox="0 0 24 24">
          <path d="M5 19 19 5M5 5h14v14" />
        </symbol>
      </svg>
      <div id="story" ref={root}>
        <div aria-hidden="true" className="points">
          <i></i>
          <i></i>
          <i></i>
          <i></i>
        </div>
        <main>
          <div id="light"></div>
          <div id="shade"></div>
          <canvas aria-hidden="true"></canvas>
          <img id="fallback" hidden alt="" />
          <div id="texture"></div>
          <header>
            <a
              href="#home"
              data-page="0"
              aria-label="kiparis"
              className="brand"
            >
              <svg viewBox="0 0 58 42" aria-hidden="true">
                <path d="M1 34Q8 9 23 3C30 0 34 3 28 9L6 37Q-1 44 1 34M14 35 38 6C45 -2 57 0 52 6L23 38C17 44 9 42 14 35M32 34 50 16C58 9 59 16 54 25Q49 36 38 40C30 43 26 40 32 34" />
              </svg>
            </a>
            <nav>
              <a href="#about" data-page="1">
                Обо мне
              </a>
              <a href="#projects" data-page="2">
                Проекты
              </a>
              <a href="#contacts" data-page="3">
                Контакты
              </a>
            </nav>
            <a className="pill" href="https://t.me/ciskwn">
              Написать <Arrow />
            </a>
          </header>
          <section id="home">
            <div className="kicker" lang="en">
              Creative developer
            </div>
            <h1>
              kiparis
              <svg viewBox="-25 -25 50 50" aria-hidden="true">
                <defs>
                  <linearGradient id="ir" x2="90%" y2="100%">
                    <stop stopColor="#ff9c6a" />
                    <stop offset=".37" stopColor="#fc98bd" />
                    <stop offset=".66" stopColor="#8f6dfc" />
                    <stop offset="1" stopColor="#4585ff" />
                  </linearGradient>
                </defs>
                <path
                  fill="url(#ir)"
                  d="M-3 -24H3L2 -6L15 -19L19 -15L6 -2L24 -3V3L6 2L19 15L15 19L2 6L3 24H-3L-2 6L-15 19L-19 15L-6 2L-24 3V-3L-6 -2L-19 -15L-15 -19L-2 -6Z"
                />
              </svg>
            </h1>
            <p>
              Создаю сайты, ботов и инструменты,
              <br />
              которые берут рутину на себя.
            </p>
          </section>
          <section className="right" id="about">
            <div className="kicker">Обо мне</div>
            <h2>
              Зачем <br />
              повторяться?
            </h2>
            <p>
              Если мне приходится делать одно и то же каждый день, я пишу
              скрипт. Так появляются мои боты, загрузчики и небольшие
              веб‑сервисы.
            </p>
            <div className="chips">
              <span>Python</span>
              <span>JavaScript</span>
              <span>Lua</span>
            </div>
          </section>
          <section id="projects">
            <div className="kicker">Проект</div>
            <h2>kiparis.fun</h2>
            <p>
              Мой сайт-портфолио. Здесь я экспериментирую с типографикой,
              движением и объёмом в браузере.
            </p>
            <div className="group">
              <a
                className="pill dark"
                href="https://github.com/kiparis-zx/kiparis.fun-site"
              >
                Код на GitHub <Arrow />
              </a>
            </div>
          </section>
          <section className="right" id="contacts">
            <div className="kicker">Контакты</div>
            <h2>Есть идея?</h2>
            <p>
              Расскажи, что хочется автоматизировать.
              <br />
              Обсудим в Telegram.
            </p>
            <div className="group">
              <a className="pill dark" href="https://t.me/ciskwn">
                @ciskwn <Arrow />
              </a>
              <a className="pill" href="https://github.com/kiparis-zx">
                GitHub <Arrow />
              </a>
            </div>
          </section>
          <footer>
            <button className="down">
              <span className="round">
                <Arrow />
              </span>
              <span id="hint">Листай вниз</span>
            </button>
            <div className="meter">
              <span id="num">01</span>
              <div className="track">
                <i></i>
              </div>
              <span>04</span>
              <button
                id="pause"
                className="round"
                aria-label="Остановить анимацию"
                aria-pressed="false"
              >
                <svg viewBox="0 0 16 16">
                  <path className="stop" d="M3 2h3v12H3zm7 0h3v12h-3z" />
                  <path className="play" d="M3 1l12 7-12 7z" />
                </svg>
              </button>
            </div>
          </footer>
        </main>
      </div>
    </>
  );
}
