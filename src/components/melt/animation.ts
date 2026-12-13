import { createRenderer } from "./renderer";

const clamp = (value: number) => Math.min(1, Math.max(0, value));
function smooth(value: number) {
  const n = clamp(value);
  return n * n * (3 - 2 * n);
}
const hints = ["Листай вниз", "К проектам", "К контактам", "В начало"];
const scrollRate = 4.25;
// Give the liquid about 30% more time to spread, independently of text and scroll.
const spreadRate = scrollRate / 1.3;
const poolStart = 2.58;

export function startMelt(root: HTMLElement) {
  const get = <T extends HTMLElement = HTMLElement>(selector: string) =>
    root.querySelector<T>(selector)!;
  const panels = Array.from(root.querySelectorAll("section"));
  const nav = Array.from(
    root.querySelectorAll<HTMLAnchorElement>("[data-page]"),
  );
  const canvas = get<HTMLCanvasElement>("canvas");
  const main = get("main"),
    header = get("header"),
    pause = get("#pause"),
    down = get(".down");
  const shadow = get("#shade"),
    light = get("#light"),
    progressBar = get(".track i");
  const fallback = get<HTMLImageElement>("#fallback");
  const controller = new AbortController();
  const { signal } = controller;
  const small = matchMedia("(max-aspect-ratio:1/1)");
  let paused = matchMedia("(prefers-reduced-motion:reduce)").matches;
  let width = 0,
    height = 0,
    step = 1,
    mobile = false;
  let frame = 0,
    last = 0,
    seconds = 0,
    current = -1,
    progress = 0,
    spread = 0;
  let mx = 0,
    my = 0,
    px = 0,
    py = 0;
  let positions: { space: number; center: number }[] = [];
  let renderer: ReturnType<typeof createRenderer> = null;
  function setup() {
    try {
      renderer = createRenderer(canvas);
    } catch (error) {
      console.warn(error);
    }
    fallback.hidden = !!renderer;
    if (!renderer) fallback.src = "/melt.webp";
  }
  setup();
  canvas.addEventListener(
    "webglcontextlost",
    (event) => {
      event.preventDefault();
      renderer = null;
      fallback.src = "/melt.webp";
      fallback.hidden = false;
      wake();
    },
    { signal },
  );
  canvas.addEventListener(
    "webglcontextrestored",
    () => {
      setup();
      wake();
    },
    { signal },
  );

  function measure() {
    width = main.clientWidth;
    height = main.clientHeight;
    mobile = small.matches;
    const top = header.getBoundingClientRect().bottom;
    positions = panels.map((el) => {
      const space = height * 0.85 - el.offsetHeight - top;
      return { space, center: top + space / 2 };
    });
    step = Math.max(1, (document.documentElement.scrollHeight - height) / 3);
    const ratio = Math.min(
      devicePixelRatio,
      2,
      Math.sqrt(2950000 / (width * height)),
    );
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
  }
  function draw() {
    const segment = Math.min(2, Math.floor(progress));
    const f = progress - segment;
    const transfer = smooth(f);
    const flow = Math.sin(Math.PI * f) ** 2;
    const side = (segment % 2 ? -1 : 1) * (1 - 2 * transfer);
    const x = width * (0.5 + (mobile ? 0.055 : 0.222) * side);
    let size = mobile
      ? Math.min(width * 0.337, height * 0.19)
      : Math.min(width * 0.208, height * 0.336);
    let y = height * (0.672 + 0.145 * flow);
    if (mobile) {
      const a = positions[segment]!,
        b = positions[segment + 1]!;
      const space = a.space * (1 - transfer) + b.space * transfer;
      size = Math.max(22, Math.min(size, space * 0.43));
      y =
        (1 - transfer) * a.center +
        transfer * b.center +
        space * 0.175 +
        height * 0.13 * flow;
    }
    y += size * (0.025 * Math.sin(seconds * 1.6) + 0.025 * py);
    const pool = smooth((spread - poolStart) / (3 - poolStart));
    light.style.left = x + "px";
    light.style.top = y - 0.67 * size + "px";
    shadow.style.left = x + "px";
    shadow.style.top = y + 0.48 * size + "px";
    shadow.style.opacity = String(0.57 + pool * 0.43);
    shadow.style.width = size * (1.1 + pool * 1.55) + "px";
    if (renderer)
      renderer.draw({
        time: seconds,
        progress,
        width,
        height,
        x,
        y,
        size,
        flow,
        px,
        py,
        mobile,
        pool,
      });
    else
      Object.assign(fallback.style, {
        width: size * 2.7 + "px",
        height: y + size * 0.43 + "px",
        left: x - size * 1.35 + "px",
        top: 0,
      });
  }
  function reveal() {
    const focus = Math.round(progress);
    if (current !== focus) {
      current = focus;
      panels.forEach((el, i) => (el.inert = focus !== i));
      nav.forEach((a, i) =>
        i === focus
          ? a.setAttribute("aria-current", "location")
          : a.removeAttribute("aria-current"),
      );
      get("#num").textContent = "0" + (focus + 1);
      get("#hint").textContent = hints[focus]!;
      down.classList.toggle("up", focus === 3);
    }
    const el = panels[focus]!;
    const distance = progress - focus,
      delta = Math.abs(distance),
      amount = smooth((delta - 0.06) / 0.43);
    el.style.opacity = String(1 - smooth((delta - 0.16) / 0.325));
    const dy = -(mobile ? 0 : 50) - Math.sign(distance) * amount * 29;
    el.style.transform = "translateY(" + dy + "%)";
    const cut = amount * 114 - 12;
    if (mobile)
      el.style.clipPath =
        distance < 0
          ? "inset(-10% -15% " + (amount * 112 - 10) + "% -15%)"
          : "inset(" + (amount * 112 - 10) + "% -15% -10% -15%)";
    else
      el.style.clipPath =
        focus % 2
          ? "inset(-12% -12% -12% " + cut + "%)"
          : "inset(-12% " + cut + "% -12% -12%)";
    progressBar.style.transform = "scaleX(" + (progress + 1) / 4 + ")";
  }
  function goTo(i: number) {
    window.scrollTo({
      top: Math.max(0, Math.min(3, i)) * step,
      behavior: paused ? "instant" : "smooth",
    });
  }
  function target() {
    return 3 * clamp(window.scrollY / (step * 3));
  }
  function tick(now: number) {
    const dt = Math.min(0.09, (now - last) / 1000);
    last = now;
    const next = target();
    const easeTo = paused ? 1 : 1 - Math.exp(-dt * scrollRate);
    progress += (next - progress) * easeTo;
    if (Math.abs(next - progress) < 0.0002) progress = next;
    // Only the forward movement on the contact page has extra inertia.
    if (!paused && progress > poolStart && next > spread) {
      const from = Math.max(poolStart, spread);
      spread = Math.min(
        progress,
        from + (next - from) * (1 - Math.exp(-dt * spreadRate)),
      );
    } else spread = progress;
    px += (mx - px) * easeTo;
    py += (my - py) * easeTo;
    if (!paused) seconds += dt * 0.63;
    draw();
    reveal();
    frame = paused ? 0 : requestAnimationFrame(tick);
  }
  function wake() {
    if (!frame) frame = requestAnimationFrame(tick);
  }
  function state() {
    document.body.classList.toggle("still", paused);
    pause.setAttribute("aria-pressed", String(paused));
    pause.setAttribute(
      "aria-label",
      paused ? "Включить анимацию" : "Остановить анимацию",
    );
    if (paused) px = py = mx = my = 0;
    wake();
  }
  pause.addEventListener(
    "click",
    () => {
      paused = !paused;
      state();
    },
    { signal },
  );
  nav.forEach((a, i) =>
    a.addEventListener(
      "click",
      (event) => {
        event.preventDefault();
        goTo(i);
      },
      { signal },
    ),
  );
  down.addEventListener("click", () => goTo((current + 1) % 4), { signal });
  window.addEventListener(
    "keydown",
    (event) => {
      if (event.ctrlKey || event.altKey || event.metaKey) return;
      const direction = ["PageDown", "ArrowDown", "ArrowRight"].includes(
        event.key,
      )
        ? 1
        : ["PageUp", "ArrowUp", "ArrowLeft"].includes(event.key)
          ? -1
          : 0;
      if (direction) {
        event.preventDefault();
        goTo(current + direction);
      }
    },
    { signal },
  );
  window.addEventListener(
    "pointermove",
    (event) => {
      if (!paused && event.pointerType === "mouse") {
        mx = event.clientX / width - 0.5;
        my = event.clientY / height - 0.5;
      }
    },
    { signal },
  );
  window.addEventListener(
    "resize",
    () => {
      measure();
      wake();
    },
    { signal },
  );
  window.addEventListener("scroll", wake, { passive: true, signal });
  document.fonts.ready.then(() => {
    if (!signal.aborted) {
      measure();
      wake();
    }
  });
  measure();
  progress = spread = target();
  reveal();
  root.classList.add("ready");
  state();
  return () => {
    controller.abort();
    cancelAnimationFrame(frame);
    renderer?.dispose();
    document.body.classList.remove("still");
  };
}
