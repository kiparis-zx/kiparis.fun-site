// Cypress silhouette rendered as a fixed-width character grid.
const rows = Array.from({ length: 42 }, (_, y) => {
  const width =
    y > 37 ? 2 : Math.round((1 + y * 0.44) * (1 + 0.14 * Math.sin(y * 1.14)));
  return Array.from({ length: 45 }, (_, x) => {
    const d = Math.abs(x - 22);
    if (d > width) return " ";
    if (d === width) return x < 22 ? "/" : "\\";
    if (x === 22) return "|";
    const noise = Math.sin(x * 77 + y * 17) * 0.24;
    const light = (x - 22) / width + noise + 0.22 * Math.cos(y * 1.14);
    return light < -0.6
      ? "#"
      : light < -0.2
        ? "%"
        : light < 0.22
          ? "+"
          : light < 0.55
            ? ":"
            : ".";
  }).join("");
});
export function Signal() {
  return (
    <figure className="signal" aria-hidden="true">
      <div className="flex justify-between">
        <span>FIG. 01</span>
        <span>CUPRESSUS</span>
      </div>
      <pre>{rows.join("\n")}</pre>
      <div className="flex justify-between">
        <span>+ 45 × 42</span>
        <span>ASCII / 01</span>
      </div>
    </figure>
  );
}
