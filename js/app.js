// alug — site engine v2: chrome, cart, per-texture strap art, watch+strap
// composites, high-fidelity ad artwork, page routers

const inr = n => "₹" + n.toLocaleString("en-IN");
const qs = new URLSearchParams(location.search);

/* ---------------- shared chrome ---------------- */

const LOGO = `<a class="logo" href="index.html" aria-label="alug home"><span class="l-a">a</span><span class="l-w"><span class="l-1">1</span>u<span class="l-9">9</span></span><span class="l-bar"><i class="bt-l"></i><i class="bt-r"></i></span></a>`;

function mountChrome() {
  const page = document.body.dataset.page || "";
  const hdr = document.getElementById("hdr");
  if (hdr) hdr.innerHTML = `
  <div class="site-header">
    <div class="inner">
      ${LOGO}
      <nav>
        <a href="straps.html" class="${page === "straps" || page === "product" ? "active" : ""}">Straps</a>
        <a href="watches.html" class="${["watches","watch"].includes(page) ? "active" : ""}">Shop by watch</a>
        <a href="art.html" class="${["art","artwork"].includes(page) ? "active" : ""}">Art &amp; paper</a>
        <a href="journal.html" class="${["journal","article"].includes(page) ? "active" : ""}">Journal</a>
        <a href="about.html" class="${page === "about" ? "active" : ""}">Manifesto</a>
      </nav>
      <button class="cart-btn" onclick="openCart()">Cart <span class="cart-count" id="cart-count">0</span></button>
    </div>
  </div>`;

  const ftr = document.getElementById("ftr");
  if (ftr) ftr.innerHTML = `
  <footer class="site-footer">
    <div class="wrap">
      <div class="cols">
        <div>
          ${LOGO}
          <p class="footer-tag">Different straps for different wrists. Mechanical watches only — if it charges overnight, we can't help you.</p>
        </div>
        <div>
          <h5>Shop</h5>
          <a href="straps.html">All straps</a>
          <a href="straps.html?family=curved">Curved-end line</a>
          <a href="straps.html?family=prx">PRX fit</a>
          <a href="straps.html?tag=odd lugs">The 21 Club</a>
          <a href="art.html">Art &amp; paper</a>
        </div>
        <div>
          <h5>House</h5>
          <a href="watches.html">Shop by watch</a>
          <a href="journal.html">Journal</a>
          <a href="about.html">Manifesto</a>
        </div>
        <div>
          <h5>The dispatch</h5>
          <p style="font-size:13.5px;opacity:0.75;margin-bottom:8px">One email a month. Straps, drops, and strong opinions about taper.</p>
          <div class="newsletter">
            <input type="email" placeholder="you@example.com" aria-label="Email for newsletter">
            <button class="btn brass sm" onclick="toast('Prototype: newsletter wiring comes at launch')">Join</button>
          </div>
        </div>
      </div>
      <div class="fine">
        <span>© 2026 alug · Made in India, worn on mechanical wrists everywhere</span>
        <span>No Apple Watches were considered during the making of this site.</span>
      </div>
    </div>
  </footer>
  <div class="cart-overlay" onclick="closeCart()"></div>
  <aside class="cart-drawer" aria-label="Shopping cart">
    <header><h3>Your wristwear</h3><button class="cart-close" onclick="closeCart()" aria-label="Close cart">×</button></header>
    <div class="cart-items" id="cart-items"></div>
    <div class="cart-footer" id="cart-footer"></div>
  </aside>
  <div class="toast" id="toast"></div>`;
  renderCart();
}

/* ---------------- cart ---------------- */

const CART_KEY = "alug-cart";
const getCart = () => { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { return []; } };
const saveCart = c => { localStorage.setItem(CART_KEY, JSON.stringify(c)); renderCart(); };

function findItem(type, id) {
  if (type === "strap") return STRAPS.find(s => s.id === id);
  if (type === "art") return ART.find(a => a.id === id);
  if (type === "notebook") return NOTEBOOKS.find(n => n.id === id);
  return null;
}

function addToCart(type, id, variant, qty) {
  const cart = getCart();
  const key = `${type}:${id}:${variant || ""}`;
  const line = cart.find(l => l.key === key);
  if (line) line.qty += qty || 1;
  else cart.push({ key, type, id, variant: variant || "", qty: qty || 1 });
  saveCart(cart);
  toast("Added to cart");
  openCart();
}

function bumpQty(key, delta) {
  let cart = getCart();
  const line = cart.find(l => l.key === key);
  if (!line) return;
  line.qty += delta;
  if (line.qty <= 0) cart = cart.filter(l => l.key !== key);
  saveCart(cart);
}

function renderCart() {
  const cart = getCart();
  const count = cart.reduce((n, l) => n + l.qty, 0);
  const badge = document.getElementById("cart-count");
  if (badge) badge.textContent = count;
  const box = document.getElementById("cart-items");
  const foot = document.getElementById("cart-footer");
  if (!box || !foot) return;
  if (!cart.length) {
    box.innerHTML = `<div class="cart-empty">Your wrist is unaccompanied.<br>That's fixable.</div>`;
    foot.innerHTML = `<a class="btn" href="straps.html" style="justify-content:center">Browse straps</a>`;
    return;
  }
  let total = 0;
  box.innerHTML = cart.map(l => {
    const item = findItem(l.type, l.id);
    if (!item) return "";
    const price = item.price * l.qty;
    total += price;
    const swatch = l.type === "strap" ? item.hex : (item.palette ? item.palette[0] : "#2A241B");
    const name = item.name || item.title || item.short;
    const sub = l.type === "strap" ? `${l.variant === 12 || l.variant === "12" ? "fitted" : l.variant + "mm"} · ${item.material}` : (item.size || item.detail || "");
    return `<div class="cart-item">
      <div class="ci-swatch" style="background:${swatch}"></div>
      <div class="ci-info">
        <div class="ci-name">${l.type === "art" ? item.short : name}</div>
        <div class="ci-sub">${sub}</div>
        <div class="ci-qty">
          <button onclick="bumpQty('${l.key}',-1)" aria-label="Decrease">−</button>
          <span>${l.qty}</span>
          <button onclick="bumpQty('${l.key}',1)" aria-label="Increase">+</button>
        </div>
      </div>
      <div class="ci-price">${inr(price)}</div>
    </div>`;
  }).join("");
  foot.innerHTML = `
    <div class="total-row"><span>Subtotal</span><span>${inr(total)}</span></div>
    <button class="btn brass" onclick="toast('Prototype: Razorpay checkout wires in at launch')">Checkout</button>
    <p class="note">Free shipping across India above ₹3,000 · COD available at launch</p>`;
}

function openCart() { document.body.classList.add("cart-open"); }
function closeCart() { document.body.classList.remove("cart-open"); }

let toastTimer;
function toast(msg) {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}

/* ---------------- shared render utils ---------------- */

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const ch = s => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * f)));
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

// per-texture strap surface detail, drawn inside x:[x0,x1] y:[y0,y1]
function texDetail(s, x0, x1, y0, y1) {
  const w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2;
  const dark = shade(s.hex, 0.7), light = shade(s.hex, 1.25);
  let t = "";
  if (s.tex === "leather") {
    for (let i = 1; i < 6; i++) t += `<path d="M ${x0 + 4} ${y0 + i * h / 6} Q ${cx} ${y0 + i * h / 6 + 3} ${x1 - 4} ${y0 + i * h / 6}" stroke="${dark}" stroke-width="0.8" fill="none" opacity="0.4"/>`;
    t += `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="${light}" opacity="0.08"/>`;
  } else if (s.tex === "suede") {
    for (let i = 0; i < 40; i++) {
      const px = x0 + 3 + ((i * 37) % (w - 6)), py = y0 + 3 + ((i * 53) % (h - 6));
      t += `<circle cx="${px}" cy="${py}" r="0.9" fill="${i % 2 ? dark : light}" opacity="0.3"/>`;
    }
  } else if (s.tex === "croc") {
    const rows = Math.floor(h / 14), cols = 3;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const rw = (w - 10) / cols;
      t += `<rect x="${x0 + 5 + c * rw + (r % 2 ? rw / 3 : 0)}" y="${y0 + 4 + r * 14}" width="${rw - 3}" height="11" rx="4" fill="${light}" opacity="0.14" stroke="${dark}" stroke-width="0.7"/>`;
    }
  } else if (s.tex === "perf") {
    const rows = Math.floor(h / 13);
    for (let r = 1; r < rows; r++) for (let c = 0; c < 3; c++)
      t += `<circle cx="${x0 + w * 0.28 + c * w * 0.22}" cy="${y0 + r * 13}" r="2.3" fill="${dark}" opacity="0.9"/>`;
  } else if (s.tex === "rivet") {
    for (let i = 1; i < 6; i++) t += `<line x1="${x0 + 4}" y1="${y0 + i * h / 6}" x2="${x1 - 4}" y2="${y0 + i * h / 6}" stroke="${dark}" stroke-width="0.8" opacity="0.35"/>`;
    t += `<circle cx="${x0 + w * 0.3}" cy="${y0 + 12}" r="3.2" fill="${light}" stroke="${dark}" stroke-width="1"/>
          <circle cx="${x0 + w * 0.7}" cy="${y0 + 12}" r="3.2" fill="${light}" stroke="${dark}" stroke-width="1"/>`;
  } else if (s.tex === "tropic") {
    for (let yy = y0 + 4; yy < y1 - 3; yy += 7) for (let xx = x0 + 4; xx < x1 - 5; xx += 7)
      t += `<rect x="${xx}" y="${yy}" width="4.5" height="4.5" rx="1.4" fill="none" stroke="${dark}" stroke-width="0.9" opacity="0.7"/>`;
  } else if (s.tex === "fkm") {
    for (let i = 1; i < Math.floor(h / 9); i++) t += `<line x1="${x0 + 3}" y1="${y0 + i * 9}" x2="${x1 - 3}" y2="${y0 + i * 9}" stroke="${dark}" stroke-width="2.6" opacity="0.55" stroke-linecap="round"/>`;
  } else if (s.tex === "sail") {
    for (let i = 0; i < Math.floor(h / 4); i++) t += `<line x1="${x0}" y1="${y0 + i * 4}" x2="${x1}" y2="${y0 + i * 4}" stroke="${light}" stroke-width="0.7" opacity="0.35"/>`;
    for (let i = 0; i < Math.floor(w / 4); i++) t += `<line x1="${x0 + i * 4}" y1="${y0}" x2="${x0 + i * 4}" y2="${y1}" stroke="${dark}" stroke-width="0.5" opacity="0.25"/>`;
  } else if (s.tex === "nato") {
    const st = s.stripes || [s.hex];
    const bw = w / st.length;
    st.forEach((c, i) => { t += `<rect x="${x0 + i * bw}" y="${y0}" width="${bw}" height="${h}" fill="${c}"/>`; });
    for (let i = 1; i < Math.floor(h / 5); i++) t += `<line x1="${x0}" y1="${y0 + i * 5}" x2="${x1}" y2="${y0 + i * 5}" stroke="#000" stroke-width="0.4" opacity="0.12"/>`;
  } else if (s.tex === "canvas") {
    for (let yy = y0; yy < y1; yy += 5) for (let xx = x0; xx < x1; xx += 5)
      t += `<rect x="${xx}" y="${yy}" width="2.5" height="2.5" fill="${(xx + yy) % 10 ? light : dark}" opacity="0.15"/>`;
  }
  return t;
}

function stitchLines(s, x0, x1, y0, y1) {
  if (["nato", "fkm", "tropic"].includes(s.tex)) return "";
  return `<line x1="${x0 + 5}" y1="${y0 + 4}" x2="${x0 + 5}" y2="${y1 - 4}" stroke="${s.stitch}" stroke-width="1.6" stroke-dasharray="5 4"/>
          <line x1="${x1 - 5}" y1="${y0 + 4}" x2="${x1 - 5}" y2="${y1 - 4}" stroke="${s.stitch}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
}

/* ---------------- strap product art ---------------- */

function strapSVG(s, big) {
  const w = big ? 560 : 400, h = big ? 420 : 300;
  const cx = w / 2, sw = big ? 96 : 72;
  const x0 = cx - sw / 2, x1 = cx + sw / 2;
  const yTop = h * 0.14, yBot = h * 0.84;
  const dark = shade(s.hex, 0.7);
  const taperNarrow = s.taper === "straight" || s.end !== "straight" ? sw : sw * 0.8;
  let endTop = "", body = "", hw = "";
  if (s.end === "curved") {
    endTop = `<path d="M ${x0 - 6} ${yTop + 10} Q ${cx} ${yTop - 14} ${x1 + 6} ${yTop + 10} L ${x1} ${yTop + 26} Q ${cx} ${yTop + 8} ${x0} ${yTop + 26} Z" fill="${dark}"/>`;
    body = `<path d="M ${x0} ${yTop + 22} Q ${cx} ${yTop + 4} ${x1} ${yTop + 22} L ${x1} ${yBot - 6} Q ${cx} ${yBot + 8} ${x0} ${yBot - 6} Z" fill="${s.hex}"/>`;
    hw = `<text x="${cx}" y="${h - 12}" text-anchor="middle" font-family="Inter Tight,sans-serif" font-size="10" letter-spacing="2.5" fill="#988D79">FITTED CURVED END</text>`;
  } else if (s.end === "integrated") {
    body = `<path d="M ${x0 - 14} ${yTop} L ${x1 + 14} ${yTop} L ${x1} ${yTop + 34} L ${x1} ${yBot - 6} Q ${cx} ${yBot + 8} ${x0} ${yBot - 6} L ${x0} ${yTop + 34} Z" fill="${s.hex}"/>`;
    hw = `<text x="${cx}" y="${h - 12}" text-anchor="middle" font-family="Inter Tight,sans-serif" font-size="10" letter-spacing="2.5" fill="#988D79">INTEGRATED FIT</text>`;
  } else {
    body = `<path d="M ${x0} ${yTop} L ${x1} ${yTop} L ${cx + taperNarrow / 2} ${yBot - 6} Q ${cx} ${yBot + 8} ${cx - taperNarrow / 2} ${yBot - 6} Z" fill="${s.hex}"/>`;
    hw = s.tex === "nato"
      ? `<rect x="${x0 - 5}" y="${yTop + 26}" width="${sw + 10}" height="7" rx="3.5" fill="#B0A895"/>
         <rect x="${x0 - 5}" y="${h * 0.52}" width="${sw + 10}" height="7" rx="3.5" fill="#B0A895"/>`
      : `<rect x="${x0 - 7}" y="${yTop - 6}" width="${sw + 14}" height="9" rx="4.5" fill="#B0A895"/>
         <rect x="${cx - taperNarrow / 2 - 6}" y="${yBot - 8}" width="${taperNarrow + 12}" height="8" rx="4" fill="#B0A895"/>`;
  }
  const keeper = ["nato"].includes(s.tex) ? "" : `<rect x="${x0 - 3}" y="${h * 0.33}" width="${sw + 6}" height="11" rx="4" fill="${dark}"/>`;
  const holes = ["leather", "suede", "croc", "perf", "rivet"].includes(s.tex) && s.end === "straight"
    ? [0.62, 0.69, 0.76].map(f => `<circle cx="${cx}" cy="${h * f}" r="3" fill="${shade(s.hex, 0.45)}"/>`).join("") : "";
  return `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${s.name} strap">
    <rect width="${w}" height="${h}" fill="#EAE2CF"/>
    <ellipse cx="${cx}" cy="${h * 0.9}" rx="${sw * 1.35}" ry="9" fill="#2A241B" opacity="0.08"/>
    ${endTop}${body}
    ${texDetail(s, x0, x1, yTop + 8, yBot - 12)}
    ${stitchLines(s, x0, x1, yTop + 6, yBot - 10)}
    ${keeper}${holes}${hw}
  </svg>`;
}

/* ---------------- watch + strap composite — renderer v2 ---------------- */
/*
  High-fidelity, data-driven watch illustration. Param vocabulary: js/data.js header.
  Modes:  watchSVG(w, s)          → card  420×470
          watchSVG(w, s, true)    → big   500×560   (legacy call sites)
          watchSVG(w, s, "hero")  → hero  640×790   (fitting-room stage)
  One drawing path for every mode (SPEC §11.6, ARCH-04). Stylised character
  sketches, not replicas; dials never carry brand logos (SPEC §11.3 guardrail).
*/

const LUME = "#E9E2CB";
let _svgUid = 0;

function watchSVG(w, s, size) {
  const mode = size === "hero" ? "hero" : size ? "big" : "card";
  const dim = { card: [420, 470, 84], big: [500, 560, 100], hero: [640, 790, 148] }[mode];
  const W = dim[0], H = dim[1], R = dim[2];
  const cx = W / 2, cy = Math.round(H * (mode === "hero" ? 0.47 : 0.5));
  const r = Object.assign({
    shape: "diver", dial: "#17181C", bezel: "#17181C", case: "#A9A296",
    dialTex: "matte", hands: "baton", indices: "painted", bezelKind: "dive",
    dateAt: 0, subdials: null, extras: []
  }, w.render || {});
  r.extras = r.extras || [];
  const uid = "w" + (++_svgUid);
  const drf = { diver: 0.66, chrono: 0.70, pilot: 0.83, dress: 0.86, square: 0.64, rect: 0.58, cushion: 0.70, integrated: 0.64 };
  const dr = R * (drf[r.shape] || 0.70);
  const onLight = lum(r.dial) > 140;
  const c = {
    w, s, r, W, H, R, cx, cy, uid, mode, dr, onLight,
    hc: r.handCol || (onLight ? "#4A4438" : "#DAD4C2"),
    mk: r.accent && r.indices === "painted" ? r.accent : (onLight ? "#3A3428" : LUME),
    idxMetal: onLight ? "#AFA692" : "#CFC8B6",
    idxEdge: onLight ? "#7E7668" : "#8F8776",
    irx: dr, iry: dr, ellipse: false,
    clipShape: `<circle cx="${cx}" cy="${cy}" r="${dr}"/>`
  };

  let head = "";
  if (r.shape === "square") head = w_squareHead(c);
  else if (r.shape === "rect") head = w_rectHead(c);
  else if (r.shape === "cushion") head = w_cushionHead(c);
  else if (r.shape === "integrated") head = w_integratedHead(c);
  else head = w_roundHead(c);

  const defs = `<defs>
    <linearGradient id="cs-${uid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#D8D1C2"/><stop offset="0.45" stop-color="${r.case}"/><stop offset="1" stop-color="${shade(r.case, 0.6)}"/>
    </linearGradient>
    <radialGradient id="dl-${uid}" cx="0.38" cy="0.32" r="0.9">
      <stop offset="0" stop-color="${shade(r.dial, onLight ? 1.04 : 1.4)}"/>
      <stop offset="0.55" stop-color="${r.dial}"/>
      <stop offset="1" stop-color="${shade(r.dial, 0.7)}"/>
    </radialGradient>
    <linearGradient id="bz-${uid}" x1="0" y1="0" x2="0.9" y2="1">
      <stop offset="0" stop-color="${shade(r.bezel, 1.45)}"/><stop offset="0.5" stop-color="${r.bezel}"/><stop offset="1" stop-color="${shade(r.bezel, 0.62)}"/>
    </linearGradient>
    <linearGradient id="gl-${uid}" x1="0" y1="0" x2="0.6" y2="1">
      <stop offset="0" stop-color="#FFFFFF" stop-opacity="0.30"/><stop offset="0.55" stop-color="#FFFFFF" stop-opacity="0.06"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>
    </linearGradient>
    <path id="tp-${uid}" d="M ${cx} ${cy - R * 0.865} a ${R * 0.865} ${R * 0.865} 0 1 1 -0.01 0" fill="none"/>
    <clipPath id="dc-${uid}">${c.clipShape}</clipPath>
  </defs>`;

  const bg = `<rect width="${W}" height="${H}" fill="#EAE2CF"/>
    <circle cx="${cx}" cy="${cy}" r="${R * 1.52}" fill="none" stroke="#DDD4C0" stroke-width="1"/>` +
    (mode === "hero" ? `<circle cx="${cx}" cy="${cy}" r="${R * 1.76}" fill="none" stroke="#DDD4C0" stroke-width="1" stroke-dasharray="2 7"/>` : "");
  const shadow = `<ellipse cx="${cx}" cy="${H - 11}" rx="${R * 0.78}" ry="7" fill="#2A241B" opacity="0.10"/>`;

  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${w.brand} ${w.model}${s ? " on the " + s.name + " strap" : ""}">
    ${defs}${bg}${shadow}${w_strapTop(c)}${w_strapBot(c)}${w_lugs(c)}${head}${w_glare(c)}
  </svg>`;
}

/* ---- straps (composite) ---- */

function w_strapTop(c) {
  const { s, r, cx, cy, R, uid, mode } = c;
  if (!s) return "";
  const sw = R * 0.76, x0 = cx - sw / 2, x1 = cx + sw / 2;
  const yEnd = cy - R - R * 0.10;
  const yStart = mode === "hero" ? 24 : 8;
  if (s.end === "integrated" || r.shape === "integrated") {
    const wTop = R * 1.42;
    return `<path d="M ${cx - wTop / 2} ${cy - R * 0.80} L ${cx + wTop / 2} ${cy - R * 0.80} L ${x1 + 5} ${yStart} L ${x0 - 5} ${yStart} Z" fill="${s.hex}"/>`
      + texDetail(s, x0, x1, yStart + 6, cy - R * 0.92) + stitchLines(s, x0, x1, yStart + 4, cy - R * 0.94);
  }
  let out = "";
  if (s.end === "curved") {
    out = `<path d="M ${x0} ${yStart} L ${x1} ${yStart} L ${x1} ${yEnd - 2} Q ${cx} ${yEnd + R * 0.14} ${x0} ${yEnd - 2} Z" fill="${s.hex}"/>`;
  } else {
    out = `<rect x="${x0}" y="${yStart}" width="${sw}" height="${yEnd - yStart}" rx="7" fill="${s.hex}"/>`;
  }
  out += texDetail(s, x0, x1, yStart + 6, yEnd - 8) + stitchLines(s, x0, x1, yStart + 4, yEnd - 6);
  if (mode === "hero") {
    if (s.tex === "nato") {
      out += `<rect x="${x0 - 5}" y="${yStart + 26}" width="${sw + 10}" height="9" rx="4.5" fill="#B0A895"/>
        <rect x="${x0 - 5}" y="${yStart + (yEnd - yStart) * 0.55}" width="${sw + 10}" height="9" rx="4.5" fill="#B0A895"/>`;
    } else {
      out = `<rect x="${cx - sw * 0.30}" y="8" width="${sw * 0.60}" height="24" rx="6" fill="${shade(s.hex, 0.78)}"/>` + out;
      out += `
      <rect x="${x0 - 9}" y="${yStart + 12}" width="${sw + 18}" height="32" rx="14" fill="none" stroke="url(#cs-${uid})" stroke-width="8.5"/>
      <rect x="${cx - 2.4}" y="${yStart - 4}" width="4.8" height="30" rx="2.4" fill="url(#cs-${uid})"/>
      <rect x="${x0 - 3}" y="${yStart + 58}" width="${sw + 6}" height="12" rx="5" fill="${shade(s.hex, 0.72)}"/>`;
    }
  }
  return out;
}

function w_strapBot(c) {
  const { s, r, cx, cy, R, H, mode } = c;
  if (!s) return "";
  const sw = R * 0.76, x0 = cx - sw / 2, x1 = cx + sw / 2;
  const yStart = cy + R + R * 0.10;
  const yEnd = mode === "hero" ? H - 26 : H - 8;
  if (s.end === "integrated" || r.shape === "integrated") {
    const wTop = R * 1.42;
    return `<path d="M ${cx - wTop / 2} ${cy + R * 0.80} L ${cx + wTop / 2} ${cy + R * 0.80} L ${x1 + 5} ${yEnd} L ${x0 - 5} ${yEnd} Z" fill="${s.hex}"/>`
      + texDetail(s, x0, x1, cy + R * 0.92, yEnd - 6) + stitchLines(s, x0, x1, cy + R * 0.94, yEnd - 4);
  }
  let out = "";
  if (s.end === "curved") {
    out = `<path d="M ${x0} ${yStart + 2} Q ${cx} ${yStart - R * 0.14} ${x1} ${yStart + 2} L ${x1} ${yEnd - 28} Q ${cx} ${yEnd + 4} ${x0} ${yEnd - 28} Z" fill="${s.hex}"/>`;
  } else if (mode === "hero") {
    const tw = sw * 0.84;
    out = `<path d="M ${x0} ${yStart} L ${x1} ${yStart} L ${cx + tw / 2} ${yEnd - 28} Q ${cx} ${yEnd + 4} ${cx - tw / 2} ${yEnd - 28} Z" fill="${s.hex}"/>`;
  } else {
    out = `<rect x="${x0}" y="${yStart}" width="${sw}" height="${yEnd - yStart}" rx="7" fill="${s.hex}"/>`;
  }
  out += texDetail(s, x0, x1, yStart + 8, yEnd - (mode === "hero" ? 42 : 8)) + stitchLines(s, x0, x1, yStart + 6, yEnd - (mode === "hero" ? 40 : 6));
  if (mode === "hero") {
    if (s.tex === "nato") {
      out += `<rect x="${x0 - 5}" y="${yStart + (yEnd - yStart) * 0.42}" width="${sw + 10}" height="9" rx="4.5" fill="#B0A895"/>`;
    } else {
      for (let i = 0; i < 4; i++)
        out += `<circle cx="${cx}" cy="${yEnd - 44 - i * R * 0.17}" r="${R * 0.026}" fill="${shade(s.hex, 0.45)}"/>`;
    }
  }
  return out;
}

function w_lugs(c) {
  if (!["diver", "chrono", "pilot", "dress"].includes(c.r.shape)) return "";
  const { cx, cy, R, uid } = c;
  const lw = R * 0.155, lh = R * 0.30;
  let out = "";
  for (const x of [cx - R * 0.64, cx + R * 0.64 - lw]) {
    out += `<rect x="${x}" y="${cy - R - lh * 0.60}" width="${lw}" height="${lh}" rx="${lw * 0.35}" fill="url(#cs-${uid})"/>
      <rect x="${x}" y="${cy + R - lh * 0.40}" width="${lw}" height="${lh}" rx="${lw * 0.35}" fill="url(#cs-${uid})"/>`;
  }
  return out;
}

/* ---- dial furniture ---- */

function w_dialTex(c) {
  const { r, cx, cy, dr } = c;
  const dark = shade(r.dial, 0.78), light = shade(r.dial, c.onLight ? 0.90 : 1.55);
  let t = "";
  if (r.dialTex === "waves") {
    for (let i = -6; i <= 6; i++) {
      const y = cy + i * dr / 6.2;
      t += `<path d="M ${cx - dr} ${y} Q ${cx - dr / 2} ${y - dr / 13} ${cx} ${y} T ${cx + dr} ${y}" stroke="${light}" stroke-width="${dr / 40}" fill="none" opacity="0.45"/>`;
    }
  } else if (r.dialTex === "teak") {
    for (let i = -7; i <= 7; i++) {
      const y = cy + i * dr / 7.4;
      t += `<line x1="${cx - dr}" y1="${y}" x2="${cx + dr}" y2="${y}" stroke="${dark}" stroke-width="${dr / 30}" opacity="0.5"/>`;
    }
  } else if (r.dialTex === "sunburst") {
    for (let i = 0; i < 72; i++) {
      const a = i * Math.PI / 36;
      t += `<line x1="${cx}" y1="${cy}" x2="${cx + dr * Math.sin(a)}" y2="${cy - dr * Math.cos(a)}" stroke="${i % 2 ? light : dark}" stroke-width="1" opacity="${i % 2 ? 0.14 : 0.10}"/>`;
    }
  } else if (r.dialTex === "barleycorn") {
    const st = dr / 8.5;
    for (let row = -8; row <= 8; row++) for (let col = -8; col <= 8; col++) {
      t += `<circle cx="${cx + col * st + (row % 2 ? st / 2 : 0)}" cy="${cy + row * st}" r="${st * 0.17}" fill="${dark}" opacity="0.45"/>`;
    }
  } else if (r.dialTex === "guilloche") {
    for (let i = -10; i <= 10; i++) {
      const o = i * dr / 9;
      t += `<line x1="${cx - dr + o}" y1="${cy - dr}" x2="${cx + dr + o}" y2="${cy + dr}" stroke="${dark}" stroke-width="0.7" opacity="0.30"/>
            <line x1="${cx + dr + o}" y1="${cy - dr}" x2="${cx - dr + o}" y2="${cy + dr}" stroke="${dark}" stroke-width="0.7" opacity="0.30"/>`;
    }
  } else if (r.dialTex === "snow") {
    for (let i = 0; i < 130; i++) {
      const px = cx - dr + ((i * 53.7) % (2 * dr)), py = cy - dr + ((i * 91.3) % (2 * dr));
      t += `<circle cx="${px}" cy="${py}" r="${(i % 3) * 0.4 + 0.5}" fill="#FFFFFF" opacity="0.45"/>`;
    }
  } else if (r.dialTex === "waffle") {
    const g = dr / 7;
    for (let yy = -6; yy <= 6; yy++) for (let xx = -6; xx <= 6; xx++) {
      if (xx * xx + yy * yy <= 42) t += `<rect x="${cx + xx * g - g * 0.32}" y="${cy + yy * g - g * 0.32}" width="${g * 0.64}" height="${g * 0.64}" fill="${shade(r.dial, 0.84)}"/>`;
    }
  } else if (r.dialTex === "step") {
    t += `<circle cx="${cx}" cy="${cy}" r="${dr * 0.90}" fill="none" stroke="${shade(r.dial, 0.62)}" stroke-width="${dr * 0.055}" opacity="0.9"/>`;
  } else if (r.dialTex === "sandwich") {
    t += `<circle cx="${cx}" cy="${cy}" r="${dr}" fill="${shade(r.dial, 0.88)}" opacity="0.5"/>`;
  }
  return t;
}

function w_track(c) {
  if (["square", "rect"].includes(c.r.shape)) return "";
  const { cx, cy, dr } = c;
  let t = "";
  for (let i = 0; i < 60; i++) {
    const a = i * Math.PI / 30, r1 = i % 5 ? 0.965 : 0.93;
    t += `<line x1="${cx + dr * r1 * Math.sin(a)}" y1="${cy - dr * r1 * Math.cos(a)}" x2="${cx + dr * 0.995 * Math.sin(a)}" y2="${cy - dr * 0.995 * Math.cos(a)}" stroke="${c.mk}" stroke-width="${i % 5 ? 0.6 : 1.1}" opacity="${i % 5 ? 0.30 : 0.5}"/>`;
  }
  return t;
}

function w_indices(c) {
  const { r, cx, cy, dr, irx, iry } = c;
  let out = "";
  const skip = [];
  if (r.dateAt === 3) skip.push(3);
  if (r.dateAt === 6) skip.push(6);
  if (r.subdials === "tricompax") skip.push(3, 6, 9);
  if (r.subdials === "bicompax") skip.push(3, 9);
  if (r.subdials === "smallsec6") skip.push(6);
  if (r.subdials === "smallsec9") skip.push(9);
  const pos = (h, f) => [cx + Math.sin(h * Math.PI / 6) * irx * f, cy - Math.cos(h * Math.PI / 6) * iry * f];
  if (r.indices === "painted") {
    for (let h = 1; h <= 12; h++) {
      if (skip.includes(h)) continue;
      if (r.shape === "chrono") { // painted stick indices, Speedmaster-style
        out += `<g transform="rotate(${h * 30} ${cx} ${cy})"><rect x="${cx - dr * 0.018}" y="${cy - iry * 0.90}" width="${dr * 0.036}" height="${dr * 0.16}" fill="${c.mk}"/></g>`;
        continue;
      }
      if (h === 12) out += `<path d="M ${cx - dr * 0.10} ${cy - iry * 0.88} L ${cx + dr * 0.10} ${cy - iry * 0.88} L ${cx} ${cy - iry * 0.62} Z" fill="${c.mk}"/>`;
      else if (h === 3 || h === 6 || h === 9) out += `<g transform="rotate(${h * 30} ${cx} ${cy})"><rect x="${cx - dr * 0.048}" y="${cy - iry * 0.88}" width="${dr * 0.096}" height="${dr * 0.26}" rx="${dr * 0.02}" fill="${c.mk}"/></g>`;
      else { const p = pos(h, 0.76); out += `<circle cx="${p[0]}" cy="${p[1]}" r="${dr * 0.075}" fill="${c.mk}"/>`; }
    }
  } else if (r.indices === "applied") {
    if (c.ellipse) {
      for (let h = 1; h <= 12; h++) {
        if (skip.includes(h)) continue;
        const p = pos(h, 0.84);
        out += `<rect x="${p[0] - dr * 0.035}" y="${p[1] - dr * 0.09}" width="${dr * 0.07}" height="${dr * 0.18}" rx="1" fill="${c.idxMetal}" stroke="${c.idxEdge}" stroke-width="0.7"/>`;
      }
    } else {
      for (let h = 1; h <= 12; h++) {
        if (skip.includes(h)) continue;
        const bw = dr * 0.062;
        out += `<g transform="rotate(${h * 30} ${cx} ${cy})">` + (h === 12
          ? `<rect x="${cx - bw * 1.5}" y="${cy - dr * 0.90}" width="${bw}" height="${dr * 0.23}" fill="${c.idxMetal}" stroke="${c.idxEdge}" stroke-width="0.7"/>
             <rect x="${cx + bw * 0.5}" y="${cy - dr * 0.90}" width="${bw}" height="${dr * 0.23}" fill="${c.idxMetal}" stroke="${c.idxEdge}" stroke-width="0.7"/>`
          : `<rect x="${cx - bw / 2}" y="${cy - dr * 0.90}" width="${bw}" height="${dr * 0.23}" fill="${c.idxMetal}" stroke="${c.idxEdge}" stroke-width="0.7"/>
             <circle cx="${cx}" cy="${cy - dr * 0.955}" r="${dr * 0.026}" fill="${LUME}" opacity="0.9"/>`) + `</g>`;
      }
    }
  } else if (r.indices === "arabic") {
    const sandwich = r.dialTex === "sandwich";
    const hours = sandwich ? [12, 3, 6, 9] : [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    for (const h of hours) {
      if (skip.includes(h)) continue;
      if (h === 12 && r.shape === "pilot") {
        out += `<path d="M ${cx - dr * 0.075} ${cy - dr * 0.84} L ${cx + dr * 0.075} ${cy - dr * 0.84} L ${cx} ${cy - dr * 0.64} Z" fill="${c.mk}"/>
          <circle cx="${cx - dr * 0.115}" cy="${cy - dr * 0.80}" r="${dr * 0.026}" fill="${c.mk}"/><circle cx="${cx + dr * 0.115}" cy="${cy - dr * 0.80}" r="${dr * 0.026}" fill="${c.mk}"/>`;
        continue;
      }
      const p = pos(h, 0.73);
      out += `<text x="${p[0]}" y="${p[1]}" text-anchor="middle" dominant-baseline="central" font-family="Inter Tight, sans-serif" font-weight="600" font-size="${dr * (sandwich ? 0.28 : 0.235)}" fill="${c.mk}"${sandwich ? ` stroke="${shade(r.dial, 0.5)}" stroke-width="0.6"` : ""}>${h}</text>`;
    }
    if (sandwich) {
      for (const h of [1, 2, 4, 5, 7, 8, 10, 11]) {
        if (skip.includes(h)) continue;
        const p = pos(h, 0.76);
        out += `<circle cx="${p[0]}" cy="${p[1]}" r="${dr * 0.05}" fill="${c.mk}"/>`;
      }
    }
  } else if (r.indices === "roman") {
    const rn = { 12: "XII", 1: "I", 2: "II", 3: "III", 4: "IIII", 5: "V", 6: "VI", 7: "VII", 8: "VIII", 9: "IX", 10: "X", 11: "XI" };
    for (let h = 1; h <= 12; h++) {
      if (skip.includes(h)) continue;
      const p = pos(h, 0.74);
      out += `<text x="${p[0]}" y="${p[1]}" text-anchor="middle" dominant-baseline="central" font-family="Fraunces, Georgia, serif" font-weight="600" font-size="${dr * 0.185}" fill="${c.mk}" transform="rotate(${(h % 12) * 30} ${p[0]} ${p[1]})">${rn[h]}</text>`;
    }
  }
  return out;
}

function w_subdials(c) {
  const { r, cx, cy, dr } = c;
  if (!r.subdials) return "";
  const P = {
    tricompax: [[-0.46, 0, 140], [0.46, 0, 250], [0, 0.46, 40]],
    bicompax: [[-0.44, 0, 140], [0.44, 0, 300]],
    smallsec6: [[0, 0.48, 220]],
    smallsec9: [[-0.48, 0, 130]]
  }[r.subdials] || [];
  const small = r.subdials.indexOf("smallsec") === 0;
  const sr = dr * (small ? 0.20 : 0.22);
  const sc = r.subColor || shade(r.dial, c.onLight ? 0.80 : 1.7);
  const tick = lum(sc) > 140 ? "#3A3428" : "#D9D2BE";
  let out = "";
  for (const sub of P) {
    const sx = cx + sub[0] * dr, sy = cy + sub[1] * dr, ang = sub[2];
    out += `<circle cx="${sx}" cy="${sy}" r="${sr}" fill="${sc}"/>
      <circle cx="${sx}" cy="${sy}" r="${sr}" fill="none" stroke="${shade(sc, 0.7)}" stroke-width="1.1"/>
      <circle cx="${sx}" cy="${sy}" r="${sr * 0.62}" fill="none" stroke="${tick}" stroke-width="0.6" opacity="0.45"/>`;
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      out += `<line x1="${sx + sr * 0.76 * Math.sin(a)}" y1="${sy - sr * 0.76 * Math.cos(a)}" x2="${sx + sr * 0.92 * Math.sin(a)}" y2="${sy - sr * 0.92 * Math.cos(a)}" stroke="${tick}" stroke-width="0.9" opacity="0.85"/>`;
    }
    out += `<g transform="rotate(${ang} ${sx} ${sy})"><line x1="${sx}" y1="${sy + sr * 0.22}" x2="${sx}" y2="${sy - sr * 0.80}" stroke="${tick}" stroke-width="1.6" stroke-linecap="round"/></g>
      <circle cx="${sx}" cy="${sy}" r="1.6" fill="${tick}"/>`;
  }
  return out;
}

function w_date(c) {
  const { r, cx, cy, dr } = c;
  if (!r.dateAt) return "";
  const at3 = r.dateAt === 3;
  const dw = dr * 0.30, dh = dr * 0.21;
  const x = at3 ? cx + dr * 0.60 : cx - dw / 2;
  const y = at3 ? cy - dh / 2 : cy + dr * 0.52;
  let out = `<rect x="${x}" y="${y}" width="${dw}" height="${dh}" rx="${dh * 0.16}" fill="#F4EFE2" stroke="${shade(r.dial, 0.55)}" stroke-width="1"/>
    <text x="${x + dw / 2}" y="${y + dh / 2}" text-anchor="middle" dominant-baseline="central" font-family="Inter Tight, sans-serif" font-weight="600" font-size="${dh * 0.74}" fill="#2A241B">10</text>`;
  if (r.extras.includes("cyclops"))
    out += `<ellipse cx="${x + dw / 2}" cy="${y + dh / 2}" rx="${dw * 0.82}" ry="${dh * 0.95}" fill="#FFFFFF" opacity="0.10" stroke="#FFFFFF" stroke-opacity="0.4" stroke-width="1.2"/>`;
  return out;
}

function w_powerReserve(c) {
  if (!c.r.extras.includes("powerReserve")) return "";
  const { cx, cy, dr } = c;
  const px = cx - dr * 0.36, py = cy + dr * 0.36, pr = dr * 0.17;
  let out = `<path d="M ${px - pr * 0.87} ${py + pr * 0.5} A ${pr} ${pr} 0 1 1 ${px + pr * 0.87} ${py + pr * 0.5}" fill="none" stroke="${c.mk}" stroke-width="1" opacity="0.6"/>`;
  for (let i = 0; i < 5; i++) {
    const a = (-150 + i * 30) * Math.PI / 180;
    out += `<line x1="${px + pr * 0.9 * Math.sin(a)}" y1="${py - pr * 0.9 * Math.cos(a)}" x2="${px + pr * 1.06 * Math.sin(a)}" y2="${py - pr * 1.06 * Math.cos(a)}" stroke="${c.mk}" stroke-width="0.9" opacity="0.65"/>`;
  }
  out += `<g transform="rotate(-38 ${px} ${py})"><line x1="${px}" y1="${py}" x2="${px}" y2="${py - pr * 0.85}" stroke="${c.hc}" stroke-width="1.4" stroke-linecap="round"/></g>
    <circle cx="${px}" cy="${py}" r="1.4" fill="${c.hc}"/>`;
  return out;
}

function w_hands(c) {
  const { r, cx, cy, dr } = c;
  const HA = 304.5, MA = 54, SA = 212;
  const hL = dr * 0.56, mL = dr * 0.85;
  const hcol = c.hc, lumeIn = c.onLight ? "#CBC2A4" : LUME;
  const rot = (a, b) => `<g transform="rotate(${a} ${cx} ${cy})">${b}</g>`;
  const stem = (w2, l, col) => `<rect x="${cx - w2 / 2}" y="${cy - l}" width="${w2}" height="${l + dr * 0.13}" rx="${w2 / 2}" fill="${col}"/>`;
  const wob = dr * 0.055;
  let hour = "", min = "";
  if (r.hands === "sword") {
    hour = `<path d="M ${cx - wob} ${cy + dr * 0.12} L ${cx - wob * 0.55} ${cy - hL * 0.9} L ${cx} ${cy - hL} L ${cx + wob * 0.55} ${cy - hL * 0.9} L ${cx + wob} ${cy + dr * 0.12} Z" fill="${hcol}"/>
      <path d="M ${cx - wob * 0.42} ${cy - hL * 0.22} L ${cx - wob * 0.28} ${cy - hL * 0.84} L ${cx + wob * 0.28} ${cy - hL * 0.84} L ${cx + wob * 0.42} ${cy - hL * 0.22} Z" fill="${lumeIn}"/>`;
    min = `<path d="M ${cx - wob * 0.7} ${cy + dr * 0.12} L ${cx - wob * 0.4} ${cy - mL * 0.92} L ${cx} ${cy - mL} L ${cx + wob * 0.4} ${cy - mL * 0.92} L ${cx + wob * 0.7} ${cy + dr * 0.12} Z" fill="${hcol}"/>
      <path d="M ${cx - wob * 0.3} ${cy - mL * 0.2} L ${cx - wob * 0.2} ${cy - mL * 0.86} L ${cx + wob * 0.2} ${cy - mL * 0.86} L ${cx + wob * 0.3} ${cy - mL * 0.2} Z" fill="${lumeIn}"/>`;
  } else if (r.hands === "mercedes") {
    const mr = dr * 0.125, my = cy - hL * 0.60;
    hour = stem(dr * 0.055, hL * 0.42, hcol) +
      `<circle cx="${cx}" cy="${my}" r="${mr}" fill="${lumeIn}" stroke="${hcol}" stroke-width="${dr * 0.022}"/>
       <line x1="${cx}" y1="${my}" x2="${cx}" y2="${my - mr}" stroke="${hcol}" stroke-width="1.4"/>
       <line x1="${cx}" y1="${my}" x2="${cx - mr * 0.87}" y2="${my + mr * 0.5}" stroke="${hcol}" stroke-width="1.4"/>
       <line x1="${cx}" y1="${my}" x2="${cx + mr * 0.87}" y2="${my + mr * 0.5}" stroke="${hcol}" stroke-width="1.4"/>
       <path d="M ${cx - dr * 0.03} ${my - mr * 0.9} L ${cx} ${cy - hL} L ${cx + dr * 0.03} ${my - mr * 0.9} Z" fill="${hcol}"/>`;
    min = stem(dr * 0.06, mL, hcol) + stem(dr * 0.028, mL * 0.96, lumeIn);
  } else if (r.hands === "snowflake") {
    const dy = cy - hL * 0.58, dd = dr * 0.105;
    hour = stem(dr * 0.06, hL * 0.40, hcol) +
      `<path d="M ${cx} ${dy - dd} L ${cx + dd} ${dy} L ${cx} ${dy + dd} L ${cx - dd} ${dy} Z" fill="${lumeIn}" stroke="${hcol}" stroke-width="${dr * 0.02}"/>
       <path d="M ${cx - dr * 0.026} ${dy - dd * 0.8} L ${cx} ${cy - hL} L ${cx + dr * 0.026} ${dy - dd * 0.8} Z" fill="${hcol}"/>`;
    min = stem(dr * 0.055, mL, hcol) + stem(dr * 0.026, mL * 0.96, lumeIn);
  } else if (r.hands === "dauphine") {
    hour = `<path d="M ${cx} ${cy - hL} L ${cx + wob * 1.15} ${cy + dr * 0.07} L ${cx} ${cy + dr * 0.03} Z" fill="${shade(hcol, 0.72)}"/>
      <path d="M ${cx} ${cy - hL} L ${cx - wob * 1.15} ${cy + dr * 0.07} L ${cx} ${cy + dr * 0.03} Z" fill="${hcol}"/>`;
    min = `<path d="M ${cx} ${cy - mL} L ${cx + wob * 0.8} ${cy + dr * 0.07} L ${cx} ${cy + dr * 0.03} Z" fill="${shade(hcol, 0.72)}"/>
      <path d="M ${cx} ${cy - mL} L ${cx - wob * 0.8} ${cy + dr * 0.07} L ${cx} ${cy + dr * 0.03} Z" fill="${hcol}"/>`;
  } else if (r.hands === "leaf") {
    hour = `<path d="M ${cx} ${cy + dr * 0.10} Q ${cx - wob * 1.5} ${cy - hL * 0.45} ${cx} ${cy - hL} Q ${cx + wob * 1.5} ${cy - hL * 0.45} ${cx} ${cy + dr * 0.10} Z" fill="${hcol}"/>`;
    min = `<path d="M ${cx} ${cy + dr * 0.10} Q ${cx - wob * 1.05} ${cy - mL * 0.45} ${cx} ${cy - mL} Q ${cx + wob * 1.05} ${cy - mL * 0.45} ${cx} ${cy + dr * 0.10} Z" fill="${hcol}"/>`;
  } else if (r.hands === "arrow") {
    hour = stem(dr * 0.05, hL * 0.68, hcol) +
      `<path d="M ${cx - dr * 0.105} ${cy - hL * 0.66} L ${cx} ${cy - hL} L ${cx + dr * 0.105} ${cy - hL * 0.66} Z" fill="${lumeIn}" stroke="${hcol}" stroke-width="${dr * 0.018}"/>`;
    min = `<path d="M ${cx - wob * 0.7} ${cy + dr * 0.12} L ${cx - wob * 0.45} ${cy - mL * 0.9} L ${cx} ${cy - mL} L ${cx + wob * 0.45} ${cy - mL * 0.9} L ${cx + wob * 0.7} ${cy + dr * 0.12} Z" fill="${hcol}"/>
      <path d="M ${cx - wob * 0.3} ${cy - mL * 0.2} L ${cx - wob * 0.22} ${cy - mL * 0.85} L ${cx + wob * 0.22} ${cy - mL * 0.85} L ${cx + wob * 0.3} ${cy - mL * 0.2} Z" fill="${lumeIn}"/>`;
  } else {
    hour = stem(dr * 0.075, hL, hcol) + stem(dr * 0.034, hL * 0.94, lumeIn);
    min = stem(dr * 0.06, mL, hcol) + stem(dr * 0.026, mL * 0.95, lumeIn);
  }
  let sec = "";
  const smallSec = r.subdials && r.subdials.indexOf("smallsec") === 0;
  if (!smallSec) {
    const secCol = r.sec || (c.onLight ? "#4A4438" : "#D8D2C2");
    if (r.hands === "mercedes") {
      sec = rot(SA, `<line x1="${cx}" y1="${cy + dr * 0.16}" x2="${cx}" y2="${cy - mL * 0.70}" stroke="${secCol}" stroke-width="1.5"/>
        <circle cx="${cx}" cy="${cy - mL * 0.76}" r="${dr * 0.05}" fill="${lumeIn}" stroke="${secCol}" stroke-width="1.2"/>`);
    } else if (r.hands === "snowflake") {
      const sy2 = cy - mL * 0.72, sd = dr * 0.05;
      sec = rot(SA, `<line x1="${cx}" y1="${cy + dr * 0.16}" x2="${cx}" y2="${cy - mL * 0.86}" stroke="${secCol}" stroke-width="1.4"/>
        <path d="M ${cx} ${sy2 - sd} L ${cx + sd} ${sy2} L ${cx} ${sy2 + sd} L ${cx - sd} ${sy2} Z" fill="${lumeIn}" stroke="${secCol}" stroke-width="1"/>`);
    } else {
      sec = rot(SA, `<line x1="${cx}" y1="${cy + dr * 0.18}" x2="${cx}" y2="${cy - dr * 0.90}" stroke="${secCol}" stroke-width="1.4" stroke-linecap="round"/>
        <circle cx="${cx}" cy="${cy - dr * 0.68}" r="${dr * 0.028}" fill="${secCol}"/>`);
    }
  }
  let gmt = "";
  if (r.extras.includes("gmt")) {
    gmt = rot(235, `<line x1="${cx}" y1="${cy + dr * 0.1}" x2="${cx}" y2="${cy - dr * 0.68}" stroke="#C4562A" stroke-width="${dr * 0.03}"/>
      <path d="M ${cx - dr * 0.07} ${cy - dr * 0.66} L ${cx} ${cy - dr * 0.86} L ${cx + dr * 0.07} ${cy - dr * 0.66} Z" fill="#C4562A"/>`);
  }
  return gmt + rot(HA, hour) + rot(MA, min) + sec +
    `<circle cx="${cx}" cy="${cy}" r="${dr * 0.055}" fill="${hcol}"/><circle cx="${cx}" cy="${cy}" r="${dr * 0.024}" fill="#C4562A"/>`;
}

function w_glare(c) {
  const { cx, cy, R, uid } = c;
  return `<g clip-path="url(#dc-${uid})"><ellipse cx="${cx - R * 0.28}" cy="${cy - R * 0.40}" rx="${R * 0.72}" ry="${R * 0.42}" fill="url(#gl-${uid})" transform="rotate(-24 ${cx - R * 0.28} ${cy - R * 0.40})"/></g>`;
}

function w_crown(c, opts) {
  const { cx, cy, R, uid } = c;
  const o = opts || {};
  const cw = R * (o.big ? 0.13 : 0.105), ch = R * (o.big ? 0.19 : 0.15);
  const x = cx + R * (o.at || 0.965);
  let out = `<rect x="${x}" y="${cy - ch / 2}" width="${cw}" height="${ch}" rx="${cw * 0.3}" fill="url(#cs-${uid})"/>
    <line x1="${x + cw * 0.35}" y1="${cy - ch * 0.32}" x2="${x + cw * 0.35}" y2="${cy + ch * 0.32}" stroke="${shade(c.r.case, 0.6)}" stroke-width="1"/>
    <line x1="${x + cw * 0.68}" y1="${cy - ch * 0.32}" x2="${x + cw * 0.68}" y2="${cy + ch * 0.32}" stroke="${shade(c.r.case, 0.6)}" stroke-width="1"/>`;
  if (o.pushers) {
    for (const sgn of [-1, 1]) {
      out += `<g transform="rotate(${sgn * 38} ${cx} ${cy})"><rect x="${cx + R * 0.94}" y="${cy - R * 0.055}" width="${R * 0.11}" height="${R * 0.11}" rx="${R * 0.03}" fill="url(#cs-${uid})"/></g>`;
    }
  }
  return out;
}

/* ---- bezels & case heads ---- */

function w_bezel(c) {
  const { r, cx, cy, R, uid } = c;
  const tc = "#E8E0CA";
  let out = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#cs-${uid})"/>
    <circle cx="${cx}" cy="${cy}" r="${R - 0.7}" fill="none" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="1.2"/>`;
  if (r.bezelKind === "dive") {
    out += `<circle cx="${cx}" cy="${cy}" r="${R * 0.955}" fill="url(#bz-${uid})"/>`;
    for (let m = 5; m < 60; m += 5) {
      const a = m * Math.PI / 30;
      if (m % 10 === 0) {
        out += `<text x="${cx + R * 0.845 * Math.sin(a)}" y="${cy - R * 0.845 * Math.cos(a)}" text-anchor="middle" dominant-baseline="central" font-family="Inter Tight, sans-serif" font-weight="600" font-size="${R * 0.115}" fill="${tc}">${m}</text>`;
      } else {
        out += `<line x1="${cx + R * 0.795 * Math.sin(a)}" y1="${cy - R * 0.795 * Math.cos(a)}" x2="${cx + R * 0.90 * Math.sin(a)}" y2="${cy - R * 0.90 * Math.cos(a)}" stroke="${tc}" stroke-width="${R * 0.022}"/>`;
      }
    }
    out += `<path d="M ${cx - R * 0.052} ${cy - R * 0.925} L ${cx + R * 0.052} ${cy - R * 0.925} L ${cx} ${cy - R * 0.775} Z" fill="${tc}"/>
      <circle cx="${cx}" cy="${cy - R * 0.872}" r="${R * 0.030}" fill="${LUME}"/>`;
  } else if (r.bezelKind === "tachy") {
    out += `<circle cx="${cx}" cy="${cy}" r="${R * 0.955}" fill="url(#bz-${uid})"/>`;
    for (let i = 0; i < 72; i++) {
      const a = i * Math.PI / 36;
      out += `<line x1="${cx + R * 0.905 * Math.sin(a)}" y1="${cy - R * 0.905 * Math.cos(a)}" x2="${cx + R * 0.935 * Math.sin(a)}" y2="${cy - R * 0.935 * Math.cos(a)}" stroke="${tc}" stroke-width="0.8" opacity="0.75"/>`;
    }
    out += `<text font-family="Inter Tight, sans-serif" font-weight="600" font-size="${R * 0.082}" fill="${tc}" letter-spacing="${R * 0.024}"><textPath href="#tp-${uid}" startOffset="1%">TACHYMÈTRE · 500 · 450 · 400 · 350 · 300 · 275 · 250 · 225 · 200 · 190 · 180 · 170 · 160</textPath></text>`;
  } else if (r.bezelKind === "sliderule") {
    out += `<circle cx="${cx}" cy="${cy}" r="${R * 0.955}" fill="url(#bz-${uid})"/>`;
    for (let i = 0; i < 120; i++) {
      const a = i * Math.PI / 60;
      const inner = i % 10 === 0 ? 0.795 : 0.865;
      out += `<line x1="${cx + R * inner * Math.sin(a)}" y1="${cy - R * inner * Math.cos(a)}" x2="${cx + R * 0.935 * Math.sin(a)}" y2="${cy - R * 0.935 * Math.cos(a)}" stroke="${tc}" stroke-width="${i % 10 === 0 ? 1.5 : 0.7}" opacity="${i % 10 === 0 ? 0.95 : 0.55}"/>`;
    }
    out += `<text font-family="Inter Tight, sans-serif" font-weight="600" font-size="${R * 0.066}" fill="${tc}" letter-spacing="${R * 0.018}"><textPath href="#tp-${uid}" startOffset="1%">10 · 11 · 12 · 13 · 14 · 15 · 16 · 17 · 18 · 20 · 25 · 30 · 35 · 40 · 50 · 60 · 70 · 80 · 90</textPath></text>`;
  } else {
    out += `<circle cx="${cx}" cy="${cy}" r="${R * 0.925}" fill="none" stroke="url(#bz-${uid})" stroke-width="${R * (r.bezelKind === "fixed" ? 0.11 : 0.075)}"/>`;
  }
  return out;
}

function w_roundHead(c) {
  const { r, cx, cy, R, dr, uid } = c;
  let out = w_bezel(c);
  if (r.shape === "chrono" && r.bezelKind === "fixed") {
    out += `<circle cx="${cx}" cy="${cy}" r="${R * 0.845}" fill="${shade(r.dial, c.onLight ? 0.96 : 1.25)}"/>`;
    const fc = c.onLight ? "#5A5344" : "#D9D2BE";
    for (let i = 0; i < 60; i++) {
      const a = i * Math.PI / 30, o2 = i % 5 ? 0.815 : 0.835;
      out += `<line x1="${cx + R * 0.755 * Math.sin(a)}" y1="${cy - R * 0.755 * Math.cos(a)}" x2="${cx + R * o2 * Math.sin(a)}" y2="${cy - R * o2 * Math.cos(a)}" stroke="${fc}" stroke-width="${i % 5 ? 0.6 : 1.1}" opacity="0.8"/>`;
    }
  }
  out += `<circle cx="${cx}" cy="${cy}" r="${dr * 1.03}" fill="${shade(r.dial, 0.55)}"/>
    <circle cx="${cx}" cy="${cy}" r="${dr}" fill="url(#dl-${uid})"/>
    <g clip-path="url(#dc-${uid})">${w_dialTex(c)}</g>
    ${w_track(c)}${w_indices(c)}${w_subdials(c)}${w_powerReserve(c)}${w_date(c)}${w_hands(c)}`;
  out += w_crown(c, { big: r.shape === "pilot", pushers: r.shape === "chrono" });
  if (r.extras.includes("heValve"))
    out += `<g transform="rotate(-60 ${cx} ${cy})"><rect x="${cx - R * 0.045}" y="${cy - R * 1.055}" width="${R * 0.09}" height="${R * 0.115}" rx="${R * 0.022}" fill="url(#cs-${uid})"/></g>`;
  return out;
}

function w_squareHead(c) {
  const { r, cx, cy, R, uid } = c;
  const sq = R * 0.94;
  const santos = r.indices === "roman";
  c.clipShape = `<rect x="${cx - sq * 0.78}" y="${cy - sq * 0.78}" width="${sq * 1.56}" height="${sq * 1.56}" rx="${sq * 0.10}"/>`;
  let out = `<rect x="${cx - sq}" y="${cy - sq}" width="${sq * 2}" height="${sq * 2}" rx="${sq * 0.28}" fill="url(#cs-${uid})"/>
    <rect x="${cx - sq + 1}" y="${cy - sq + 1}" width="${sq * 2 - 2}" height="${sq * 2 - 2}" rx="${sq * 0.28}" fill="none" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="1.2"/>`;
  if (santos) {
    const sp = sq * 0.82;
    out += [[-0.55, -0.97], [0.55, -0.97], [-0.55, 0.97], [0.55, 0.97], [-0.97, -0.55], [0.97, -0.55], [-0.97, 0.55], [0.97, 0.55]]
      .map(function (f) {
        return `<circle cx="${cx + f[0] * sp}" cy="${cy + f[1] * sp}" r="${sq * 0.045}" fill="${shade(r.case, 0.62)}"/>
          <line x1="${cx + f[0] * sp - sq * 0.028}" y1="${cy + f[1] * sp}" x2="${cx + f[0] * sp + sq * 0.028}" y2="${cy + f[1] * sp}" stroke="#F2EEE2" stroke-width="1"/>`;
      }).join("");
  }
  out += `<rect x="${cx - sq * 0.78}" y="${cy - sq * 0.78}" width="${sq * 1.56}" height="${sq * 1.56}" rx="${sq * 0.10}" fill="url(#dl-${uid})"/>
    <g clip-path="url(#dc-${uid})">${w_dialTex(c)}</g>
    ${w_indices(c)}${w_subdials(c)}${w_date(c)}${w_hands(c)}`;
  out += w_crown(c, { at: sq / R * 0.99 });
  return out;
}

function w_rectHead(c) {
  const { r, cx, cy, R, uid } = c;
  const rw = R * 0.76, rh = R * 1.16;
  c.irx = rw * 0.78; c.iry = rh * 0.72; c.ellipse = true;
  c.clipShape = `<rect x="${cx - rw * 0.74}" y="${cy - rh * 0.66}" width="${rw * 1.48}" height="${rh * 1.32}" rx="${rw * 0.10}"/>`;
  const ribs = [-1, 1].map(function (sgn) {
    return `<line x1="${cx - rw}" y1="${cy + sgn * (rh - R * 0.055)}" x2="${cx + rw}" y2="${cy + sgn * (rh - R * 0.055)}" stroke="${shade(r.case, 0.62)}" stroke-width="${R * 0.028}"/>
      <line x1="${cx - rw}" y1="${cy + sgn * (rh - R * 0.115)}" x2="${cx + rw}" y2="${cy + sgn * (rh - R * 0.115)}" stroke="${shade(r.case, 0.62)}" stroke-width="${R * 0.02}"/>`;
  }).join("");
  return `<rect x="${cx - rw}" y="${cy - rh}" width="${rw * 2}" height="${rh * 2}" rx="${R * 0.09}" fill="url(#cs-${uid})"/>
    <rect x="${cx - rw + 1}" y="${cy - rh + 1}" width="${rw * 2 - 2}" height="${rh * 2 - 2}" rx="${R * 0.09}" fill="none" stroke="#FFFFFF" stroke-opacity="0.3" stroke-width="1"/>${ribs}
    <rect x="${cx - rw * 0.74}" y="${cy - rh * 0.66}" width="${rw * 1.48}" height="${rh * 1.32}" rx="${rw * 0.10}" fill="url(#dl-${uid})"/>
    <g clip-path="url(#dc-${uid})">${w_dialTex(c)}</g>
    ${w_indices(c)}${w_subdials(c)}${w_hands(c)}` +
    w_crown(c, { at: rw / R + 0.005 });
}

function w_cushionHead(c) {
  const { r, cx, cy, R, dr, uid } = c;
  const cs = R * 1.0;
  let out = `<rect x="${cx - cs}" y="${cy - cs}" width="${cs * 2}" height="${cs * 2}" rx="${cs * 0.42}" fill="url(#cs-${uid})"/>
    <rect x="${cx - cs + 1}" y="${cy - cs + 1}" width="${cs * 2 - 2}" height="${cs * 2 - 2}" rx="${cs * 0.42}" fill="none" stroke="#FFFFFF" stroke-opacity="0.32" stroke-width="1.2"/>
    <circle cx="${cx}" cy="${cy}" r="${dr * 1.10}" fill="none" stroke="url(#bz-${uid})" stroke-width="${R * 0.06}"/>
    <circle cx="${cx}" cy="${cy}" r="${dr * 1.03}" fill="${shade(r.dial, 0.55)}"/>
    <circle cx="${cx}" cy="${cy}" r="${dr}" fill="url(#dl-${uid})"/>
    <g clip-path="url(#dc-${uid})">${w_dialTex(c)}</g>
    ${w_track(c)}${w_indices(c)}${w_subdials(c)}${w_date(c)}${w_hands(c)}`;
  out += w_crown(c, { at: cs / R * 0.97 });
  if (r.extras.includes("crownGuard")) {
    const gx = cx + cs * 0.985;
    out += `<path d="M ${gx} ${cy - R * 0.30} Q ${cx + cs + R * 0.30} ${cy} ${gx} ${cy + R * 0.30} L ${gx} ${cy + R * 0.19} Q ${cx + cs + R * 0.165} ${cy} ${gx} ${cy - R * 0.19} Z" fill="url(#cs-${uid})"/>
      <line x1="${cx + cs + R * 0.13}" y1="${cy - R * 0.05}" x2="${cx + cs + R * 0.13}" y2="${cy + R * 0.10}" stroke="${shade(r.case, 0.6)}" stroke-width="${R * 0.028}"/>`;
  }
  return out;
}

function w_integratedHead(c) {
  const { r, cx, cy, R, dr, uid } = c;
  const iw = R * 1.02;
  const casePath = `M ${cx - iw} ${cy - R * 0.62} Q ${cx - iw - R * 0.045} ${cy} ${cx - iw} ${cy + R * 0.62} L ${cx - R * 0.74} ${cy + R * 0.92} L ${cx + R * 0.74} ${cy + R * 0.92} L ${cx + iw} ${cy + R * 0.62} Q ${cx + iw + R * 0.045} ${cy} ${cx + iw} ${cy - R * 0.62} L ${cx + R * 0.74} ${cy - R * 0.92} L ${cx - R * 0.74} ${cy - R * 0.92} Z`;
  return `<path d="${casePath}" fill="url(#cs-${uid})"/>
    <path d="${casePath}" fill="none" stroke="#FFFFFF" stroke-opacity="0.3" stroke-width="1"/>
    <circle cx="${cx}" cy="${cy}" r="${dr * 1.10}" fill="none" stroke="url(#bz-${uid})" stroke-width="${R * 0.05}"/>
    <circle cx="${cx}" cy="${cy}" r="${dr * 1.03}" fill="${shade(r.dial, 0.6)}"/>
    <circle cx="${cx}" cy="${cy}" r="${dr}" fill="url(#dl-${uid})"/>
    <g clip-path="url(#dc-${uid})">${w_dialTex(c)}</g>
    ${w_track(c)}${w_indices(c)}${w_date(c)}${w_hands(c)}` +
    w_crown(c, { at: iw / R * 0.99 });
}

/* ---------------- artwork (framed prints) ---------------- */

function lum(hex) {
  const n = parseInt(hex.slice(1), 16);
  return (((n >> 16) & 255) + ((n >> 8) & 255) + (n & 255)) / 3;
}

function adWatchHead(cx, cy, R, fg, dial, mode) {
  const line = mode === "line";
  const fill = line ? "none" : dial;
  const caseF = line ? "none" : fg;
  const hc = line ? fg : (lum(dial) > 140 ? "#2A241B" : (lum(fg) > 140 ? fg : "#EDE6D2"));
  const swm = line ? 2.4 : 0;
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const a = i * Math.PI / 6;
    return `<line x1="${cx + R * 0.66 * Math.sin(a)}" y1="${cy - R * 0.66 * Math.cos(a)}" x2="${cx + R * 0.8 * Math.sin(a)}" y2="${cy - R * 0.8 * Math.cos(a)}" stroke="${hc}" stroke-width="${i % 3 === 0 ? 3 : 1.5}"/>`;
  }).join("");
  return `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${caseF}" stroke="${fg}" stroke-width="${line ? swm : 0}"/>
    <circle cx="${cx}" cy="${cy}" r="${R * 0.86}" fill="${fill}" stroke="${fg}" stroke-width="${line ? 1.8 : 0}"/>
    ${ticks}
    <line x1="${cx}" y1="${cy}" x2="${cx - R * 0.42 * 0.824}" y2="${cy - R * 0.42 * 0.567}" stroke="${hc}" stroke-width="4" stroke-linecap="round"/>
    <line x1="${cx}" y1="${cy}" x2="${cx + R * 0.62 * 0.809}" y2="${cy - R * 0.62 * 0.588}" stroke="${hc}" stroke-width="2.8" stroke-linecap="round"/>
    <circle cx="${cx}" cy="${cy}" r="3" fill="${hc}"/>`;
}

function artSVG(a, big) {
  const w = 400, h = big ? 500 : 400;
  const [bg, fg, ac] = a.palette;
  const uid = a.id + (big ? "b" : "s");
  const cy = h * 0.5;
  let scene = "", defs = "";
  if (a.series === "archive") {
    defs = `<radialGradient id="sp-${uid}" cx="50%" cy="38%" r="80%">
        <stop offset="0%" stop-color="${shade(bg, 3.2)}"/><stop offset="100%" stop-color="${bg}"/>
      </radialGradient>
      <pattern id="ht-${uid}" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="0.9" fill="${fg}" opacity="0.1"/></pattern>`;
    const head = a.title.split("—")[0].trim().toUpperCase();
    const words = head.split(" ");
    const mid = Math.ceil(words.length / 2);
    const l1 = words.slice(0, mid).join(" "), l2 = words.slice(mid).join(" ");
    const brandLine = (a.title.split("—")[1] || "").trim().toUpperCase();
    if (a.id === "art-crack" || a.id === "art-polo") {
      const paper = bg;
      const motif = a.id === "art-crack"
        ? `<rect x="150" y="${cy - 62}" width="100" height="100" rx="24" fill="none" stroke="${fg}" stroke-width="3.2"/>
           <rect x="168" y="${cy - 44}" width="64" height="64" rx="10" fill="none" stroke="${fg}" stroke-width="2.2"/>
           <line x1="200" y1="${cy - 12}" x2="186" y2="${cy - 28}" stroke="${fg}" stroke-width="2.6" stroke-linecap="round"/>
           <line x1="200" y1="${cy - 12}" x2="216" y2="${cy - 20}" stroke="${fg}" stroke-width="2" stroke-linecap="round"/>
           <path d="M 120 ${cy + 62} Q 200 ${cy + 48} 280 ${cy + 62}" stroke="${ac}" stroke-width="5" fill="none" stroke-linecap="round"/>
           <path d="M 60 ${h * 0.24} L 340 ${h * 0.2}" stroke="${ac}" stroke-width="2" opacity="0.6"/>`
        : `<path d="M 150 ${cy + 40} Q 148 ${cy - 30} 186 ${cy - 52} Q 204 ${cy - 62} 212 ${cy - 46} Q 224 ${cy - 50} 228 ${cy - 38} Q 236 ${cy - 36} 232 ${cy - 26} L 210 ${cy - 22} Q 196 ${cy - 34} 188 ${cy - 22} L 184 ${cy + 40}" fill="none" stroke="${fg}" stroke-width="2.6" stroke-linecap="round"/>
           <circle cx="205" cy="${cy - 40}" r="2.2" fill="${fg}"/>
           <path d="M 158 ${cy - 44} Q 150 ${cy - 56} 160 ${cy - 64} M 166 ${cy - 50} Q 160 ${cy - 62} 170 ${cy - 68}" stroke="${fg}" stroke-width="2" fill="none" stroke-linecap="round"/>
           <g transform="rotate(-14 262 ${cy})"><rect x="244" y="${cy - 30}" width="36" height="60" rx="7" fill="none" stroke="${ac}" stroke-width="2.6"/><line x1="250" y1="${cy - 18}" x2="274" y2="${cy - 18}" stroke="${ac}" stroke-width="1.6"/><line x1="250" y1="${cy + 18}" x2="274" y2="${cy + 18}" stroke="${ac}" stroke-width="1.6"/></g>
           <g transform="rotate(10 262 ${cy})"><rect x="252" y="${cy - 22}" width="28" height="46" rx="6" fill="none" stroke="${fg}" stroke-width="1.8" stroke-dasharray="4 3"/></g>`;
      scene = `<rect x="26" y="26" width="${w - 52}" height="${h - 52}" fill="${paper}"/>
        <text x="200" y="62" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-weight="600" font-size="17" letter-spacing="1" fill="${fg}">${l1}</text>
        <text x="200" y="84" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-weight="600" font-size="17" letter-spacing="1" fill="${fg}">${l2}</text>
        ${motif}
        <text x="200" y="${h - 84}" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-style="italic" font-size="12" fill="${ac}">${brandLine.toLowerCase()}</text>
        <line x1="160" y1="${h - 68}" x2="240" y2="${h - 68}" stroke="${fg}" stroke-width="1"/>
        <text x="200" y="${h - 50}" text-anchor="middle" font-family="Inter Tight,sans-serif" font-size="7.5" letter-spacing="2.5" fill="${fg}" opacity="0.7">ALUG ATELIER · UNLICENSED HOMAGE · EDITION OF 50</text>`;
    } else {
      let motif = "";
      if (a.id === "art-moonlanding") motif = `
        <polygon points="200,60 118,${h - 116} 282,${h - 116}" fill="${fg}" opacity="0.07"/>
        <ellipse cx="200" cy="${h - 128}" rx="128" ry="26" fill="${shade(bg, 2.6)}"/>
        <circle cx="132" cy="${h - 132}" r="9" fill="${bg}" opacity="0.85"/><circle cx="258" cy="${h - 126}" r="12" fill="${bg}" opacity="0.85"/><circle cx="196" cy="${h - 120}" r="6" fill="${bg}" opacity="0.7"/>
        ${adWatchHead(200, cy - 14, 56, fg, shade(bg, 1.6), "solid")}
        <rect x="182" y="${cy - 108}" width="36" height="34" rx="7" fill="${shade(fg, 0.55)}"/>
        <rect x="182" y="${cy + 44}" width="36" height="34" rx="7" fill="${shade(fg, 0.55)}"/>`;
      else if (a.id === "art-crown") motif = `
        ${[0.32, 0.44, 0.58].map(f => `<path d="M 60 ${h * f} Q 200 ${h * f - 16} 340 ${h * f}" stroke="${ac}" stroke-width="1.4" fill="none" opacity="0.5"/>`).join("")}
        ${adWatchHead(200, cy, 58, fg, shade(bg, 1.9), "solid")}
        <circle cx="200" cy="${cy}" r="72" fill="none" stroke="${ac}" stroke-width="1" opacity="0.6"/>
        <text x="200" y="${h - 116}" text-anchor="middle" font-family="Inter Tight,sans-serif" font-size="9" letter-spacing="4" fill="${ac}">300M · NO VACANCY</text>`;
      else motif = `
        <rect width="${w}" height="${h}" x="26" y="26" fill="url(#ht-${uid})" opacity="0.9"/>
        ${adWatchHead(200, cy, 62, fg, shade(bg, 1.7), "solid")}
        ${[[-0.36, 0], [0.36, 0], [0, 0.42]].map(([dx, dy]) => `<circle cx="${200 + dx * 62}" cy="${cy + dy * 62}" r="10" fill="${shade(bg, 2.4)}"/>`).join("")}
        <rect x="180" y="${cy - 118}" width="40" height="40" rx="8" fill="${shade(fg, 0.5)}"/>
        <rect x="180" y="${cy + 78}" width="40" height="40" rx="8" fill="${shade(fg, 0.5)}"/>`;
      scene = `<rect x="26" y="26" width="${w - 52}" height="${h - 52}" fill="url(#sp-${uid})"/>
        ${motif}
        <text x="200" y="70" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-weight="600" font-size="18" letter-spacing="0.5" fill="${fg}">${l1}</text>
        <text x="200" y="93" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-weight="600" font-size="18" letter-spacing="0.5" fill="${fg}">${l2}</text>
        <text x="200" y="${h - 76}" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-weight="600" font-size="13" letter-spacing="2" fill="${fg}">${brandLine}</text>
        <text x="200" y="${h - 54}" text-anchor="middle" font-family="Inter Tight,sans-serif" font-size="7.5" letter-spacing="2.5" fill="${fg}" opacity="0.6">ALUG ATELIER · UNLICENSED HOMAGE · EDITION OF 50</text>`;
    }
    return `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${a.short} framed print">
      <defs>${defs}</defs>
      <rect width="${w}" height="${h}" fill="#EAE2CF"/>
      <rect x="10" y="10" width="${w - 20}" height="${h - 20}" fill="#2E2A24"/>
      ${scene}
    </svg>`;
  }
  // originals — warm vintage-paper template
  let motif = "";
  if (a.id === "art-rail") motif = `<circle cx="200" cy="${cy}" r="48" fill="#EFE6D2" stroke="${fg}" stroke-width="5"/>
    <circle cx="200" cy="${cy - 58}" r="9" fill="none" stroke="${fg}" stroke-width="4"/><rect x="192" y="${cy - 52}" width="16" height="8" rx="3" fill="${fg}"/>
    <line x1="200" y1="${cy}" x2="182" y2="${cy - 22}" stroke="${fg}" stroke-width="4" stroke-linecap="round"/>
    <line x1="200" y1="${cy}" x2="226" y2="${cy - 8}" stroke="${fg}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="200" cy="${cy}" r="4" fill="${ac}"/>
    <path d="M 246 ${cy - 40} Q 290 ${cy - 20} 296 ${cy + 34}" stroke="${ac}" stroke-width="2" fill="none" stroke-dasharray="1 7" stroke-linecap="round"/>`;
  else if (a.id === "art-bombay") motif = `
    ${[["62", h * 0.2, "86", h * 0.2, "62", h * 0.26], ["338", h * 0.2, "314", h * 0.2, "338", h * 0.26], ["62", h * 0.74, "86", h * 0.74, "62", h * 0.68], ["338", h * 0.74, "314", h * 0.74, "338", h * 0.68]].map(([x1, y1, x2, y2, x3, y3]) => `<path d="M ${x1} ${y1} L ${x2} ${y2} M ${x1} ${y1} L ${x3} ${y3}" stroke="${ac}" stroke-width="2.5" fill="none"/>`).join("")}
    ${adWatchHead(200, cy, 52, fg, "#F1EAD8", "solid")}
    <rect x="182" y="${cy - 100}" width="36" height="36" rx="7" fill="${fg}" opacity="0.9"/>
    <rect x="182" y="${cy + 64}" width="36" height="36" rx="7" fill="${fg}" opacity="0.9"/>`;
  else if (a.id === "art-springbar") motif = `
    <line x1="90" y1="${cy}" x2="310" y2="${cy}" stroke="${fg}" stroke-width="7" stroke-linecap="round"/>
    <circle cx="84" cy="${cy}" r="6" fill="${ac}"/><circle cx="316" cy="${cy}" r="6" fill="${ac}"/>
    ${Array.from({ length: 9 }, (_, i) => `<line x1="${140 + i * 14}" y1="${cy - 6}" x2="${146 + i * 14}" y2="${cy + 6}" stroke="${ac}" stroke-width="1.6"/>`).join("")}
    <line x1="90" y1="${cy + 34}" x2="310" y2="${cy + 34}" stroke="${fg}" stroke-width="1"/>
    <line x1="90" y1="${cy + 28}" x2="90" y2="${cy + 40}" stroke="${fg}" stroke-width="1"/>
    <line x1="310" y1="${cy + 28}" x2="310" y2="${cy + 40}" stroke="${fg}" stroke-width="1"/>
    <text x="200" y="${cy + 52}" text-anchor="middle" font-family="Inter Tight,sans-serif" font-size="9" letter-spacing="3" fill="${fg}" opacity="0.7">1.78MM · 316L · DOUBLE SHOULDER</text>
    <text x="200" y="${cy - 46}" text-anchor="middle" font-family="Inter Tight,sans-serif" font-size="26" letter-spacing="0.5"><tspan fill="${ac}" font-weight="300">a</tspan><tspan fill="${fg}" font-weight="600">1u9</tspan></text>`;
  else motif = `<circle cx="200" cy="${cy}" r="62" fill="none" stroke="${fg}" stroke-width="3"/>
    ${Array.from({ length: 12 }, (_, i) => { const ang = i * Math.PI / 6; return `<circle cx="${200 + 50 * Math.sin(ang)}" cy="${cy - 50 * Math.cos(ang)}" r="${i % 3 === 0 ? 6 : 3}" fill="${fg}"/>`; }).join("")}
    <line x1="200" y1="${cy}" x2="178" y2="${cy - 26}" stroke="${fg}" stroke-width="4.5" stroke-linecap="round"/>
    <line x1="200" y1="${cy}" x2="232" y2="${cy - 16}" stroke="${fg}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="200" cy="${cy}" r="4" fill="${ac}"/>`;
  const head2 = a.title.split("—");
  return `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${a.short} framed print">
    <rect width="${w}" height="${h}" fill="#EAE2CF"/>
    <rect x="10" y="10" width="${w - 20}" height="${h - 20}" fill="#4A3F30"/>
    <rect x="24" y="24" width="${w - 48}" height="${h - 48}" fill="#F6F0E2"/>
    <rect x="38" y="38" width="${w - 76}" height="${h - 76}" fill="${bg}"/>
    <text x="200" y="66" text-anchor="middle" font-family="Inter Tight,sans-serif" font-size="8.5" letter-spacing="3" fill="${ac}">${a.styleTag.toUpperCase()}</text>
    <text x="200" y="94" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-size="20" font-style="italic" fill="${fg}">${head2[0].trim()}</text>
    ${head2[1] ? `<text x="200" y="112" text-anchor="middle" font-family="Inter Tight,sans-serif" font-size="9" letter-spacing="2.5" fill="${ac}">${head2[1].trim().toUpperCase()}</text>` : ""}
    ${motif}
    <line x1="150" y1="${h - 78}" x2="250" y2="${h - 78}" stroke="${ac}" stroke-width="1"/>
    <text x="200" y="${h - 58}" text-anchor="middle" font-family="Inter Tight,sans-serif" font-size="8.5" letter-spacing="2.5" fill="${ac}">ALUG ATELIER · ORIGINAL · EDITION OF 50</text>
  </svg>`;
}

function notebookSVG(nb) {
  const [bg, ac] = nb.palette;
  return `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${nb.title} notebook">
    <rect width="400" height="300" fill="#EAE2CF"/>
    <rect x="120" y="40" width="170" height="220" rx="8" fill="${bg}"/>
    <rect x="120" y="40" width="18" height="220" rx="6" fill="${ac}" opacity="0.85"/>
    <text x="215" y="150" text-anchor="middle" font-family="Inter Tight,sans-serif" font-weight="600" font-size="15" fill="${ac}">${nb.title}</text>
    <text x="215" y="172" text-anchor="middle" font-family="Inter Tight,sans-serif" font-size="9" letter-spacing="2" fill="${ac}" opacity="0.8">ALUG PAPER GOODS</text>
  </svg>`;
}

function heroWatchSVG() {
  const idx = Array.from({ length: 12 }, (_, i) => {
    const a = i * Math.PI / 6;
    const r1 = i % 3 === 0 ? 58 : 61, sw = i % 3 === 0 ? 5 : 3;
    return `<line x1="${190 + r1 * Math.sin(a)}" y1="${280 - r1 * Math.cos(a)}" x2="${190 + 70 * Math.sin(a)}" y2="${280 - 70 * Math.cos(a)}" stroke="#2A241B" stroke-width="${sw}"/>`;
  }).join("");
  const bez = Array.from({ length: 12 }, (_, i) => {
    const a = i * Math.PI / 6;
    return `<line x1="${190 + 84 * Math.sin(a)}" y1="${280 - 84 * Math.cos(a)}" x2="${190 + 91 * Math.sin(a)}" y2="${280 - 91 * Math.cos(a)}" stroke="#EFE7D4" stroke-width="2.5"/>`;
  }).join("");
  return `<svg viewBox="0 0 380 570" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Mechanical watch on a chestnut alug strap, hands at ten past ten">
    <circle cx="190" cy="280" r="172" fill="none" stroke="#DDD4C0" stroke-width="1"/>
    <ellipse cx="190" cy="556" rx="86" ry="8" fill="#2A241B" opacity="0.08"/>
    <rect x="154" y="-8" width="72" height="160" rx="10" fill="#8B5A2B"/>
    <line x1="161" y1="8" x2="161" y2="146" stroke="#EDE3D0" stroke-width="1.6" stroke-dasharray="5 4"/>
    <line x1="219" y1="8" x2="219" y2="146" stroke="#EDE3D0" stroke-width="1.6" stroke-dasharray="5 4"/>
    <rect x="150" y="58" width="80" height="14" rx="5" fill="#6E4522"/>
    <rect x="142" y="150" width="18" height="28" rx="5" fill="#8F887A"/>
    <rect x="220" y="150" width="18" height="28" rx="5" fill="#8F887A"/>
    <line x1="152" y1="158" x2="228" y2="158" stroke="#C8BCA2" stroke-width="3"/>
    <circle cx="148" cy="158" r="3" fill="#C4562A"/>
    <circle cx="232" cy="158" r="3" fill="#C4562A"/>
    <circle cx="190" cy="280" r="105" fill="#A29A88"/>
    <circle cx="190" cy="280" r="96" fill="#24423A"/>
    ${bez}
    <path d="M 184 190 L 196 190 L 190 200 Z" fill="#EFE7D4"/>
    <circle cx="190" cy="280" r="78" fill="#F3EDE1"/>
    <circle cx="190" cy="280" r="71" fill="none" stroke="#C8BCA2" stroke-width="1" stroke-dasharray="1.5 3.5"/>
    ${idx}
    <text x="190" y="252" text-anchor="middle" font-family="Inter Tight,sans-serif" font-size="13" letter-spacing="0.5"><tspan fill="#C4562A" font-weight="300">a</tspan><tspan fill="#2A241B" font-weight="600">1u9</tspan></text>
    <text x="190" y="322" text-anchor="middle" font-family="Inter Tight,sans-serif" font-size="7.5" letter-spacing="2" fill="#6C6252">HAND-WOUND · 21 JEWELS</text>
    <line x1="190" y1="280" x2="155.4" y2="256.2" stroke="#2A241B" stroke-width="7" stroke-linecap="round"/>
    <line x1="190" y1="280" x2="241.8" y2="242.4" stroke="#2A241B" stroke-width="5" stroke-linecap="round"/>
    <line x1="199" y1="264.4" x2="155" y2="340.6" stroke="#C4562A" stroke-width="2" stroke-linecap="round"/>
    <circle cx="199" cy="264.4" r="4" fill="#C4562A"/>
    <circle cx="190" cy="280" r="5.5" fill="#2A241B"/>
    <circle cx="190" cy="280" r="2.5" fill="#C4562A"/>
    <rect x="294" y="270" width="17" height="20" rx="5" fill="#A29A88"/>
    <line x1="299" y1="272" x2="299" y2="288" stroke="#7E7668" stroke-width="1.5"/>
    <line x1="304" y1="272" x2="304" y2="288" stroke="#7E7668" stroke-width="1.5"/>
    <rect x="142" y="382" width="18" height="28" rx="5" fill="#8F887A"/>
    <rect x="220" y="382" width="18" height="28" rx="5" fill="#8F887A"/>
    <line x1="152" y1="402" x2="228" y2="402" stroke="#C8BCA2" stroke-width="3"/>
    <circle cx="148" cy="402" r="3" fill="#C4562A"/>
    <circle cx="232" cy="402" r="3" fill="#C4562A"/>
    <path d="M 154 410 L 226 410 L 219 560 L 161 560 Z" fill="#8B5A2B"/>
    <line x1="162" y1="418" x2="167" y2="552" stroke="#EDE3D0" stroke-width="1.6" stroke-dasharray="5 4"/>
    <line x1="218" y1="418" x2="213" y2="552" stroke="#EDE3D0" stroke-width="1.6" stroke-dasharray="5 4"/>
    <circle cx="190" cy="474" r="4.5" fill="#5E3A1B"/>
    <circle cx="190" cy="500" r="4.5" fill="#5E3A1B"/>
    <circle cx="190" cy="526" r="4.5" fill="#5E3A1B"/>
  </svg>`;
}

/* ---------------- cards ---------------- */

const FAMILY_LABEL = { classic: "", curved: "curved end", prx: "PRX fit" };

function strapCard(s) {
  const widthPills = s.family === "prx"
    ? `<span class="pill">fitted</span>`
    : s.widths.map(w => `<span class="pill">${w}mm</span>`).join(" ");
  const tag = s.tag ? `<span class="pill brass tag-corner">${s.tag}</span>` : "";
  return `<a class="card" href="product.html?id=${s.id}">
    <div class="thumb">${tag}${strapSVG(s)}</div>
    <div class="body">
      <div class="name">${s.name}</div>
      <div class="sub">${s.material === "nato" ? "NATO / canvas" : s.material === "rubber" ? "rubber" : s.material} · ${s.colorName} · ${s.taper}</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">${widthPills}</div>
      <div class="price-row"><span class="price">${inr(s.price)}</span><span class="pill steel">quick release</span></div>
    </div>
  </a>`;
}

function watchCard(w) {
  const lugTxt = w.id === "prx" ? "integrated" : w.lug === 0 ? "proprietary" : w.lug + "mm lugs";
  const hero = STRAPS.find(s => s.id === (w.curation[0] && w.curation[0].strap)) || null;
  return `<a class="card model-card" href="watch.html?id=${w.id}" data-watch="${w.id}">
    <div class="thumb">${watchSVG(w, hero)}</div>
    <div class="body">
      <span class="mc-brand">${w.brand}</span>
      <span class="mc-model">${w.model}</span>
      <div class="specs" style="display:flex;gap:7px;flex-wrap:wrap">
        <span class="pill">${w.size}</span>
        <span class="pill ${w.lug === 21 || w.lug === 24 || w.lug === 0 ? "brass" : ""}">${lugTxt}</span>
        <span class="pill steel">${w.badge}</span>
      </div>
      <p class="mc-why">${w.why}</p>
      <div class="price-row"><span class="price-band">${w.band}</span><span class="mc-cta">Enter the fitting room →</span></div>
    </div>
  </a>`;
}

// hover = the card quietly tries its other curated straps on (SPEC §11.12 #3 —
// remove by deleting this one wiring call in renderModelGallery)
function wireCardCycle(root) {
  root.querySelectorAll(".model-card").forEach(card => {
    const w = WATCHES.find(x => x.id === card.dataset.watch);
    if (!w || !w.curation || w.curation.length < 2) return;
    const thumb = card.querySelector(".thumb");
    let i = 0, timer = null;
    const show = n => {
      const s = STRAPS.find(x => x.id === w.curation[n].strap);
      if (s) thumb.innerHTML = watchSVG(w, s);
    };
    card.addEventListener("mouseenter", () => { timer = setInterval(() => { i = (i + 1) % w.curation.length; show(i); }, 800); });
    card.addEventListener("mouseleave", () => { clearInterval(timer); i = 0; show(0); });
  });
}

function artCard(a) {
  return `<a class="card" href="artwork.html?id=${a.id}">
    <div class="thumb">${artSVG(a)}</div>
    <div class="body">
      <div class="name">${a.short}</div>
      <div class="sub">${a.series === "archive" ? "The archive, reimagined" : "alug original"} · ${a.styleTag}</div>
      <div class="price-row"><span class="price">${inr(a.price)}</span><span class="pill ${a.series === "archive" ? "brass" : "steel"}">${a.size}</span></div>
    </div>
  </a>`;
}

/* ---------------- pages ---------------- */

function initHome() {
  const ha = document.getElementById("hero-art");
  if (ha) ha.innerHTML = heroWatchSVG();
  const featured = ["colaba-chestnut", "curve-sail-grey", "bond-stripe", "prx-rubber-black"].map(id => STRAPS.find(s => s.id === id));
  document.getElementById("featured-grid").innerHTML = featured.map(strapCard).join("");
  const picks = ["seamaster300", "speedmaster", "bb58", "hydroconquest", "prx", "spb143"].map(id => WATCHES.find(w => w.id === id));
  document.getElementById("watch-teaser").innerHTML = picks.map(watchCard).join("");
  document.getElementById("journal-teaser").innerHTML = ARTICLES.slice(0, 3).map(a => `
    <a class="article-card" href="article.html?id=${a.id}">
      <span class="ameta">${a.date} · ${a.minutes} min</span>
      <span class="atitle">${a.title}</span>
      <span class="adesc">${a.desc}</span>
    </a>`).join("");
  document.getElementById("art-teaser").innerHTML = ART.slice(0, 4).map(artCard).join("");
}

const FILTER_STATE = { lugs: new Set(), materials: new Set(), maxPrice: null, watch: null, family: null, sort: "featured" };

function initStraps() {
  if (qs.get("lug")) FILTER_STATE.lugs.add(Number(qs.get("lug")));
  if (qs.get("material")) FILTER_STATE.materials.add(qs.get("material"));
  if (qs.get("watch")) FILTER_STATE.watch = qs.get("watch");
  if (qs.get("tag")) FILTER_STATE.tag = qs.get("tag");
  if (qs.get("family")) FILTER_STATE.family = qs.get("family");
  buildFilters();
  applyFilters();
}

function buildFilters() {
  const fam = [["", "All"], ["classic", "Classic"], ["curved", "Curved end"], ["prx", "PRX fit"]];
  const famBox = document.getElementById("family-chips");
  if (famBox) famBox.innerHTML = fam.map(([v, l]) =>
    `<button class="chip ${(FILTER_STATE.family || "") === v ? "on" : ""}" onclick="setFamily('${v}')">${l}</button>`).join("");
  const lugs = [...new Set(STRAPS.filter(s => s.family !== "prx").flatMap(s => s.widths))].sort((a, b) => a - b);
  document.getElementById("lug-chips").innerHTML = lugs.map(l =>
    `<button class="chip ${FILTER_STATE.lugs.has(l) ? "on" : ""}" onclick="toggleLug(${l})">${l}mm</button>`).join("");
  const mats = [
    ["leather", "Leather"], ["suede", "Suede"], ["rubber", "Rubber (FKM & tropic)"],
    ["sailcloth", "Sailcloth"], ["nato", "NATO / canvas"]
  ];
  document.getElementById("mat-checks").innerHTML = mats.map(([v, l]) =>
    `<label><input type="checkbox" ${FILTER_STATE.materials.has(v) ? "checked" : ""} onchange="toggleMat('${v}')"> ${l}</label>`).join("");
}

function setFamily(f) { FILTER_STATE.family = f || null; buildFilters(); applyFilters(); }
function toggleLug(l) { FILTER_STATE.lugs.has(l) ? FILTER_STATE.lugs.delete(l) : FILTER_STATE.lugs.add(l); buildFilters(); applyFilters(); }
function toggleMat(m) { FILTER_STATE.materials.has(m) ? FILTER_STATE.materials.delete(m) : FILTER_STATE.materials.add(m); applyFilters(); }
function setMaxPrice(v) { FILTER_STATE.maxPrice = v ? Number(v) : null; applyFilters(); }
function setSort(v) { FILTER_STATE.sort = v; applyFilters(); }
function clearWatch() { FILTER_STATE.watch = null; FILTER_STATE.lugs.clear(); buildFilters(); applyFilters(); }

function strapFitsWatch(s, w) {
  if (s.fits) return s.fits.includes(w.id);
  if (w.lug === 0) return false;
  return s.widths.includes(w.lug) || s.pairs.includes(w.id);
}

function applyFilters() {
  let list = [...STRAPS];
  const st = FILTER_STATE;
  const note = document.getElementById("watch-note");
  if (st.watch) {
    const w = WATCHES.find(x => x.id === st.watch);
    if (w) {
      list = list.filter(s => strapFitsWatch(s, w));
      note.style.display = "flex";
      note.innerHTML = `<span>Straps that genuinely fit the <b>${w.brand} ${w.model}</b> — <a href="watch.html?id=${w.id}" style="text-decoration:underline">see its curated page</a></span>
        <button class="btn ghost sm" onclick="clearWatch()">Clear</button>`;
    }
  } else if (note) note.style.display = "none";
  if (st.family) list = list.filter(s => s.family === st.family);
  if (st.tag) list = list.filter(s => s.tag === st.tag);
  if (st.lugs.size) list = list.filter(s => s.widths.some(w => st.lugs.has(w)));
  if (st.materials.size) list = list.filter(s => st.materials.has(s.material));
  if (st.maxPrice) list = list.filter(s => s.price <= st.maxPrice);
  if (st.sort === "low") list.sort((a, b) => a.price - b.price);
  if (st.sort === "high") list.sort((a, b) => b.price - a.price);
  document.getElementById("strap-grid").innerHTML = list.length
    ? list.map(strapCard).join("")
    : `<div class="notice" style="grid-column:1/-1">Nothing fits that combination — loosen a filter. (If you need a width or fit we don't stock, write to us. Odd lugs are our love language.)</div>`;
  document.getElementById("result-count").textContent = `${list.length} strap${list.length === 1 ? "" : "s"}`;
}

/* ---------------- the finder (watches.html) ---------------- */

const FINDER = { brand: null };
const finderSlug = b => b.toLowerCase().replace(/[^a-z0-9]+/g, "-");

function finderBrands() { return [...new Set(WATCHES.map(w => w.brand))]; }

function setFinderBrand(b) {
  FINDER.brand = b;
  history.replaceState(null, "", b ? "#brand=" + finderSlug(b) : location.pathname + location.search);
  renderBrandRail();
  renderModelGallery();
}

function renderBrandRail() {
  const rail = document.getElementById("brand-rail");
  if (!rail) return;
  rail.innerHTML = `<button class="brand-plaque ${FINDER.brand ? "" : "on"}" data-brand="">
      <span class="bp-name">All houses</span><span class="bp-line">14 houses · 21 models</span>
    </button>` +
    finderBrands().map(b => {
      const n = WATCHES.filter(w => w.brand === b).length;
      return `<button class="brand-plaque ${FINDER.brand === b ? "on" : ""}" data-brand="${b}">
        <span class="bp-name">${b}</span><span class="bp-line">${BRANDS[b] || ""} · ${n} model${n > 1 ? "s" : ""}</span>
      </button>`;
    }).join("");
  rail.querySelectorAll(".brand-plaque").forEach(btn =>
    btn.addEventListener("click", () => setFinderBrand(btn.dataset.brand || null)));
}

function renderModelGallery() {
  const gallery = document.getElementById("model-gallery");
  if (!gallery) return;
  const list = FINDER.brand ? [FINDER.brand] : finderBrands();
  gallery.innerHTML = list.map(b => {
    const ws = WATCHES.filter(w => w.brand === b);
    return `<div class="brand-section">
      <div class="brand-head"><h2>${b}</h2><span class="bh-line">${BRANDS[b] || ""}</span></div>
      <div class="model-gallery-grid">${ws.map(watchCard).join("")}</div>
    </div>`;
  }).join("");
  wireCardCycle(gallery);
}

function initFinderSearch() {
  const inp = document.getElementById("finder-q");
  const drop = document.getElementById("search-drop");
  if (!inp || !drop) return;
  let sel = -1;
  const links = () => [...drop.querySelectorAll("a")];
  const mark = () => { const l = links(); l.forEach((a, i) => a.classList.toggle("sel", i === sel)); if (l[sel]) l[sel].scrollIntoView({ block: "nearest" }); };
  inp.addEventListener("input", () => {
    const q = inp.value.trim().toLowerCase();
    sel = -1;
    if (q.length < 2) { drop.classList.remove("open"); drop.innerHTML = ""; return; }
    const hits = WATCHES.filter(w =>
      (w.brand + " " + w.model).toLowerCase().includes(q) ||
      (w.badge || "").toLowerCase().includes(q) ||
      (w.variants || []).some(v => v.ref.toLowerCase().includes(q)));
    if (!hits.length) {
      drop.innerHTML = `<div class="sd-none">Nothing matches — try the brand name, or browse the houses below.</div>`;
      drop.classList.add("open");
      return;
    }
    const byBrand = {};
    hits.forEach(w => { (byBrand[w.brand] = byBrand[w.brand] || []).push(w); });
    drop.innerHTML = Object.keys(byBrand).map(b =>
      `<div class="sd-brand">${b}</div>` +
      byBrand[b].map(w => `<a href="watch.html?id=${w.id}"><span>${w.model}</span>
        <span class="sd-lug">${w.id === "prx" ? "integrated" : w.lug === 0 ? "proprietary" : w.lug + "mm"} · ${w.size}</span></a>`).join("")
    ).join("");
    drop.classList.add("open");
  });
  inp.addEventListener("keydown", e => {
    const l = links();
    if (!l.length) return;
    if (e.key === "Enter") { e.preventDefault(); location.href = l[Math.max(sel, 0)].href; }
    else if (e.key === "ArrowDown") { e.preventDefault(); sel = Math.min(sel + 1, l.length - 1); mark(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(sel - 1, 0); mark(); }
    else if (e.key === "Escape") drop.classList.remove("open");
  });
  document.addEventListener("click", e => { if (!e.target.closest(".finder-search")) drop.classList.remove("open"); });
}

function initWatches() {
  const hb = new URLSearchParams(location.hash.replace(/^#/, "")).get("brand");
  if (hb) FINDER.brand = finderBrands().find(b => finderSlug(b) === hb) || null;
  renderBrandRail();
  renderModelGallery();
  initFinderSearch();
}

/* ---------------- the fitting room (watch.html) ---------------- */

const FIT = { w: null, strap: null, front: "a" };

// the width that goes in the cart: match the watch's lug when the strap offers it
function fitWidth(w, s) {
  if (s.family === "prx" || s.fits) return s.widths[0];
  return s.widths.includes(w.lug) ? w.lug : s.widths[0];
}

function fitRender() {
  const back = FIT.front === "a" ? "b" : "a";
  const bEl = document.getElementById("fh-" + back);
  const fEl = document.getElementById("fh-" + FIT.front);
  if (!bEl || !fEl) return;
  bEl.innerHTML = watchSVG(FIT.w, FIT.strap, "hero");
  bEl.classList.remove("off");
  fEl.classList.add("off");
  FIT.front = back;
}

function renderPairing() {
  const w = FIT.w, s = FIT.strap;
  const panel = document.getElementById("pairing-panel");
  if (!panel || !s) return;
  const width = fitWidth(w, s);
  const widthTxt = s.family === "prx" || s.fits ? "fitted ends" : width + "mm";
  const cu = (w.curation || []).find(c => c.strap === s.id);
  panel.innerHTML = `
    <div class="pp-row">
      <div>
        <div class="pp-name">${s.name}</div>
        <div class="pp-sub">${s.material === "nato" ? "NATO / canvas" : s.material} · ${s.colorName} · ${s.taper} · ${widthTxt}</div>
        ${cu ? `<div class="pp-why">“${cu.why}”</div>` : ""}
      </div>
      <div class="pp-buy">
        <span class="pp-price">${inr(s.price)}</span>
        <button class="btn brass sm" onclick="addToCart('strap','${s.id}','${width}')">Add to cart</button>
        <a class="btn ghost sm" href="product.html?id=${s.id}">Details</a>
      </div>
    </div>
    <button class="pp-share" onclick="copyPairingLink()">Copy link to this pairing</button>`;
  const bar = document.getElementById("fit-bar");
  if (bar) bar.innerHTML = `<span class="fb-info">On: <b>${s.name}</b> · ${inr(s.price)}</span>
    <button class="btn brass sm" onclick="addToCart('strap','${s.id}','${width}')">Add</button>`;
}

function markRail() {
  document.querySelectorAll(".strap-chip").forEach(ch =>
    ch.classList.toggle("on", !!FIT.strap && ch.dataset.strap === FIT.strap.id));
}

function selectStrap(id) {
  const s = STRAPS.find(x => x.id === id);
  if (!s || !FIT.w) return;
  FIT.strap = s;
  history.replaceState(null, "", "?id=" + FIT.w.id + "&strap=" + s.id);
  fitRender();
  renderPairing();
  markRail();
}

function copyPairingLink() {
  const url = location.origin + location.pathname + "?id=" + FIT.w.id + (FIT.strap ? "&strap=" + FIT.strap.id : "");
  const ok = () => toast("Pairing link copied");
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, () => toast(url));
  else toast(url);
}

function initWatch() {
  const id = qs.get("id");
  const w = WATCHES.find(x => x.id === id);
  const root = document.getElementById("watch-root");
  if (!w) {
    // unknown reference: say so visibly — never silently show someone else's watch
    document.title = "Find your watch — alug";
    root.innerHTML = `<div class="notice" style="margin:70px auto;max-width:560px;text-align:center">
      We don't have a fitting room for that reference${id ? ` (“${id}”)` : ""} — yet.<br><br>
      <a class="btn" href="watches.html">Browse all 21 watches →</a></div>`;
    return;
  }
  FIT.w = w;
  document.title = `${w.brand} ${w.model} — the fitting room — alug`;
  const curIds = (w.curation || []).map(c => c.strap);
  const fitting = STRAPS.filter(s => strapFitsWatch(s, w) || curIds.includes(s.id));
  const sParam = qs.get("strap");
  FIT.strap = fitting.find(s => s.id === sParam) || STRAPS.find(s => s.id === curIds[0]) || fitting[0] || null;
  const lugTxt = w.id === "prx" ? "integrated case" : w.lug === 0 ? "proprietary fitting" : w.lug + "mm lug width";
  const rest = fitting.filter(s => !curIds.includes(s.id));

  root.innerHTML = `
  <div class="crumbs"><a href="watches.html">Shop by watch</a> / <a href="watches.html#brand=${finderSlug(w.brand)}">${w.brand}</a> / ${w.model}</div>
  <div class="fitting">
    <div class="fit-stage">
      <div class="fit-hero" id="fit-hero" aria-live="polite">
        <div class="fh-layer" id="fh-a"></div>
        <div class="fh-layer off" id="fh-b"></div>
      </div>
      <div class="pairing-panel" id="pairing-panel"></div>
    </div>
    <div class="fit-dossier">
      <p class="kicker">The fitting room</p>
      <h1>${w.brand} ${w.model}</h1>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin:14px 0 4px">
        <span class="pill brass">${w.badge}</span><span class="pill">${w.size}</span><span class="pill ${w.lug === 21 || w.lug === 24 || w.lug === 0 ? "brass" : ""}">${lugTxt}</span>
      </div>
      <p class="blurb" style="margin:14px 0 4px">${w.story || w.why}</p>
      <table class="spec-table">
        <tr><td>Movement</td><td>${w.movement}</td></tr>
        <tr><td>Street price</td><td>${w.band}</td></tr>
        ${w.variants.map(v => `<tr><td>${v.ref}</td><td>${v.note}</td></tr>`).join("")}
      </table>
      <p class="rail-label">The alug prescription</p>
      <div id="rx-rail"></div>
      ${w.lug === 0 && rest.length === 0 && w.id !== "prx"
        ? `<div class="notice" style="margin-top:16px">Proprietary fitting system — we cut compatible fitted ends on request. Write to us with your reference before ordering.</div>`
        : `<p class="rail-label">Everything else that fits (${rest.length})</p><div id="fit-rail"></div>`}
      <p style="font-size:13px;color:var(--faint);margin-top:16px">Tap any strap to see it on your ${w.model.split(" ")[0]}. Pairings distilled from r/Watches, WatchUSeek and OmegaForums threads — and our own wrists.</p>
      <div style="margin-top:16px;display:flex;gap:12px;flex-wrap:wrap">
        ${w.lug > 0 ? `<a class="btn ghost sm" href="straps.html?watch=${w.id}">Open in catalog →</a>` : ""}
        <a class="btn ghost sm" href="watches.html">All 21 watches</a>
      </div>
    </div>
  </div>
  <div class="fit-bar" id="fit-bar"></div>`;

  document.getElementById("rx-rail").innerHTML = (w.curation || []).map(cu => {
    const s = STRAPS.find(x => x.id === cu.strap);
    if (!s) return "";
    return `<button class="strap-chip rich" data-strap="${s.id}" onclick="selectStrap('${s.id}')">
      <span class="sc-swatch" style="background:${s.hex}"></span>
      <span class="sc-body"><span class="sc-name">${s.name}</span><span class="sc-why">${cu.why}</span></span>
      <span class="sc-price">${inr(s.price)}</span>
    </button>`;
  }).join("");
  const railEl = document.getElementById("fit-rail");
  if (railEl) {
    const groups = [
      ["Leather & suede", rest.filter(s => ["leather", "suede"].includes(s.material))],
      ["Rubber", rest.filter(s => s.material === "rubber")],
      ["Sailcloth", rest.filter(s => s.material === "sailcloth")],
      ["NATO & canvas", rest.filter(s => s.material === "nato")]
    ];
    railEl.innerHTML = groups.filter(g => g[1].length).map(g => `
      <div class="sc-group-wrap"><span class="sc-glabel">${g[0]}</span>
        <div class="sc-group">${g[1].map(s => `<button class="strap-chip" data-strap="${s.id}" onclick="selectStrap('${s.id}')">
          <span class="sc-swatch" style="background:${s.hex}"></span>
          <span class="sc-name">${s.name}</span>
          <span class="sc-price">${inr(s.price)}</span>
        </button>`).join("")}</div>
      </div>`).join("");
  }
  document.getElementById("fh-a").innerHTML = watchSVG(w, FIT.strap, "hero");
  renderPairing();
  markRail();
}

function initProduct() {
  const s = STRAPS.find(x => x.id === qs.get("id")) || STRAPS[0];
  document.title = `${s.name} — alug`;
  let width = s.widths[0];
  const fitNote = s.fits
    ? `<div class="notice" style="margin:14px 0">Made exclusively for: ${s.fits.map(fid => { const w = WATCHES.find(x => x.id === fid); return w ? `<a href="watch.html?id=${w.id}" style="text-decoration:underline">${w.brand} ${w.model}</a>` : ""; }).join(" · ")}. Fitted ends don't fit anything else — that's the point.</div>` : "";
  document.getElementById("pdp-root").innerHTML = `
  <div class="crumbs"><a href="straps.html">Straps</a> / ${s.name}</div>
  <div class="pdp">
    <div class="visual">${strapSVG(s, true)}</div>
    <div>
      ${s.tag ? `<span class="pill brass">${s.tag}</span>` : ""}
      <h1 style="margin-top:10px">${s.name}</h1>
      <div class="price">${inr(s.price)}</div>
      <p class="blurb">${s.blurb}</p>
      ${fitNote}
      <h4 style="font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:var(--faint)">${s.family === "prx" ? "Case size" : "Lug width"}</h4>
      <div class="width-picker" id="width-picker">
        ${s.family === "prx" ? `<button class="chip on" data-w="40">40mm</button><button class="chip" data-w="35">35mm</button>` : s.widths.map(w => `<button class="chip ${w === width ? "on" : ""}" data-w="${w}">${w}mm</button>`).join("")}
      </div>
      <div class="qty-row">
        <input type="number" id="pdp-qty" value="1" min="1" max="9" aria-label="Quantity">
        <button class="btn brass" id="pdp-add">Add to cart</button>
      </div>
      <table class="spec-table">
        <tr><td>Material</td><td>${s.material === "nato" ? "Ballistic nylon / waxed canvas" : s.tex === "tropic" ? "Natural rubber, tropic weave" : s.material === "rubber" ? "FKM fluoroelastomer" : s.tex === "suede" ? "Full-grain suede" : "Full-grain leather" + (s.tex === "croc" ? ", croc-embossed" : s.tex === "perf" ? ", racing perforated" : s.tex === "rivet" ? ", pilot riveted" : "")}</td></tr>
        <tr><td>Colour</td><td>${s.colorName}</td></tr>
        <tr><td>End type</td><td>${s.end === "curved" ? "Fitted curved end" : s.end === "integrated" ? "Integrated fit" : "Straight, standard spring bars"}</td></tr>
        <tr><td>Taper</td><td>${s.taper}</td></tr>
        <tr><td>Thickness</td><td>${s.thickness}</td></tr>
        <tr><td>Spring bars</td><td>Quick-release, double-shouldered 316L (spare pair included)</td></tr>
        <tr><td>Buckle</td><td>Brushed 316L pin buckle</td></tr>
        <tr><td>Length</td><td>115/75mm — fits 15–20cm wrists</td></tr>
      </table>
      <div class="pairs">
        <h4>Wears beautifully on</h4>
        <div class="chiprow">
          ${s.pairs.map(pid => { const w = WATCHES.find(x => x.id === pid); return w ? `<a class="chip" href="watch.html?id=${w.id}">${w.brand} ${w.model}</a>` : ""; }).join("")}
        </div>
      </div>
    </div>
  </div>
  <div class="section-tight">
    <h2 style="margin-bottom:20px">Complete the rotation</h2>
    <div class="grid grid-4" id="pdp-related"></div>
  </div>`;
  document.querySelectorAll("#width-picker .chip").forEach(c => c.addEventListener("click", () => {
    width = Number(c.dataset.w);
    document.querySelectorAll("#width-picker .chip").forEach(x => x.classList.remove("on"));
    c.classList.add("on");
  }));
  document.getElementById("pdp-add").addEventListener("click", () => {
    const q = Math.max(1, Number(document.getElementById("pdp-qty").value) || 1);
    addToCart("strap", s.id, width, q);
  });
  const related = STRAPS.filter(x => x.id !== s.id && (x.material === s.material || x.pairs.some(p => s.pairs.includes(p)))).slice(0, 4);
  document.getElementById("pdp-related").innerHTML = related.map(strapCard).join("");
}

function initArt() {
  const archive = ART.filter(a => a.series === "archive");
  const originals = ART.filter(a => a.series === "original");
  document.getElementById("archive-grid").innerHTML = archive.map(artCard).join("");
  document.getElementById("original-grid").innerHTML = originals.map(artCard).join("");
  document.getElementById("paper-grid").innerHTML = NOTEBOOKS.map(nb => `
    <div class="card">
      <div class="thumb">${notebookSVG(nb)}</div>
      <div class="body">
        <div class="name">${nb.title}</div>
        <div class="sub">${nb.detail}</div>
        <div class="sub">${nb.blurb}</div>
        <div class="price-row"><span class="price">${inr(nb.price)}</span>
          <button class="btn sm" onclick="addToCart('notebook','${nb.id}')">Add</button></div>
      </div>
    </div>`).join("");
}

function initArtwork() {
  const a = ART.find(x => x.id === qs.get("id")) || ART[0];
  document.title = `${a.short} — alug atelier`;
  const isArchive = a.series === "archive";
  const related = ART.filter(x => x.id !== a.id && x.series === a.series).slice(0, 3);
  document.getElementById("artwork-root").innerHTML = `
  <div class="crumbs"><a href="art.html">Art &amp; paper</a> / ${a.short}</div>
  <div class="pdp">
    <div class="visual" style="background:var(--paper-deep)">${artSVG(a, true)}</div>
    <div>
      <p class="kicker">${isArchive ? "The archive, reimagined" : "alug originals"}</p>
      <h1>${a.short}</h1>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 4px">
        <span class="pill brass">${a.styleTag}</span><span class="pill">${a.size}</span><span class="pill steel">edition of 50</span>
      </div>
      <div class="price">${inr(a.price)}</div>
      <p class="blurb">${a.story}</p>
      <div class="qty-row">
        <input type="number" id="art-qty" value="1" min="1" max="5" aria-label="Quantity">
        <button class="btn brass" id="art-add">Add to cart</button>
      </div>
      <table class="spec-table">
        <tr><td>Full title</td><td>${a.title}</td></tr>
        <tr><td>Print</td><td>Giclée on 310gsm cotton rag</td></tr>
        <tr><td>Frame</td><td>Solid walnut, museum-grade acrylic</td></tr>
        <tr><td>Edition</td><td>50, numbered and embossed with the a. roundel</td></tr>
        <tr><td>Shipping</td><td>Boxed flat, insured, across India</td></tr>
      </table>
      ${isArchive ? `<p style="font-size:12px;color:var(--faint);margin-top:8px">An unlicensed homage created by alug atelier. Not affiliated with, sponsored or endorsed by the brand referenced. Sold as original interpretive artwork.</p>` : ""}
    </div>
  </div>
  <div class="section-tight">
    <h2 style="margin-bottom:20px">From the same series</h2>
    <div class="grid grid-3" id="art-related"></div>
  </div>`;
  document.getElementById("art-add").addEventListener("click", () => {
    const q = Math.max(1, Number(document.getElementById("art-qty").value) || 1);
    addToCart("art", a.id, "", q);
  });
  document.getElementById("art-related").innerHTML = related.map(artCard).join("");
}

function initJournal() {
  document.getElementById("journal-grid").innerHTML = ARTICLES.map(a => `
    <a class="article-card" href="article.html?id=${a.id}">
      <span class="ameta">${a.date} · ${a.minutes} min read</span>
      <span class="atitle">${a.title}</span>
      <span class="adesc">${a.desc}</span>
      <span class="read-more">Read →</span>
    </a>`).join("");
}

function initArticle() {
  const a = ARTICLES.find(x => x.id === qs.get("id")) || ARTICLES[0];
  document.title = `${a.title} — alug journal`;
  document.getElementById("article-root").innerHTML = `
    <div class="crumbs"><a href="journal.html">Journal</a> / ${a.title}</div>
    <article class="article-body">
      <h1 class="serif">${a.title}</h1>
      <div class="ameta">${a.date} · ${a.minutes} min read · alug journal</div>
      ${a.body}
      <div style="margin-top:44px;padding-top:24px;border-top:1px solid var(--line)">
        <a class="btn ghost" href="journal.html">← All journal entries</a>
      </div>
    </article>`;
}

/* ---------------- boot ---------------- */

document.addEventListener("DOMContentLoaded", () => {
  mountChrome();
  const page = document.body.dataset.page;
  if (page === "home") initHome();
  if (page === "straps") initStraps();
  if (page === "watches") initWatches();
  if (page === "watch") initWatch();
  if (page === "product") initProduct();
  if (page === "art") initArt();
  if (page === "artwork") initArtwork();
  if (page === "journal") initJournal();
  if (page === "article") initArticle();
});
