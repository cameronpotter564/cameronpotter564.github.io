import { $, onChange } from "./helpers";

// 1. A NAND gate: the output is off only when both inputs are on.
onChange(["nand-a", "nand-b"], () => {
  const a = $("nand-a").checked;
  const b = $("nand-b").checked;
  const out = !(a && b);
  $("nand-out").textContent = out ? "1 (on)" : "0 (off)";
  $("nand-why").textContent = out
    ? "At least one of the two bottom switches is open, so the output stays connected to power."
    : "Both bottom switches are closed, so the output is connected to ground.";
});

// 2. Adding with nothing but NAND gates.
const nand = (a, b) => (a && b ? 0 : 1);
function addBits(a, b, carry) {
  const n1 = nand(a, b);
  const half = nand(nand(a, n1), nand(b, n1)); // a XOR b
  const n2 = nand(half, carry);
  return [nand(nand(half, n2), nand(carry, n2)), nand(n1, n2)];
}
onChange(["add-a", "add-b"], () => {
  const a = +$("add-a").value;
  const b = +$("add-b").value;
  const bits = [];
  let carry = 0;
  for (let i = 0; i < 4; i++) {
    let sum;
    [sum, carry] = addBits((a >> i) & 1, (b >> i) & 1, carry);
    bits.unshift(sum);
  }
  bits.unshift(carry);
  const binary = (n, width) => n.toString(2).padStart(width, "0");
  $("add-a-value").textContent = a;
  $("add-b-value").textContent = b;
  $("sum").textContent = `  ${binary(a, 4)}   (${a})\n+ ${binary(b, 4)}   (${b})\n${bits.join("").padStart(6)}   (${parseInt(bits.join(""), 2)})`;
});

// 3. Choosing the next word: scores become chances (this step is called softmax).
const words = [["road", 3.2], ["track", 2.9], ["floor", 1.6], ["moon", 0.4], ["spoon", -1.2]];
onChange(["temperature"], () => {
  const t = +$("temperature").value;
  const powers = words.map(([, score]) => Math.exp(score / t));
  const total = powers.reduce((x, y) => x + y);
  $("temperature-value").textContent = t.toFixed(1);
  words.forEach(([word], i) => {
    const chance = (powers[i] / total) * 100;
    $(`bar-${word}`).style.width = `${chance * 0.8}%`;
    $(`chance-${word}`).textContent = chance < 1 ? "<1%" : `${Math.round(chance)}%`;
  });
});
