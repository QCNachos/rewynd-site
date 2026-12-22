// Illustrative fixed book only. No market data or trading connections.
const price = document.getElementById("price");
const result = document.getElementById("result");
const number = new Intl.NumberFormat("en-US");

function showCoverage() {
  const mark = price.valueAsNumber;
  const long = 10 * mark;
  const short = 5 * (200 - mark);
  const available = 1600 - long - short;

  document.getElementById("mark").value = mark;
  document.getElementById("long").textContent = number.format(long);
  document.getElementById("short").textContent = number.format(short);
  document.getElementById("total").textContent = number.format(long + short);
  result.classList.toggle("covered", available >= 0);
  if (available < 0) {
    result.textContent = `At ${mark}, claims exceed cash by ${-available}. The highest covered mark is 120.`;
  } else if (available === 0) {
    result.textContent = "At 120, claims exactly match the 1,600 available. No cash remains.";
  } else {
    result.textContent = `At ${mark}, the vault covers all claims with ${available} left over.`;
  }
}

price.addEventListener("input", showCoverage);
showCoverage();
document.getElementById("controls").hidden = false;

// Track the last section to reach the reading line, including on deep links.
const links = [...document.querySelectorAll("nav ol a")];
const sections = links.map((link) => document.querySelector(link.hash));
function highlightSection() {
  const active = sections.findLastIndex((section) => section.getBoundingClientRect().top <= 100);
  links.forEach((link, index) => {
    if (index === Math.max(0, active)) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}

window.addEventListener("scroll", highlightSection, { passive: true });
window.addEventListener("resize", highlightSection);
highlightSection();
