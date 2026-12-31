import { $, toPoints, onChange } from "./helpers";

// A mild steel bar held at both ends, with simplified constant properties.
const YIELD = 250; // MPa
const PER_DEGREE = 200000 * 12e-6; // stiffness × expansion = MPa per °C

const X = (t) => 60 + (t / 600) * 400;
const Y = (s) => 150 - (s / 300) * 130;

onChange(["peak"], () => {
  const peak = +$("peak").value;
  const yieldsAt = YIELD / PER_DEGREE;
  const squash = Math.min(peak * PER_DEGREE, YIELD);
  const left = Math.min(peak * PER_DEGREE - squash, YIELD);

  const heating = [[X(0), Y(0)], [X(Math.min(peak, yieldsAt)), Y(-squash)], [X(peak), Y(-squash)]];
  const turn = peak - (left + squash) / PER_DEGREE; // where cooling reaches yield, if it does
  const cooling = [[X(peak), Y(-squash)], [X(Math.max(turn, 0)), Y(left)], [X(0), Y(left)]];
  $("heating").setAttribute("points", toPoints(heating));
  $("cooling").setAttribute("points", toPoints(cooling));
  $("left-dot").setAttribute("cy", Y(left));
  $("peak-value").textContent = `${peak} °C`;
  $("left-value").textContent = `${Math.round(left)} MPa`;
  $("left-text").textContent =
    left < 1
      ? "of pull left after cooling. It never yielded, so it springs right back."
      : left < YIELD - 1
        ? "of pull left after cooling. The bar was squashed while hot, so now it’s too short."
        : "of pull left after cooling. That’s everything the steel can hold, so more heat can’t raise it.";
});

// Heat input: how much heat each millimeter of weld gets.
onChange(["process", "amps", "volts", "travel"], () => {
  const [efficiency, amps, volts, travel] = ["process", "amps", "volts", "travel"].map((id) => +$(id).value);
  const watts = efficiency * amps * volts;
  $("amps-value").textContent = `${amps} A`;
  $("volts-value").textContent = `${volts} V`;
  $("travel-value").textContent = `${travel} mm/s`;
  $("arc").textContent = `${Math.round(watts).toLocaleString("en-US")} W`;
  $("per-mm").textContent = `${Math.round(watts / travel).toLocaleString("en-US")} J`;
});
