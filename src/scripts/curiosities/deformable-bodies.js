import { $, toPoints, onChange, setStatus } from "./helpers";

const METALS = {
  steel: { stiffness: 200, yields: 440 },
  aluminum: { stiffness: 69, yields: 276 },
};

onChange(["metal", "load", "diameter"], () => {
  const { stiffness, yields } = METALS[$("metal").value];
  const load = +$("load").value; // kN
  const diameter = +$("diameter").value; // mm
  const area = (Math.PI * diameter ** 2) / 4; // mm²
  const stress = (load * 1000) / area; // MPa
  const strain = stress / (stiffness * 1000);
  const ok = stress < yields;
  $("load-value").textContent = `${load} kN`;
  $("diameter-value").textContent = `${diameter} mm`;
  $("stress").textContent = `${Math.round(stress)} MPa`;
  $("strain").textContent = ok ? `${(strain * 100).toFixed(3)}%` : "—";
  $("stretch").textContent = ok ? `${(strain * 1000).toFixed(2)} mm` : "—";
  $("yield-bar").style.width = `${Math.min(100, (stress / yields) * 100)}%`;
  $("yield-bar").classList.toggle("bad", !ok);
  setStatus(
    "bar-verdict",
    ok,
    ok
      ? `Elastic: at ${Math.round((stress / yields) * 100)}% of its yield strength, it springs back`
      : "Yielded: it won’t return to its original length"
  );
});

// A cantilever: 6061 aluminum, 20 mm wide, load on the free end.
onChange(["beam-load", "beam-length", "beam-height"], () => {
  const load = +$("beam-load").value; // N
  const length = +$("beam-length").value; // mm
  const height = +$("beam-height").value; // mm
  const width = 20;
  const { stiffness, yields } = METALS.aluminum;
  const stress = (6 * load * length) / (width * height ** 2);
  const sag = (4 * load * length ** 3) / (stiffness * 1000 * width * height ** 3);
  const ok = stress < yields;
  $("beam-load-value").textContent = `${load} N`;
  $("beam-length-value").textContent = `${length} mm`;
  $("beam-height-value").textContent = `${height} mm`;
  $("beam-stress").textContent = `${Math.round(stress)} MPa`;
  $("beam-sag").textContent = ok ? `${sag.toFixed(sag < 1 ? 2 : 1)} mm` : "—";
  setStatus("beam-verdict", ok, ok
    ? `Springs back: ${Math.round((stress / yields) * 100)}% of the way to yielding`
    : "Yielded: it stays bent");
  const scale = 410 / 600;
  const line = [];
  for (let i = 0; i <= 30; i++) {
    const x = i / 30;
    line.push([44 + x * length * scale, Math.min(195, 60 + sag * scale * (x * x * (3 - x)) / 2)]);
  }
  const thick = Math.max(3, height * scale);
  $("beam-shape").setAttribute("points", toPoints(line));
  $("beam-shape").style.strokeWidth = thick;
  $("beam-shape").style.strokeLinecap = "butt";
  const [tipX, tipY] = line[30];
  $("beam-arrow").setAttribute("transform", `translate(${tipX} ${tipY - thick / 2})`);
});

// Mohr's circle for one flat square of material.
onChange(["sx", "sy", "txy"], () => {
  const [sx, sy, t] = ["sx", "sy", "txy"].map((id) => +$(id).value);
  ["sx", "sy", "txy"].forEach((id) => ($(`${id}-value`).textContent = `${$(id).value} MPa`));
  const middle = (sx + sy) / 2;
  const radius = Math.hypot((sx - sy) / 2, t);
  const PX = (s) => 240 + s;
  const PY = (s) => 165 + s;
  $("mohr").setAttribute("cx", PX(middle));
  $("mohr").setAttribute("r", radius);
  $("mohr-line").setAttribute("points", toPoints([[PX(sx), PY(t)], [PX(sy), PY(-t)]]));
  [["mohr-a", sx, t], ["mohr-b", sy, -t]].forEach(([id, x, y]) => {
    $(id).setAttribute("cx", PX(x));
    $(id).setAttribute("cy", PY(y));
  });
  $("mohr-1").setAttribute("cx", PX(middle + radius));
  $("mohr-2").setAttribute("cx", PX(middle - radius));
  $("s1").textContent = `${Math.round(middle + radius)} MPa`;
  $("s2").textContent = `${Math.round(middle - radius)} MPa`;
  $("tmax").textContent = `${Math.round(radius)} MPa`;
  $("turn").textContent = `${Math.abs((Math.atan2(2 * t, sx - sy) * 90) / Math.PI).toFixed(0)}°`;
});
