import { $, toPoints, onChange } from "./helpers";

// 1. A toy price war between two stations. They take turns, one move a day.
const COST = 280; // cents per gallon
const FLOOR = 284; // below this, it's not worth selling
const HIGH = 315;

export function priceWar(ruleA, ruleB, days = 60) {
  const rules = [ruleA, ruleB];
  const prices = [HIGH, HIGH];
  const history = [[...prices]];
  for (let day = 0; day < days; day++) {
    const me = day % 2;
    const rival = prices[1 - me];
    const next = rules[me] === "undercut" ? rival - 2 : rival;
    prices[me] = next < FLOOR ? HIGH : next;
    history.push([...prices]);
  }
  return history;
}

const X = (day) => 52 + (day / 60) * 416;
const Y = (cents) => 280 - ((cents - 270) / 50) * 260;

onChange(["rule-a", "rule-b"], () => {
  const a = $("rule-a").value;
  const b = $("rule-b").value;
  const history = priceWar(a, b);
  [0, 1].forEach((station) => {
    const line = [];
    history.forEach((prices, day) => {
      if (day) line.push([X(day), Y(history[day - 1][station])]);
      line.push([X(day), Y(prices[station])]);
    });
    $(`station-${station}`).setAttribute("points", toPoints(line));
  });
  const all = history.flat();
  const margin = all.reduce((x, y) => x + y) / all.length - COST;
  $("war-margin").textContent = `${margin.toFixed(0)}¢ a gallon`;
  $("war-text").textContent =
    a === "match" && b === "match"
      ? "average markup. Cutting never wins customers, so nobody cuts and the price stays high."
      : "average markup. Somebody keeps cutting, so the price slides until it’s barely worth selling, then resets.";
});

// 2. Spreading the same daily bills over more or fewer gallons.
onChange(["gallons"], () => {
  const gallons = +$("gallons").value;
  $("gallons-value").textContent = `${gallons.toLocaleString("en-US")} gallons`;
  $("per-gallon").textContent = `${Math.round((60000 / gallons))}¢`;
});

// 3. How much more a station must sell to make up for a price cut.
const MARGIN = 20; // cents per gallon
onChange(["cut"], () => {
  const cut = +$("cut").value;
  $("cut-value").textContent = `${cut}¢ a gallon`;
  $("more").textContent = `${Math.round((cut / (MARGIN - cut)) * 100)}%`;
});
