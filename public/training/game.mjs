import { intros, introSeconds, createDemo, enterMarket, clipPath } from "./intros.mjs";
import { artwork } from "./artwork.mjs";
import { F, FORK, N, value, empty, advance, order, quoteAt, openProfit, marketReturn } from "./market.mjs";
import { demoPace, specs } from "./scenarios.mjs";
import { scheduleInvite, cancelInvite } from "./invite.mjs";
const tabs = specs.map((s) => s.id);

const $ = (q) => document.querySelector(q),
  cv = $("canvas"),
  ctx = cv.getContext("2d"),
  play = $("#play"),
  hold = $("#hold"),
  panel = $("#panel");
const colors = ["#85dfff", "#c6a8ff", "#ffc17b"],
  small = matchMedia("(max-width:740px)"),
  reduced = matchMedia("(prefers-reduced-motion:reduce)");
const moneyFmt = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const signed = (v) => (Math.abs(v) < 0.005 ? "" : v < 0 ? "−" : "+");
const usd = (v) => signed(v) + "$" + moneyFmt.format(Math.abs(v));
const pct = (v) => signed(v) + Math.abs(v).toFixed(2) + "%";

const colorClass = (v) => (v >= 0.005 ? "profit" : v <= -0.005 ? "loss" : "");
const pad = (n) => String(n).padStart(2, "0");
const arrow = (up) =>
  '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  (up ? "M2 13L13 2M4 2H13V11" : "M2 3L13 14M4 14H13V5") +
  '"/></svg>';
function line(x, y, x1, y1, c, d = [], width = 1) {
  ctx.lineWidth = width;
  ctx.strokeStyle = c;
  ctx.setLineDash(d);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x1, y1);
  ctx.stroke();
  ctx.setLineDash([]);
}
function label(str, x, y, c, size, align = "left", bold = 400) {
  ctx.font = bold + " " + size + 'px "SFMono-Regular",Consolas,"Liberation Mono",monospace';
  ctx.textAlign = align;
  ctx.fillStyle = c;
  ctx.fillText(str, x, y);
}
function dot(x, y, r, c) {
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 2 * Math.PI);
  ctx.fill();
}
function resize() {
  const d = Math.min(2, devicePixelRatio || 1);
  w = cv.clientWidth;
  h = cv.clientHeight;
  cv.width = Math.round(w * d);
  cv.height = Math.round(h * d);
  ctx.setTransform(d, 0, 0, d, 0, 0);
  draw();
}

const num = (i) => "#" + String(i + 1).padStart(3, "0");
const val = (x, s) => (s.symbol === "SPX" ? "" : "$") + moneyFmt.format(x);
const worlds = specs.map(createDemo);
const marketIndex = () => tabs.indexOf(location.hash.slice(1).toLowerCase());
let index = marketIndex() === -1 ? tabs.indexOf("mars") : marketIndex();
let state = worlds[index],
  w,
  h,
  frame = 0,
  prev = 0,
  held = false,
  reverse = false,
  visible = true;
const quote = (i) => quoteAt(state, i);
const price = (q) => val(q, state.s);
function clock(t, full = false) {
  const s = state.s,
    dt = Math.floor(((t - F) * s.minutes) / 180 + 1e-6);
  if (s.symbol === "NVDA") {
    if (t >= N) return "Close";
    if (dt < 0) return "−" + Math.round(-dt / 60) + "h";
    const day = ["Mon", "Tue", "Wed", "Thu", "Fri"][Math.floor(dt / 1440)];
    return day + (full ? " " + pad(Math.floor(dt / 60) % 24) + ":" + pad(dt % 60) : "");
  }
  if (s.symbol === "H₂O") {
    if (t >= N) return "Close";
    const day = Math.floor(dt / 1440);
    return day < 0 ? "−" + -day + "d" : (full ? "Day " : "D") + (1 + day);
  }
  if (s.scheduled) {
    const m = 810 + dt;
    return pad(Math.floor(m / 60)) + ":" + pad(m % 60);
  }
  if (dt < 0)
    return "−" + (s.minutes > 2880 ? Math.round(-dt / 1440) + "d" : Math.round(-dt / 60) + "h");
  if (t >= N) return "Close";
  const d = 1 + Math.floor(dt / 1440),
    hour = pad(Math.floor(dt / 60) % 24),
    mm = pad(dt % 60);
  return (
    (full ? "Day " : "D") +
    d +
    (full ? "  " + hour + ":" + mm : s.minutes > 2880 ? "" : " " + hour + "h")
  );
}
function timeLeft(t) {
  const sec = Math.max(0, Math.ceil(((t - state.pos) * state.s.minutes) / 3 - 1e-6));
  if (state.s.symbol === "NVDA")
    return Math.floor(sec / 3600) + "h " + pad(Math.floor(sec / 60) % 60) + "m";
  return pad(Math.floor(sec / 60)) + ":" + pad(sec % 60);
}
function lastEvent() {
  return state.times.filter((t) => t <= state.pos).length - 1;
}
function selectEvent(j) {
  cancelInvite();
  state.selected = j === state.selected ? -1 : j;
  refresh();
}
function renderNews() {
  const { pos, trade: t, me, s, done, releases, times } = state;
  const latest = lastEvent(),
    j = state.selected < 0 ? latest : state.selected;
  const archive = j >= 0 && j < latest,
    breaking = j >= 0 && !archive && !done && !reverse && pos - times[j] < 19;
  const closed = done && !archive && state.selected === -1;
  $("#wire").classList.toggle("breaking", breaking);
  put(
    "#wire span",
    reverse
      ? "New run"
      : closed
        ? "Settlement"
        : j < 0
          ? s.wait
          : (archive || done ? "Earlier" : j === 0 ? "Breaking" : "Update") +
            " · " +
            clock(times[j], true) +
            (s.scheduled ? " ET" : s.symbol === "H₂O" ? "" : " UTC"),
  );
  put(
    "#wire p",
    reverse
      ? "Choose a new instance to trade again."
      : closed
        ? "Instance " +
          num(me) +
          " closed at " +
          price(quote(me)) +
          ". " +
          (t.count
            ? "Your " +
              (t.count === 1 ? "trade settled" : t.count + " trades settled") +
              " for " +
              usd(t.realized) +
              "."
            : "You finished without placing a trade.")
        : j < 0
          ? s.pending
          : releases[me][1 + j].replace("In this world, ", ""),
  );
  put(
    "#tips",
    done
      ? "Select a news marker to review your instance."
      : latest < 0
        ? s.tip
        : "Select a marker to revisit the news. Trading stays open until settlement.",
  );
  const bar = $("#events"),
    key = index + "-" + latest + "-" + me + "-" + done + "-" + reverse;
  if (bar.dataset.key !== key) {
    bar.dataset.key = key;
    bar.replaceChildren();
    if (!reverse)
      times.forEach((time, k) => {
        if (k > latest) return;
        const b = document.createElement("button");
        b.ariaLabel = "Review " + s.labels[k] + " at " + clock(time, true);
        b.onclick = () => selectEvent(k);
        bar.appendChild(b);
      });
  }
  [...bar.children].forEach((b, k) => b.setAttribute("aria-pressed", state.selected === k));
}
const briefing = $("#briefing");
const liquidityLabel = (value) => "$" + value.toLocaleString("en-US");
function activityRow(id) {
  const { traders, liquidity } = state.activity[id];
  return `<span class="activity"><span><b>${liquidityLabel(liquidity)}</b> liquidity</span>
    <span><b>${traders}</b> participants</span></span>`;
}

const video = $("#introClip");
const sound = $("#introSound");
const skip = $("#introSkip");
const bell = new Audio();
let muted = false;
let pendingBrief = null;

function closeBriefing() {
  if (!pendingBrief) return;
  const p = pendingBrief;
  pendingBrief = null;
  cancelAnimationFrame(p.frame);
  video.pause();
  video.removeAttribute("src");
  video.load();
  briefing.close();
}
briefing.oncancel = closeBriefing;
$("#briefBack").onclick = closeBriefing;

function setMuted(value) {
  muted = video.muted = value;
  sound.textContent = value ? "Unmute" : "Mute";
}
sound.onclick = () => setMuted(!muted);
skip.onclick = () => {
  if (pendingBrief?.card.live) finishIntro(pendingBrief, video.currentTime);
};

function finishIntro(p, elapsed) {
  if (p !== pendingBrief || document.hidden) return;
  const ring = !muted && !p.fallback;
  closeBriefing();
  enterMarket(state, p.card, elapsed);
  if (ring) bell.play().catch(() => {});
  join(p.card.id);
  $("#session").scrollIntoView({ block: "nearest", behavior: "instant" });
}

function textBrief(p) {
  if (p !== pendingBrief || p.fallback) return;
  p.fallback = true;
  p.remaining = demoPace.briefingSeconds;
  video.pause();
  video.hidden = sound.hidden = true;
  $("#briefDetails").hidden = false;
  $("#briefing progress").max = demoPace.briefingSeconds;
}

async function playIntro(p) {
  if (p !== pendingBrief || p.fallback || document.hidden) return;
  try {
    await video.play();
  } catch (error) {
    if (p !== pendingBrief || document.hidden || p.fallback) return;
    if (!muted && error.name === "NotAllowedError") {
      setMuted(true);
      return playIntro(p);
    }
    textBrief(p);
  }
}

// The file contains a four-second preview after the bell for downloads.
// Switch to the real order controls at the bell, before that preview plays.
function updateIntro(p, now) {
  if (p !== pendingBrief || document.hidden) return;
  const dt = (now - p.last) / 1000;
  p.last = now;
  if (!p.fallback) {
    const time = video.currentTime;
    p.stalled = time > p.time ? 0 : p.stalled + dt;
    p.time = time;
    p.remaining = introSeconds - time;
    // Leave the bell to the room even if the next frame arrives late.
    if (p.remaining < 0.1) video.muted = true;
    if (p.stalled > 6 || video.error) textBrief(p);
  } else {
    p.remaining -= dt;
  }
  if (p.remaining <= 0) return finishIntro(p, introSeconds);
  put("#briefStart b", Math.ceil(p.remaining) + "s");
  $("#briefing progress").value = p.remaining;
  p.frame = requestAnimationFrame(t => updateIntro(p, t));
}

document.addEventListener("visibilitychange", () => {
  const p = pendingBrief;
  if (!p) return;
  cancelAnimationFrame(p.frame);
  if (document.hidden) return video.pause();
  p.last = performance.now();
  playIntro(p);
  updateIntro(p, p.last);
});

function showBriefing(id) {
  if (briefing.open || state.me !== null) return;
  const { s, activity } = state;
  const card = intros[s.id].find(item => item.id === id);
  const p = pendingBrief = { card, last: performance.now(), stalled: 0, time: 0 };
  $("#briefing use").setAttribute("href", "/training/marks.svg#" + s.id);
  put("#briefWorld", s.market + " · " + num(id) + (card.live ? " · Live" : " · Pre-open"));
  put("#briefTitle", activity[id].headline);
  put("#briefStory", s.briefing.story);
  put("#briefPrice", price(card.price));
  put("#briefLiquidity", liquidityLabel(card.seed));
  put("#briefCount", String(card.traders));
  put("#briefPeople", card.live ? "Traders" : "Waiting");
  put("#briefQuote", card.live ? "Current" : "Open");
  skip.hidden = !card.live;
  $("#briefStart").hidden = $("#briefing progress").hidden = !!card.live;
  $("#briefing progress").max = introSeconds;
  $("#briefDetails").hidden = true;
  video.hidden = sound.hidden = false;
  const path = clipPath(s.id, id);
  $("#introDownload").href = path;
  bell.pause();
  briefing.showModal();
  if (reduced.matches) {
    textBrief(p);
  } else {
    bell.src = "/training/clips/" + (card.live ? "live.wav" : "open.wav");
    video.src = path;
    setMuted(muted);
    playIntro(p);
  }
  updateIntro(p, p.last);
}

function join(id) {
  if (state.me !== null || reverse) return;
  if (!state.ids.includes(id)) return;
  state.me = id;
  state.running = true;
  state.reveal = 0;
  if (panel.open) panel.close();
  build();
  $("h1").focus({ preventScroll: true });
}
function fill(side) {
  if (!reverse && order(state, side)) refresh();
}
const put = (sel, val) => {
  const el = $(sel);
  if (el.textContent !== val) el.textContent = val;
};
function dial() {
  let ticks = "";
  for (let i = 0; i < 120; i++) {
    const major = i % 10 === 0;
    ticks +=
      '<path transform="rotate(' +
      i * 3 +
      ' 200 200)" d="M200 55 v' +
      (major ? 17 : i % 5 === 0 ? 11 : 6) +
      '" stroke="' +
      (major ? "#cdefff" : "var(--ice)") +
      '" opacity="' +
      (major ? 0.95 : 0.56) +
      '" stroke-width="' +
      (major ? 2 : 1) +
      '"/>';
  }
  let rings = [90, 113, 151, 171, 201, 231, 267]
    .map(
      (r, i) =>
        '<circle cx="200" cy="200" r="' +
        r +
        '" fill="none" stroke="var(--ice)" stroke-opacity="' +
        (i === 2 ? 0.42 : 0.16) +
        '" stroke-dasharray="' +
        (i % 2 ? "2 6" : "none") +
        '"/>',
    )
    .join("");
  $("#dial").innerHTML =
    '<defs><radialGradient id="glow"><stop stop-color="#47799a" stop-opacity=".3"/><stop offset="1" stop-color="#14283c" stop-opacity="0"/></radialGradient></defs><circle cx="200" cy="200" r="196" fill="url(#glow)"/>' +
    rings +
    ticks +
    '<g class="sweep"><path d="M200 49A151 151 0 0 1 342 251" fill="none" stroke="var(--ice)" stroke-width="2"/><circle cx="342" cy="251" r="11" fill="var(--ice)" opacity=".2"/><circle cx="342" cy="251" r="5" fill="var(--ice)"/></g><g fill="#bce8ff" text-anchor="middle">' +
    artwork[state.s.id] +
    "</g>";
}

// Draw only the history that is visible at entry. All three use the same scale.
function sparkline(history, limit) {
  const y = (v) => (22 - v * 19 / limit).toFixed(1);
  const points = history.map((v, i) =>
    `${(i * 120 / (history.length - 1)).toFixed(1)},${y(v)}`,
  );
  return `<svg viewBox="-2 0 126 44" aria-hidden="true" fill="none">
    <path d="M0 22h120" stroke="#576672" stroke-dasharray="3 4" />
    <polyline points="${points.join(" ")}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" />
    <circle cx="120" cy="${y(history.at(-1))}" r="2.6" fill="currentColor" />
  </svg>`;
}

function showChoices() {
  const { s, ids, lines, activity } = state;
  put("#reference", `${s.symbol} reference · ${price(s.base)}`);
  const histories = ids.map((id) => lines[id].slice(FORK, F + 1));
  const scale = Math.max(...histories.flat().map(Math.abs));
  $("#choices").replaceChildren(...ids.map((id, index) => {
    const q = quoteAt(state, id, F);
    const move = (q / s.base - 1) * 100;
    const { longPct } = activity[id];
    const cardInfo = intros[s.id][index];
    const card = document.createElement("button");
    card.className = "choice";
    card.innerHTML = `
      <span class="card-top">
        <span class="micro">Instance ${num(id)} · ${cardInfo.live ? "Live" : "Pre-open"}</span>
        <span class="move ${colorClass(move)}">${pct(move)}</span>
      </span>
      <span class="snapshot ${colorClass(move)}">
        <strong>${price(q)}</strong>
        ${sparkline(histories[index], scale)}
      </span>
      ${cardInfo.live ? `${activityRow(id)}
      <span class="split">
        <span>${longPct}% long</span>
        <span class="balance" aria-hidden="true" style="--long:${longPct}%"></span>
        <span>${100 - longPct}% short</span>
      </span>` : `<span class="activity">
        <span><b>${liquidityLabel(cardInfo.seed)}</b> creator seed</span>
        <span><b>${cardInfo.traders}</b> waiting</span>
      </span><span class="split">Waiting room open</span>`}
      <span class="enter">Enter instance <b aria-hidden="true">→</b></span>`;
    card.onclick = () => showBriefing(id);
    return card;
  }));
}

function build() {
  closeBriefing();
  $("main").dataset.sky = state.s.id;
  const { s, me } = state,
    waiting = me === null;
  tabs.forEach((id, i) => $("#" + id).setAttribute("aria-pressed", index === i));
  $("#lobby").hidden = !waiting;
  $("#session").hidden = waiting;
  if (waiting) {
    put("#market", s.market);
    $("#introTitle").innerHTML = s.hero;
    put("#explain", s.intro);
    dial();
    showChoices();
  } else {
    $("#events").dataset.key = "";
    $("#tickets").replaceChildren();
    $(".orders").dataset.side = "";
    refresh();
    resize();
  }
  resetClock();
}
function swap() {
  const side = state.trade.side;
  if (!side || reverse || state.done) return;
  fill(0);
  fill(-side);
}
function controls() {
  const focused = $(".orders").contains(document.activeElement);
  const t = state.trade,
    o = $(".orders"),
    key = reverse ? "reset" : String(t.side);
  if (o.dataset.side === key) return;
  o.dataset.side = key;
  if (reverse) {
    o.innerHTML = '<span class="state">Rewinding…</span>';
    return;
  }
  if (!t.side) {
    o.innerHTML =
      '<button class="long">' +
      arrow(true) +
      'Long</button><button class="short">' +
      arrow(false) +
      "Short</button>";
    $(".long").onclick = () => fill(1);
    $(".short").onclick = () => fill(-1);
  } else {
    o.innerHTML =
      '<button class="close">Close</button><button class="flip">Go ' +
      (t.side > 0 ? "short" : "long") +
      "</button>";
    $(".close").onclick = () => fill(0);
    $(".flip").onclick = swap;
    $(".flip").title = "Close your position and open the opposite side at the current quote";
  }
  if (focused && !state.done) o.querySelector("button")?.focus({ preventScroll: true });
}
function hue(i) {
  const ids = [state.me, ...state.ids.filter((n) => n !== state.me)];
  return colors[ids.indexOf(i)];
}
function summary() {
  const { s, me, ids, releases } = state;
  $("#tickets").innerHTML = ids.map((id) => {
    const change = marketReturn(state, id);
    return `<article class="${me === id ? "mine" : ""}" style="--c:${hue(id)}">
      <div class="row">
        <span class="ticker">${s.symbol} · ${num(id)}</span>
        <span class="name">${id === me ? "Your world" : "Parallel"}</span>
      </div>
      <div class="result">${releases[id][5]}</div>
      <div class="price">${price(quote(id))}<span class="${colorClass(change)}">${pct(change)}</span></div>
      ${activityRow(id)}
    </article>`;
  }).join("");
}
function refresh() {
  const { me, s, pos, trade: t, done, running } = state;
  if (me === null) return;
  const pre = pos < state.times[0],
    q = quote(me),
    net = t.realized + openProfit(state);
  const changed = $("#stage").classList.contains("settled") !== done;
  $("#stage").classList.toggle("settled", done);
  $("#trade").hidden = done;
  $("#tickets").hidden = !done;
  $("#all").hidden = !done;
  if (done && (!$("#tickets").childElementCount || changed)) summary();
  cv.setAttribute(
    "aria-label",
    done
      ? "Closing paths for three instances. Yours is blue."
      : s.symbol + " price in instance " + num(me),
  );
  put("h1", done ? "How the other worlds traded" : s.title);
  const countdown = s.scheduled && pre && running && !reverse;
  put(
    ".sub",
    done
      ? `You ${t.count ? "traded" : "watched"} ${s.symbol} in ${num(me)}. ` +
        `The market ran for ${s.duration} of simulated time. Returns use each world’s opening price.`
      : reverse
        ? "Resetting this run…"
        : `Instance ${num(me)} · ${s.pair}${countdown ? " · " + clock(pos, true) + " ET" : ""}`,
  );
  const zone = s.scheduled ? "ET" : "UTC";
  const marketClock = s.id === "mars" ? "Mars · 2080" : "Market time · " + zone;
  put(
    "#status",
    reverse
      ? "Rewinding"
      : done
        ? "Your final P&L"
        : !running
          ? "Paused"
          : countdown
            ? s.id === "nvda" ? "Earnings in" : "Decision in"
            : marketClock,
  );
  put("#clock", done ? usd(net) : countdown ? timeLeft(state.times[0]) : clock(pos, true));
  $("#clock").className = done
    ? colorClass(net)
    : countdown
      ? "hot"
      : "";
  put("#current", s.symbol + "   /   " + num(me));
  put("#quote", price(q));
  const change = marketReturn(state, me);
  put("#change", pct(change) + " since open");
  $("#change").className = colorClass(change);
  put("#pos", t.side > 0 ? "Long" : t.side < 0 ? "Short" : "Flat");
  put("#entry", t.side ? price(t.entry) : "—");
  put("#pl", usd(net));
  $("#pl").className = colorClass(net);
  controls();
  renderNews();
  const p = running ? "Pause" : "Resume";
  if (!play.firstElementChild || play.getAttribute("aria-label") !== p) {
    play.setAttribute("aria-label", p);
    play.innerHTML =
      '<svg viewBox="0 0 14 14" fill="currentColor"><path d="' +
      (p === "Pause" ? "M2 1H5V13H2ZM9 1H12V13H9Z" : "M2 1L13 7L2 13Z") +
      '"/></svg>';
  }
  play.hidden = done;
  play.disabled = reverse;
  put(
    "#hold span",
    held
      ? "Release to reset"
      : reverse
        ? "Rewinding…"
        : done
          ? "Rewynd & replay"
          : "Hold to Rewynd",
  );
  put("#all", "Compare all 25");
  if (changed && done) $("#all").focus({ preventScroll: true });
  if (changed) resize();
  else draw();
}
function draw() {
  if (!w || !h || state.me === null) return;
  const { me, s, ids, done, pos: now } = state,
    p = state.lines[me],
    mobile = small.matches,
    compact = w < 520;
  ctx.clearRect(0, 0, w, h);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  const top = compact || mobile ? 36 : 43,
    bottom = h - (mobile ? 22 : 34),
    right = w - (done ? (mobile ? 51 : compact ? 49 : 82) : mobile ? 69 : 92);
  const maxT = done ? N : Math.max(s.scheduled ? 136 : 108, Math.min(N, now + 20));
  const X = (t) => 3 + ((right - 3) * t) / maxT;
  const high = done
    ? Math.max(s.hi, ...ids.flatMap((i) => state.lines[i]))
    : Math.max(s.hi * 0.24, ...p.slice(0, Math.floor(now) + 1), value(p, now)) +
      (s.hi - s.lo) * 0.07;
  const low = done
    ? Math.min(s.lo, ...ids.flatMap((i) => state.lines[i]))
    : Math.min(s.lo * 0.24, ...p.slice(0, Math.floor(now) + 1), value(p, now)) -
      (s.hi - s.lo) * 0.07;
  const Y = (v) => top + ((high - v) / (high - low)) * (bottom - top);
  const py = Y(done ? 0 : p[F]),
    tail = X(now);
  const grid =
    state.s.id === "nvda"
      ? [0, 30, 60, 96, 132, 168, 204, 240].filter((t) => !compact || [0, 60, 132, 204].includes(t))
      : Array.from({ length: 9 }, (_, k) => k * (compact || w < 650 ? 60 : 30));
  for (const i of grid) {
    if (i > maxT || (!done && i === N)) break;
    const x = X(i);
    line(x, top, x, bottom, "#212f36", [1, 6]);
    label(
      clock(i, false),
      x,
      h - (mobile ? 5 : 10),
      i === F ? "#e6edf4" : "#80939e",
      mobile ? 9 : 11,
      i ? "center" : "left",
    );
  }
  for (let i = 0; i <= 5; i++) {
    const y = top + ((bottom - top) * i) / 5;
    line(0, y, right, y, "#26323b", [2, 6]);
    if (!done && Math.abs(y - Y(value(p, now))) > 20)
      label(
        price(s.base * (1 + (high - ((high - low) * i) / 5) / 100)),
        w - 3,
        y + 4,
        "#8294a1",
        mobile ? 9 : 11,
        "right",
      );
  }
  line(0, py, right, py, "#4b5a67", [3, 5]);
  const latest = lastEvent(),
    focus = state.selected < 0 ? latest : state.selected;
  const pending = s.scheduled && latest < 0;
  const count = pending ? 1 : latest + 1;
  const labelY = compact || mobile ? 10 : 19;
  for (let j = 0; j < count; j++) {
    const t = state.times[j],
      x = X(t),
      active = pending || j === focus;
    const tint = pending ? "#c2d6e5" : active ? "#ffca7e" : "#a6b9c8";
    line(x, top - 4, x, bottom, tint + (active ? "de" : "99"), [1, 5], active ? 1.55 : 1.1);
    if (!pending) {
      const btn = $("#events").children[j];
      if (btn) btn.style.left = x + "px";
      const y = Y(value(p, t));
      dot(x, y, active ? 5 : 3.3, "#071219");
      dot(x, y, active ? 3.2 : 2.2, tint);
    }
    if (active) {
      const r = mobile || compact ? 10 : 12;
      const name = pending
        ? state.s.id === "nvda"
          ? compact
            ? "Earnings · Tue 16:00"
            : "Earnings · Tue 16:00 ET"
          : compact
            ? "FOMC 14:00"
            : "FOMC · 14:00 ET"
        : s.labels[j];
      const width = name.length * r * 0.605 + 12;
      let align = compact || mobile ? "above" : x + width < w - 2 ? "left" : "right";
      if (!compact && !mobile && j + 1 < count && X(state.times[j + 1]) - x < width + 7)
        align = "right";
      if (j > 0 && align === "right" && x - X(state.times[j - 1]) < width + 7) align = "left";
      if (align === "above") {
        label(
          name,
          Math.max(width / 2, Math.min(w - width / 2, x)),
          labelY + 3,
          tint,
          r,
          "center",
          600,
        );
      } else label(name, x + (align === "right" ? -11 : 11), labelY + 4, tint, r, align, 600);
    }
    const my = mobile || compact ? top - 11 : labelY;
    if (!pending && $("#events").children[j]) $("#events").children[j].style.top = my + "px";
    if (active && !pending && now - t < 9 && !done)
      dot(x, my, 5 + (now - t) * 1.3, "rgba(255,191,104," + 0.29 * (1 - (now - t) / 9) + ")");
    dot(x, my, active ? 4 : 3, tint);
  }
  function curve(p, a, b, c, width, glow) {
    ctx.save();
    ctx.strokeStyle = c;
    ctx.lineWidth = width;
    if (glow) {
      ctx.shadowBlur = glow;
      ctx.shadowColor = c + "77";
    }
    ctx.beginPath();
    ctx.moveTo(X(a), Y(p[a]));
    for (let i = a + 1; i <= b; i++) ctx.lineTo(X(i), Y(p[i]));
    ctx.lineTo(X(b), Y(value(p, b)));
    ctx.stroke();
    ctx.restore();
  }

  curve(p, 0, done ? FORK : F, "#d3dee7", 1.7, 0);
  const reveal = done ? F + (N - F) * (1 - Math.pow(1 - state.reveal, 2)) : F;
  const laneY = [];
  if (done && mobile) {
    const order = ids.slice().sort((a, b) => state.lines[b][N] - state.lines[a][N]);
    let floor = top - 16;
    for (const id of order) {
      laneY[id] = floor = Math.max(floor + 16, Y(state.lines[id][N]));
    }
    let ceiling = bottom + 16;
    for (const id of order.reverse()) laneY[id] = ceiling = Math.min(ceiling - 16, laneY[id]);
  }
  for (const id of [...ids.filter((i) => i !== me), me]) {
    if (id !== me && !done) continue;
    const i = ids.indexOf(id),
      end = id === me ? now : reveal,
      path = state.lines[id],
      x = X(end),
      y = Y(value(path, end)),
      c = hue(id);
    if (done) {
      curve(path, FORK, F, c, 1.4, 0);
      dot(X(F), Y(path[F]), 3, c);
    }
    curve(path, F, end, c, me === id ? 2.35 : 1.85, me === id ? 10 : 5);
    if (done) {
      const lane = mobile ? laneY[id] : ((h + 12) * (i + 0.5)) / 3 - 6,
        edge = mobile ? w - 30 : w;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.bezierCurveTo(x + (edge - x) * 0.43, y, edge - (edge - x) * 0.38, lane, edge, lane);
      ctx.strokeStyle = c + "96";
      ctx.setLineDash([3, 5]);
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.setLineDash([]);
      if (mobile) label(num(id), w - 1, lane + 3, c, 10, "right", 700);
    } else {
      line(tail, y, right, y, c + "aa", [3, 4]);
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.roundRect(right + 3, y - 11, w - right - 3, 22, 4);
      ctx.fill();
      label(
        price(quote(me)),
        right + (w - right) / 2 + 1,
        y + 3.5,
        "#091827",
        mobile ? 10 : 12,
        "center",
        700,
      );
    }
    dot(x, y, mobile ? 6 : 10, c + "2b");
    dot(x, y, mobile ? 2.8 : 4, c);
  }
  const anchor = X(done ? FORK : F);
  dot(anchor, py, 5, "#e1edf6");
  dot(anchor, py, 2, "#152435");
  if (done || reverse) return;
  if (state.trade.side) {
    const y0 = Y(value(p, state.trade.at));
    line(X(state.trade.at), y0, tail, y0, "#aec2cd88", [3, 5]);
  }
  const covered = [];
  for (const a of [...state.marks].reverse()) {
    const x = X(a.t),
      y = Y(value(p, a.t)),
      c = a.side > 0 ? "#60f7b8" : a.side < 0 ? "#ff8baa" : "#d4e0ea";
    dot(x, y, 4, "#071318");
    dot(x, y, 2.7, c);
    const tw = compact ? 34 : 49;
    if (covered.some((cx) => Math.abs(cx - x) < tw + 2)) continue;
    covered.push(x);
    const ty = y + (y < top + 42 ? 1 : -1) * (mobile ? 17 : 26);
    line(x, y, x, ty, c + "cc");
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.roundRect(x - tw / 2, ty - 8, tw, 16, 3);
    ctx.fill();
    label(
      a.side > 0 ? "LONG" : a.side < 0 ? "SHORT" : "EXIT",
      x,
      ty + 3.5,
      "#071216",
      compact ? 9 : 10,
      "center",
      700,
    );
  }
}
function schedule() {
  if (
    visible &&
    !document.hidden &&
    !panel.open &&
    !frame &&
    (reverse || state.running || (state.done && state.reveal < 1)) &&
    !(held && state.pos === F)
  )
    frame = requestAnimationFrame(tick);
}
function resetClock() {
  prev = 0;
  schedule();
}
function reset() {
  reverse = held = false;
  state = worlds[index] = createDemo(state.s);
  hold.classList.remove("down");
  build();
  $("#introTitle").focus({ preventScroll: true });
}
function tick(ts) {
  frame = 0;
  if (panel.open || !visible || document.hidden) return;
  const dt = prev ? Math.max(0, Math.min(120, ts - prev)) : 0;
  prev = ts;
  if (reverse) {
    state.pos = Math.max(F, state.pos - dt * demoPace.rewindTicksPerMs);
    if (state.pos === F && !held) {
      reset();
      return;
    }
  } else if (state.done) {
    state.reveal = Math.min(1, state.reveal + dt / demoPace.comparisonMs);
  } else if (state.running) {
    const prevNews = lastEvent();
    advance(state, dt);
    if (lastEvent() !== prevNews) state.selected = -1;
    if (state.done) {
      state.selected = -1;
      state.reveal = reduced.matches ? 1 : 0;
      scheduleInvite();
    }
  }
  refresh();
  schedule();
}
function begin() {
  if (held || state.me === null || reverse) return;
  cancelInvite();
  reverse = held = true;
  state.selected = -1;
  hold.classList.add("down");
  state.trade = empty();
  state.marks = [];
  state.done = false;
  state.reveal = 0;
  if (reduced.matches) state.pos = F;
  refresh();
  resetClock();
}
function release() {
  if (!held) return;
  held = false;
  hold.classList.remove("down");
  if (state.pos <= F) {
    reset();
    return;
  }
  refresh();
  resetClock();
}
hold.onpointerdown = (e) => {
  if (e.button === 0 && e.isPrimary) {
    hold.setPointerCapture(e.pointerId);
    begin();
  }
};
hold.onpointerup = hold.onpointercancel = hold.onlostpointercapture = release;
hold.oncontextmenu = (e) => e.preventDefault();
hold.onkeydown = (e) => {
  if (e.key === " " || e.key === "Enter") {
    e.preventDefault();
    if (!e.repeat) begin();
  }
};
hold.onkeyup = (e) => {
  if (e.key === " " || e.key === "Enter") {
    e.preventDefault();
    release();
  }
};
hold.onclick = (e) => {
  if (e.detail === 0 && !held) {
    begin();
    release();
  }
};
hold.onblur = window.onblur = release;

play.onclick = () => {
  if (reverse || state.me === null) return;
  if (state.done) {
    begin();
    release();
    return;
  }
  state.running = !state.running;
  refresh();
  resetClock();
};
function switchTo(i) {
  if (i === index) return;
  cancelInvite();
  bell.pause();
  if (reverse) reset();
  index = i;
  state = worlds[index];
  build();
}
function compare() {
  if (!state.done) return;
  cancelInvite();
  const { s, me, lines, releases } = state;
  put("#panelTitle", s.symbol + " · 25 parallel instances");
  put("#caption", "Each return starts at that world’s opening price. Your instance is highlighted.");
  let html =
    '<thead><tr><th>Instance</th><th>What happened</th><th class="spark">Path</th><th>Close</th><th>Return</th></tr></thead><tbody>';
  lines.forEach((p, i) => {
    const q = quote(i),
      r = marketReturn(state, i);
    const pts = p
      .map((v, j) =>
        [((j / N) * 100).toFixed(1), (((s.hi - v) * 30) / (s.hi - s.lo)).toFixed(1)].join(","),
      )
      .join(" ");
    const clr = me === i ? "#a4dfff" : "#97afc1";
    html +=
      '<tr class="' +
      (i === me ? "mine" : "") +
      '"><td>' +
      num(i) +
      (me === i ? "<span>Yours</span>" : "") +
      "</td><td>" +
      releases[i][5] +
      '</td><td class="spark"><svg viewBox="0 0 100 30" aria-hidden="true"><polyline fill="none" stroke="' +
      clr +
      '" points="' +
      pts +
      '"/></svg></td><td>' +
      price(q) +
      "<span>Open " + price(quoteAt(state, i, F)) + "</span>" +
      '</td><td class="' +
      colorClass(r) +
      '">' +
      pct(r) +
      "</td></tr>";
  });
  $("table").innerHTML = html + "</tbody>";
  panel.showModal();
  panel.scrollTop = 0;
}
$("#all").onclick = compare;
$("#back").onclick = () => panel.close();
panel.onclose = resetClock;
tabs.forEach(
  (id, i) =>
    ($("#" + id).onclick = () => {
      history.replaceState(null, "", "#" + id);
      switchTo(i);
    }),
);
window.addEventListener("hashchange", () => {
  if (marketIndex() >= 0) switchTo(marketIndex());
});
document.addEventListener("visibilitychange", resetClock);
new ResizeObserver(resize).observe(cv);
new IntersectionObserver(([e]) => {
  visible = e.isIntersecting;
  if (visible) resetClock();
  else {
    cancelAnimationFrame(frame);
    frame = 0;
  }
}).observe($("main"));
build();
resize();
