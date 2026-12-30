import { $, onChange, setStatus } from "./helpers";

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
