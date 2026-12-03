/* Gribouille & Dé : maquette statique (aucun back-end).
   Routage par ancre (#catalogue, #produit-<id>, ...) : fonctionne tel quel sur GitHub Pages. */
{
  const P = window.PRODUCTS, CATS = window.CATEGORIES, AGES = window.AGES;
  const app = document.getElementById("app");
  const eur = n => n.toLocaleString("fr-BE", { style: "currency", currency: "EUR" });
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const byId = id => P.find(p => p.id === id);
  const catLabel = id => (CATS.find(c => c.id === id) || {}).label || "";
  const ageLabel = id => (AGES.find(a => a.id === id) || {}).label || "";
  const SHIP_FREE = 49;

  /* ---------- Stockage (panier) : tolérant si localStorage est bloqué ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* mémoire seule */ } }
  };
  let cart = store.get("gd-cart", { "imagier-fr-nl": 1, "memo-saisons": 1 });
  const saveCart = () => { store.set("gd-cart", cart); updateCount(); };
  const cartQty = () => Object.values(cart).reduce((a, b) => a + b, 0);
  function updateCount() {
    const n = cartQty();
    document.querySelectorAll("[data-count]").forEach(el => el.textContent = n);
    const live = document.getElementById("cart-live");
    if (live) live.textContent = n + (n > 1 ? " articles" : " article") + " dans le panier";
  }
  function addToCart(id, q = 1) {
    cart[id] = (cart[id] || 0) + q; saveCart();
    toast("« " + byId(id).title + " » ajouté au panier");
  }
  let toastT;
  function toast(msg) {
    let t = document.querySelector(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.append(t); }
    t.textContent = msg; t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2600);
  }

  /* ---------- Couvertures illustrées générées en SVG ---------- */
  const INK = "#241b35";
  function motif(m, c) {
    const w = "#ffffff";
    switch (m) {
      case "scribble": return `<path d="M60 200 C 90 120, 140 260, 180 170 S 260 110, 300 190 S 360 250, 340 140" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M90 90 q30 -40 60 0 t60 0" fill="none" stroke="#e2553f" stroke-width="10" stroke-linecap="round"/><circle cx="320" cy="80" r="26" fill="#2f6fe0"/>`;
      case "letters": return `<text x="70" y="200" font-family="Fredoka,sans-serif" font-size="150" font-weight="700" fill="#e2553f">A</text><text x="190" y="215" font-family="Fredoka,sans-serif" font-size="120" font-weight="700" fill="#2f6fe0">b</text><text x="280" y="190" font-family="Fredoka,sans-serif" font-size="100" font-weight="700" fill="${INK}">c</text>`;
      case "mandala": return `<g transform="translate(200 150)">${[...Array(12)].map((_, i) => `<ellipse rx="22" ry="70" fill="none" stroke="${INK}" stroke-width="4" transform="rotate(${i * 30}) translate(0 -40)"/>`).join("")}<circle r="26" fill="#e2553f"/></g>`;
      case "pencil": return `<g transform="rotate(-30 200 150)"><rect x="90" y="125" width="200" height="50" rx="6" fill="#ffc83d"/><rect x="90" y="125" width="200" height="16" fill="#ffe48a"/><polygon points="290,125 340,150 290,175" fill="#f1d3a6"/><polygon points="325,143 340,150 325,157" fill="${INK}"/><rect x="70" y="125" width="24" height="50" rx="6" fill="#ff9c8a"/></g><path d="M80 250 q40 -30 80 0 t80 0 t80 0" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
      case "numbers": return `<text x="60" y="210" font-family="Fredoka,sans-serif" font-size="150" font-weight="700" fill="${w}">1</text><text x="150" y="210" font-family="Fredoka,sans-serif" font-size="150" font-weight="700" fill="#ffc83d">2</text><text x="250" y="210" font-family="Fredoka,sans-serif" font-size="150" font-weight="700" fill="${INK}">3</text><circle cx="88" cy="88" r="10" fill="#2f9a63"/>`;
      case "imagier": return `<g>${[["#e2553f", 70, 70], ["#2f6fe0", 170, 70], ["#2f9a63", 270, 70], ["#ffffff", 70, 165], ["#ffc83d", 170, 165], ["#ff9c8a", 270, 165]].map(([f, x, y]) => `<rect x="${x}" y="${y}" width="80" height="80" rx="14" fill="${f}" stroke="${INK}" stroke-width="4"/>`).join("")}</g><circle cx="110" cy="110" r="18" fill="#fff"/><polygon points="210,92 230,128 190,128" fill="#fff"/>`;
      case "school": return `<rect x="110" y="80" width="180" height="150" rx="10" fill="${w}" stroke="${INK}" stroke-width="5"/><polygon points="100,90 200,30 300,90" fill="#e2553f"/><rect x="180" y="170" width="40" height="60" fill="#2f6fe0"/><rect x="130" y="110" width="36" height="36" fill="#ffc83d"/><rect x="234" y="110" width="36" height="36" fill="#ffc83d"/><circle cx="330" cy="70" r="24" fill="#ffc83d"/>`;
      case "syllables": return `<rect x="50" y="100" width="130" height="100" rx="20" fill="#e2553f"/><rect x="220" y="100" width="130" height="100" rx="20" fill="#2f6fe0"/><text x="115" y="170" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="60" font-weight="700" fill="#fff">ma</text><text x="285" y="170" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="60" font-weight="700" fill="#fff">pa</text>`;
      case "fruit": return `<path d="M90 190 h220 l-24 70 h-172z" fill="#b8793a"/><path d="M90 190 h220" stroke="${INK}" stroke-width="6"/>${[[140, 170, "#e2553f"], [200, 160, "#2f9a63"], [260, 170, "#e2553f"], [170, 130, "#ffc83d"], [230, 130, "#e2553f"]].map(([x, y, f]) => `<circle cx="${x}" cy="${y}" r="30" fill="${f}"/><path d="M${x} ${y - 30} q6 -14 16 -16" stroke="${INK}" stroke-width="4" fill="none"/>`).join("")}`;
      case "dots": return `${[[60, 90, 2], [220, 90, 5]].map(([x, y, n]) => `<g transform="rotate(${x > 100 ? 8 : -8} ${x + 60} ${y + 70})"><rect x="${x}" y="${y}" width="120" height="150" rx="16" fill="#fff" stroke="${INK}" stroke-width="5"/><line x1="${x}" y1="${y + 75}" x2="${x + 120}" y2="${y + 75}" stroke="${INK}" stroke-width="4"/>${[...Array(n)].map((_, i) => `<circle cx="${x + 30 + (i % 3) * 30}" cy="${y + 105 + Math.floor(i / 3) * 26}" r="9" fill="${INK}"/>`).join("")}<circle cx="${x + 60}" cy="${y + 38}" r="22" fill="#e2553f"/></g>`).join("")}`;
      case "sound": return `<circle cx="150" cy="150" r="56" fill="${INK}"/><circle cx="150" cy="150" r="20" fill="#ffc83d"/>${[90, 130, 170].map(r => `<path d="M${150 + r} ${150 - r * .7} A ${r} ${r} 0 0 1 ${150 + r} ${150 + r * .7}" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/>`).join("")}`;
      case "tiles": return `${["M", "O", "T"].map((l, i) => `<g transform="rotate(${[-6, 4, -3][i]} ${110 + i * 90} 150)"><rect x="${70 + i * 90}" y="105" width="80" height="90" rx="12" fill="#fff" stroke="${INK}" stroke-width="5"/><text x="${110 + i * 90}" y="172" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="56" font-weight="700" fill="${INK}">${l}</text></g>`).join("")}<text x="330" y="110" font-family="Fredoka,sans-serif" font-size="70" font-weight="700" fill="#e2553f">?</text>`;
      case "shapes": return `<polygon points="110,80 170,200 50,200" fill="#e2553f"/><rect x="180" y="100" width="90" height="90" fill="#2f6fe0"/><polygon points="320,95 350,112 350,148 320,165 290,148 290,112" fill="${INK}"/><circle cx="210" cy="240" r="30" fill="#2f9a63"/>`;
      case "contrast": return `<rect width="400" height="300" fill="#fff"/>${[120, 90, 60, 30].map((r, i) => `<circle cx="140" cy="150" r="${r}" fill="${i % 2 ? "#fff" : "#111"}"/>`).join("")}${[...Array(6)].map((_, i) => `<rect x="260" y="${40 + i * 38}" width="100" height="19" fill="#111"/>`).join("")}`;
      case "fabric": return `<rect x="90" y="60" width="220" height="190" rx="24" fill="#fff" stroke="${INK}" stroke-width="5" stroke-dasharray="12 8"/><path d="M200 70 q-90 40 -60 170 q60 -40 60 -170z" fill="#2f9a63"/><circle cx="240" cy="150" r="22" fill="${INK}"/><circle cx="232" cy="144" r="6" fill="#fff"/><path d="M225 180 q15 12 30 0" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
      case "softdie": return `<rect x="110" y="60" width="180" height="180" rx="44" fill="#fff" stroke="${INK}" stroke-width="5"/>${[[160, 110], [240, 110], [200, 150], [160, 190], [240, 190]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="15" fill="#e2553f"/>`).join("")}<path d="M120 80 q-30 -20 -40 10" stroke="${INK}" stroke-width="4" fill="none"/>`;
      case "seasons": return `${[["#ff9c8a", 60, 60], ["#ffc83d", 210, 60], ["#e2553f", 60, 160], ["#2f6fe0", 210, 160]].map(([f, x, y]) => `<rect x="${x}" y="${y}" width="130" height="85" rx="12" fill="${f}" stroke="${INK}" stroke-width="4"/>`).join("")}<circle cx="125" cy="102" r="18" fill="#fff"/><circle cx="275" cy="102" r="24" fill="#fff"/><path d="M110 225 q15 -40 30 0z" fill="#ffc83d"/><path d="M275 180 v50 M255 205 h40 M260 190 l30 30 M290 190 l-30 30" stroke="#fff" stroke-width="5"/>`;
      case "stack": return `${[["#e2553f", 120, 220, 160], ["#ffc83d", 140, 180, 120], ["#2f9a63", 155, 140, 90], ["#2f6fe0", 170, 100, 60]].map(([f, x, y, w2]) => `<rect x="${x}" y="${y}" width="${w2}" height="40" rx="10" fill="${f}" stroke="${INK}" stroke-width="4"/>`).join("")}<circle cx="200" cy="80" r="20" fill="#ff9c8a" stroke="${INK}" stroke-width="4"/>`;
      default: return "";
    }
  }
  function cover(p, label = true) {
        return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration : ${esc(p.title)}">
      <rect width="400" height="300" fill="${p.color}"/>
      <circle cx="360" cy="270" r="90" fill="#fff" opacity=".22"/>
      ${motif(p.motif, p.color)}
    </svg>${label && p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ""}`;
  }

  /* ---------- Composants ---------- */
  const card = p => `<article class="card">
    <a class="cover" href="#produit-${p.id}" tabindex="-1" aria-hidden="true">${cover(p)}</a>
    <div class="body">
      <div class="tags">${p.own ? '<span class="tag own">Notre création</span>' : `<span class="tag">${esc(catLabel(p.cat))}</span>`}<span class="tag">${p.ages.map(ageLabel).join(" · ").replace(/ à /g, "-").replace(/ ans?/g, "") + " ans"}</span></div>
      <h3><a href="#produit-${p.id}">${esc(p.title)}</a></h3>
      <p class="muted" style="font-size:15px;margin:0">${esc(p.short)}</p>
      <div class="row"><span class="price">${eur(p.price)}</span><button class="btn primary small" data-add="${p.id}" aria-label="Ajouter ${esc(p.title)} au panier">Ajouter</button></div>
    </div></article>`;

  const catIcon = id => ({
    coloriage: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="14" fill="#ffc83d"/><path d="M12 34 L30 12 L36 18 L18 40 L11 41z" fill="#fff" stroke="${INK}" stroke-width="2.5"/></svg>`,
    apprentissage: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="14" fill="#2f6fe0"/><text x="24" y="33" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="22" fill="#fff">Aa</text></svg>`,
    jeux: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="14" fill="#2f9a63"/><rect x="12" y="12" width="24" height="24" rx="6" fill="#fff"/><circle cx="19" cy="19" r="3" fill="${INK}"/><circle cx="29" cy="29" r="3" fill="${INK}"/><circle cx="24" cy="24" r="3" fill="${INK}"/></svg>`,
    creations: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="14" fill="#e2553f"/><path d="M24 36 C10 26 12 14 20 14 c2 0 4 2 4 4 c0 -2 2 -4 4 -4 c8 0 10 12 -4 22z" fill="#fff"/></svg>`
  })[id];

  const heroArt = `<svg viewBox="0 0 600 500" role="img" aria-label="Des livres empilés, un dé, des crayons et des cubes en bois">
    <ellipse cx="300" cy="455" rx="260" ry="26" fill="#241b35" opacity=".12"/>
    <rect x="70" y="360" width="300" height="70" rx="12" fill="#2f6fe0"/><rect x="70" y="360" width="300" height="14" fill="#6d9cff"/><rect x="80" y="374" width="280" height="10" fill="#fff" opacity=".8"/>
    <rect x="95" y="292" width="260" height="68" rx="12" fill="#e2553f"/><rect x="95" y="292" width="260" height="14" fill="#ff8a76"/><rect x="105" y="306" width="240" height="8" fill="#fff" opacity=".8"/>
    <rect x="85" y="232" width="250" height="60" rx="12" fill="#2f9a63"/><rect x="85" y="232" width="250" height="12" fill="#55c88b"/>
    <text x="210" y="273" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="26" font-weight="700" fill="#fff">ABC</text>
    <g class="die"><rect x="390" y="300" width="130" height="130" rx="28" fill="#fff" stroke="#241b35" stroke-width="6"/>
      <circle cx="425" cy="335" r="11" fill="#241b35"/><circle cx="455" cy="365" r="11" fill="#e2553f"/><circle cx="485" cy="395" r="11" fill="#241b35"/></g>
    <g transform="rotate(-18 220 160)"><rect x="120" y="150" width="210" height="30" rx="6" fill="#e2553f"/><polygon points="330,150 368,165 330,180" fill="#f1d3a6"/><polygon points="356,160 368,165 356,170" fill="#e2553f"/></g>
    <g transform="rotate(-8 260 200)"><rect x="150" y="190" width="200" height="30" rx="6" fill="#2f6fe0"/><polygon points="350,190 388,205 350,220" fill="#f1d3a6"/><polygon points="376,200 388,205 376,210" fill="#2f6fe0"/></g>
    <rect x="420" y="220" width="70" height="70" rx="10" fill="#ff9c8a" stroke="#241b35" stroke-width="5"/>
    <text x="455" y="270" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="42" font-weight="700" fill="#241b35">G</text>
    <rect x="440" y="150" width="60" height="60" rx="10" fill="#fff" stroke="#241b35" stroke-width="5" transform="rotate(10 470 180)"/>
    <text x="470" y="194" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="36" font-weight="700" fill="#2f6fe0" transform="rotate(10 470 180)">d</text>
    <path d="M70 140 q30 -50 70 -10 t70 -20" fill="none" stroke="#241b35" stroke-width="7" stroke-linecap="round"/>
    <circle cx="520" cy="90" r="34" fill="#fff"/><path d="M500 92 q20 18 40 0" stroke="#241b35" stroke-width="5" fill="none" stroke-linecap="round"/>
  </svg>`;

  /* ---------- Pages ---------- */
  function home() {
    const best = P.filter(p => p.badge && !p.own).slice(0, 4);
    const own = P.filter(p => p.own).slice(0, 4);
    return `
    <section class="hero"><div class="wrap">
      <div>
        <h1>Des livres et des jeux choisis par une institutrice</h1>
        <p class="lead">Coloriages, cahiers pour apprendre et jeux de société de 0 à 8 ans, triés par âge, plus nos propres jeux d'éveil pour les tout-petits.</p>
        <div class="btns"><a class="btn dark" href="#catalogue">Voir le catalogue</a><a class="btn ghost" href="#nos-jeux">Découvrir nos jeux</a></div>
        <div class="facts"><span><i></i>Livraison en Belgique en 48 h</span><span><i></i>Offerte dès ${SHIP_FREE} €</span><span><i></i>Jouets conformes CE</span></div>
      </div>
      <div class="hero-art">${heroArt}</div>
    </div></section>

    <section class="band"><div class="wrap">
      <h2>Choisir par âge</h2>
      <p class="lead">Chaque article est classé selon l'âge auquel il sert vraiment, pas seulement celui de la boîte.</p>
      <div class="ages">${AGES.map(a => `<a class="age ${a.cls}" href="#catalogue?age=${a.id}"><small>${a.hint}</small><b>${a.label}</b><span>${P.filter(p => p.ages.includes(a.id)).length} articles</span></a>`).join("")}</div>
    </div></section>

    <section class="band" style="padding-top:0"><div class="wrap">
      <div class="cats">${CATS.map(c => `<a class="cat" href="#catalogue?cat=${c.id}">${catIcon(c.id)}<span>${c.label}<br><small class="muted">${P.filter(p => p.cat === c.id).length} articles</small></span></a>`).join("")}</div>
    </div></section>

    <section class="band" style="padding-top:0"><div class="wrap">
      <div class="toolbar"><h2 style="margin:0">Nos coups de cœur</h2><a href="#catalogue">Tout voir</a></div>
      <div class="grid">${best.map(card).join("")}</div>
    </div></section>

    <section class="band green"><div class="wrap split">
      <div>
        <h2>Nos jeux, pensés pour les tout-petits</h2>
        <p class="lead">Des cartes à contrastes pour les premiers regards, un livre en tissu, un dé câlin, un mémo en bois. Testés en classe, fabriqués en Europe, conformes à la norme EN 71.</p>
        <a class="btn primary" href="#nos-jeux">Découvrir la gamme</a>
      </div>
      <div class="grid" style="grid-template-columns:repeat(2,minmax(0,1fr))">${own.map(p => `<a class="card" href="#produit-${p.id}" style="text-decoration:none;color:inherit"><span class="cover">${cover(p, false)}</span><span class="body"><b>${esc(p.title)}</b><span class="muted" style="font-size:14px">${p.ages.map(ageLabel).join(", ")}</span></span></a>`).join("")}</div>
    </div></section>

    <section class="band"><div class="wrap split">
      <div class="panel sunsoft">
        <p class="quote">« En classe, je vois chaque jour quels jeux font vraiment progresser les enfants. Ce sont ceux-là que nous vendons. »</p>
        <p class="muted" style="margin:0">L'institutrice de l'équipe, maternelle et 1re-2e primaire</p>
      </div>
      <div>
        <h2>Pour les enseignants aussi</h2>
        <ul class="steps">
          <li><b>1</b><span><strong>Packs classe</strong> : jeux en plusieurs exemplaires, fiches d'exploitation incluses.</span></li>
          <li><b>2</b><span><strong>Facture au nom de l'école</strong> et devis en 24 h pour les commandes groupées.</span></li>
          <li><b>3</b><span><strong>Chaque fiche indique les compétences travaillées</strong>, alignées sur les référentiels de la FWB.</span></li>
        </ul>
        <p style="margin-top:18px"><a class="btn ghost" href="#contact">Demander un devis école</a></p>
      </div>
    </div></section>

    <section class="band blue"><div class="wrap reassure">
      ${[["Livraison 48 h", "bpost ou point relais, offerte dès " + SHIP_FREE + " €", "#2f6fe0"], ["14 jours pour changer d'avis", "Retour simple, remboursement sous 14 jours", "#2f9a63"], ["Paiement Bancontact", "Aussi Visa, Mastercard, Payconiq", "#e2553f"], ["Jouets conformes CE", "Âge, avertissements et fabricant sur chaque fiche", "#ffc83d"]].map(([t, s, c]) => `<div><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="${c}"/><path d="M12 20 l6 6 l11 -12" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></svg><p style="margin:0"><b>${t}</b><span>${s}</span></p></div>`).join("")}
    </div></section>`;
  }

  function catalogue(q) {
    const state = { age: q.get("age") ? [q.get("age")] : [], cat: q.get("cat") ? [q.get("cat")] : [], max: 40, sort: "pop", text: "" };
    setTimeout(() => {
      const f = document.getElementById("filters");
      const draw = () => {
        let list = P.filter(p => (!state.age.length || p.ages.some(a => state.age.includes(a))) && (!state.cat.length || state.cat.includes(p.cat)) && p.price <= state.max && (!state.text || (p.title + " " + p.short).toLowerCase().includes(state.text)));
        if (state.sort === "asc") list.sort((a, b) => a.price - b.price);
        if (state.sort === "desc") list.sort((a, b) => b.price - a.price);
        if (state.sort === "az") list.sort((a, b) => a.title.localeCompare(b.title, "fr"));
        document.getElementById("res").innerHTML = list.length ? list.map(card).join("") : `<div class="empty" style="grid-column:1/-1"><h3>Aucun article ne correspond</h3><p class="muted">Essayez d'élargir l'âge ou le budget.</p><button class="btn ghost small" id="reset2">Effacer les filtres</button></div>`;
        document.getElementById("nres").textContent = list.length + (list.length > 1 ? " articles" : " article");
        document.getElementById("maxv").textContent = eur(state.max);
        const r2 = document.getElementById("reset2"); if (r2) r2.onclick = reset;
      };
      const reset = () => { state.age = []; state.cat = []; state.max = 40; state.text = ""; f.querySelectorAll("input[type=checkbox]").forEach(i => i.checked = false); f.querySelector("#price").value = 40; f.querySelector("#q").value = ""; draw(); };
      f.addEventListener("input", e => {
        const t = e.target;
        if (t.name === "age" || t.name === "cat") state[t.name] = [...f.querySelectorAll(`input[name=${t.name}]:checked`)].map(i => i.value);
        if (t.id === "price") state.max = +t.value;
        if (t.id === "q") state.text = t.value.trim().toLowerCase();
        draw();
      });
      document.getElementById("sort").onchange = e => { state.sort = e.target.value; draw(); };
      document.getElementById("reset").onclick = reset;
      document.getElementById("ftoggle").onclick = e => { const o = f.classList.toggle("open"); e.currentTarget.setAttribute("aria-expanded", o); };
      draw();
    });
    return `<section class="band"><div class="wrap">
      <h1>Catalogue</h1>
      <p class="lead">${P.length} articles de 0 à 8 ans. Filtrez par âge, par type et par budget.</p>
      <div class="cat-layout">
        <form class="filters" id="filters" aria-label="Filtres" onsubmit="return false">
          <div><label for="q">Rechercher</label><input type="search" id="q" placeholder="Mémo, lettres, bois..."></div>
          <fieldset><legend>Âge</legend>${AGES.map(a => `<label class="check"><input type="checkbox" name="age" value="${a.id}" ${state.age.includes(a.id) ? "checked" : ""}>${a.label}<span class="n">${P.filter(p => p.ages.includes(a.id)).length}</span></label>`).join("")}</fieldset>
          <fieldset><legend>Type</legend>${CATS.map(c => `<label class="check"><input type="checkbox" name="cat" value="${c.id}" ${state.cat.includes(c.id) ? "checked" : ""}>${c.label}<span class="n">${P.filter(p => p.cat === c.id).length}</span></label>`).join("")}</fieldset>
          <div><label for="price">Budget maximum : <span id="maxv"></span></label><input type="range" id="price" min="5" max="40" step="1" value="40"></div>
          <button type="button" class="btn ghost small" id="reset">Effacer les filtres</button>
        </form>
        <div>
          <div class="toolbar">
            <button class="btn ghost small filter-toggle" id="ftoggle" aria-controls="filters" aria-expanded="false">Filtres</button>
            <p id="nres" class="muted" style="margin:0" aria-live="polite"></p>
            <label class="sr" for="sort">Trier</label>
            <select id="sort"><option value="pop">Popularité</option><option value="asc">Prix croissant</option><option value="desc">Prix décroissant</option><option value="az">De A à Z</option></select>
          </div>
          <div class="grid" id="res"></div>
        </div>
      </div>
    </div></section>`;
  }

  function product(id) {
    const p = byId(id);
    if (!p) return notFound();
    let qty = 1;
    setTimeout(() => {
      const out = document.getElementById("qv");
      document.getElementById("minus").onclick = () => { qty = Math.max(1, qty - 1); out.textContent = qty; };
      document.getElementById("plus").onclick = () => { qty = Math.min(20, qty + 1); out.textContent = qty; };
      document.getElementById("addp").onclick = () => addToCart(p.id, qty);
    });
    const related = P.filter(x => x.id !== p.id && x.ages.some(a => p.ages.includes(a))).slice(0, 4);
    const isToy = p.vat === 21;
    return `<section class="band"><div class="wrap">
      <nav class="crumbs" aria-label="Fil d'Ariane"><a href="#accueil">Accueil</a> / <a href="#catalogue?cat=${p.cat}">${esc(catLabel(p.cat))}</a> / <span aria-current="page">${esc(p.title)}</span></nav>
      <div class="pdp">
        <div class="cover">${cover(p)}</div>
        <div>
          <div class="tags" style="margin-bottom:10px">${p.own ? '<span class="tag own">Notre création</span>' : ""}${p.ages.map(a => `<span class="tag">${ageLabel(a)}</span>`).join("")}</div>
          <h1 style="font-size:clamp(32px,4vw,48px)">${esc(p.title)}</h1>
          <p class="lead">${esc(p.short)}</p>
          <p class="price" style="margin:0">${eur(p.price)}</p>
          <p class="vat">TVA ${p.vat} % comprise. ${p.price >= SHIP_FREE ? "Livraison offerte." : "Livraison offerte dès " + SHIP_FREE + " €."}</p>
          <div class="btns" style="align-items:center;margin:18px 0">
            <div class="qty" role="group" aria-label="Quantité"><button id="minus" aria-label="Retirer un">−</button><span id="qv" aria-live="polite">1</span><button id="plus" aria-label="Ajouter un">+</button></div>
            <button class="btn primary" id="addp">Ajouter au panier</button>
          </div>
          <dl class="specs">
            <div><dt>Âge</dt><dd>${p.ages.map(ageLabel).join(", ")}</dd></div>
            <div><dt>Joueurs</dt><dd>${esc(p.players)}</dd></div>
            <div><dt>Durée</dt><dd>${esc(p.time)}</dd></div>
            <div><dt>Format</dt><dd>${esc(p.format)}</dd></div>
          </dl>
          <details open><summary>Description</summary><p style="margin-top:10px">${esc(p.desc)}</p></details>
          <details open><summary>Ce que l'enfant apprend</summary><div class="skills">${p.skills.map(s => `<span>${esc(s)}</span>`).join("")}</div></details>
          <details><summary>Sécurité et conformité</summary>
            ${isToy ? `<div class="warn"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3 L30 28 H2z" fill="#ffc83d" stroke="#241b35" stroke-width="2"/><rect x="15" y="11" width="2.5" height="9" fill="#241b35"/><circle cx="16.2" cy="23.5" r="1.6" fill="#241b35"/></svg><span>${esc(p.warn || "Attention : ne convient pas aux enfants de moins de 36 mois. Petits éléments, risque d'étouffement.")}</span></div>
            <p style="margin-top:12px;font-size:15px">Marquage CE · Norme EN 71-1, 2 et 3 · Lot indiqué sur la boîte.<br>${p.own ? "Fabricant : Gribouille & Dé SRL (exemple), Bruxelles, Belgique · contact@exemple.be" : "Fabricant et importateur UE indiqués sur l'emballage et sur demande."}</p>` : `<p style="margin-top:10px;font-size:15px">Livre imprimé en Europe sur papier certifié FSC. Encres végétales.</p>`}
          </details>
          <details><summary>Livraison et retours</summary><p style="margin-top:10px;font-size:15px">Expédié sous 24 h ouvrées. bpost à domicile (4,95 €) ou point relais (3,95 €), offert dès ${SHIP_FREE} €. Vous disposez de 14 jours pour retourner un article non ouvert.</p></details>
        </div>
      </div>
      <h2 style="margin-top:56px">Pour le même âge</h2>
      <div class="grid">${related.map(card).join("")}</div>
    </div></section>`;
  }

  function ourGames() {
    const own = P.filter(p => p.own);
    return `<section class="band green"><div class="wrap split">
      <div><h1>Nos jeux d'éveil</h1><p class="lead">Une institutrice et un passionné de jeux créent ensemble des jeux simples pour les bébés et les petits de 1 à 3 ans, testés avec des familles et des classes de maternelle avant d'être produits.</p><a class="btn primary" href="#catalogue?cat=creations">Voir les ${own.length} jeux</a></div>
      <div class="own-art">${cover(own[0], false)}</div>
    </div></section>
    <section class="band"><div class="wrap">
      <h2>Comment naît un jeu</h2>
      <div class="timeline">
        <div><h3>L'idée en classe</h3><p class="muted" style="margin:0">Un besoin observé : suivre du regard, attendre son tour, nommer les couleurs.</p></div>
        <div><h3>Le prototype</h3><p class="muted" style="margin:0">Carton, feutrine, ciseaux. Testé avec une dizaine d'enfants et leurs parents.</p></div>
        <div><h3>La sécurité</h3><p class="muted" style="margin:0">Tests EN 71 en laboratoire, dossier technique, marquage CE avant toute vente.</p></div>
        <div><h3>La production</h3><p class="muted" style="margin:0">Petites séries en Europe, bois FSC, coton bio, emballages sans plastique.</p></div>
      </div>
    </div></section>
    <section class="band" style="padding-top:0"><div class="wrap own-list">
      ${own.map(p => `<article class="own">
        <div class="own-art">${cover(p)}</div>
        <div><div class="tags" style="margin-bottom:8px">${p.ages.map(a => `<span class="tag">${ageLabel(a)}</span>`).join("")}</div>
        <h2>${esc(p.title)}</h2><p>${esc(p.desc)}</p>
        <div class="skills" style="margin-bottom:18px">${p.skills.map(s => `<span>${esc(s)}</span>`).join("")}</div>
        <div class="btns" style="align-items:center"><span class="price">${eur(p.price)}</span><button class="btn primary" data-add="${p.id}">Ajouter au panier</button><a href="#produit-${p.id}">Voir la fiche</a></div></div>
      </article>`).join("")}
    </div></section>`;
  }

  function about() {
    return `<section class="band sunsoft"><div class="wrap split">
      <div><h1>Une institutrice et un étudiant en marketing</h1>
      <p class="lead">Elle enseigne en maternelle et en 1re-2e primaire. Lui étudie le marketing et ne sort jamais sans un jeu de cartes. Ensemble, ils ont voulu une boutique où chaque article a été choisi pour ce qu'il apporte vraiment à l'enfant.</p></div>
      <div class="hero-art" style="aspect-ratio:6/5">${heroArt}</div>
    </div></section>
    <section class="band"><div class="wrap">
      <h2>Nos engagements</h2>
      <div class="reassure">
        ${[["Choisis par une pro de l'enfance", "Chaque produit est testé en situation, avec l'âge réel d'utilisation."], ["Sécurité d'abord", "Uniquement des jouets marqués CE, fabricant identifié, avertissements visibles."], ["Moins de plastique", "Bois FSC, carton recyclé, emballages sans film quand c'est possible."], ["Commerce de proximité", "Expédié depuis la Belgique, service client en français et en néerlandais."]].map(([t, s], i) => `<div><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="${["#e2553f", "#ffc83d", "#2f9a63", "#2f6fe0"][i]}"/><text x="20" y="27" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="20" fill="#fff">${i + 1}</text></svg><p style="margin:0"><b>${t}</b><span>${s}</span></p></div>`).join("")}
      </div>
    </div></section>`;
  }

  function contact() {
    setTimeout(() => {
      const f = document.getElementById("cform");
      f.addEventListener("submit", e => {
        e.preventDefault();
        let ok = true;
        f.querySelectorAll("[required]").forEach(el => {
          const bad = el.type === "checkbox" ? !el.checked : !el.value.trim() || (el.type === "email" && !/^\S+@\S+\.\S+$/.test(el.value));
          el.setAttribute("aria-invalid", bad);
          const m = document.getElementById(el.id + "-err"); if (m) m.hidden = !bad;
          if (bad && ok) { el.focus(); ok = false; }
        });
        if (ok) f.outerHTML = `<div class="ok" role="status" tabindex="-1" id="okmsg"><h2>Merci, votre message est prêt</h2><p style="margin:0">Ceci est une maquette : rien n'a été envoyé. Sur le site réel, ce formulaire sera relié à un service d'envoi (Formspree, Netlify Forms ou la messagerie de votre plateforme).</p></div>`, document.getElementById("okmsg").focus();
      });
    });
    const field = (id, label, type = "text", extra = "") => `<div><label for="${id}">${label}</label><input id="${id}" name="${id}" type="${type}" required ${extra}><p class="err" id="${id}-err" hidden>Merci de compléter ce champ${type === "email" ? " avec une adresse valide" : ""}.</p></div>`;
    return `<section class="band"><div class="wrap split" style="align-items:start">
      <div><h1>Nous écrire</h1><p class="lead">Une question sur l'âge d'un jeu, une commande pour l'école, une idée de jeu ? Réponse sous 24 h ouvrées.</p>
        <div class="panel" style="margin-top:20px"><p><b>E-mail</b><br>bonjour@exemple.be</p><p><b>Téléphone</b><br>+32 2 000 00 00 (du lundi au vendredi, 9 h à 17 h)</p><p style="margin:0"><b>Adresse</b><br>Retrait possible sur rendez-vous à Bruxelles</p></div>
        <p class="muted" style="font-size:14px;margin-top:12px">Coordonnées d'exemple.</p></div>
      <form class="form panel" id="cform" novalidate>
        <div class="two">${field("nom", "Nom")}${field("email", "E-mail", "email", 'autocomplete="email"')}</div>
        <div><label for="sujet">Sujet</label><select id="sujet" name="sujet"><option>Question sur un produit</option><option>Commande école ou crèche</option><option>Suivi de commande</option><option>Autre</option></select></div>
        <div><label for="msg">Message</label><textarea id="msg" name="msg" rows="6" required></textarea><p class="err" id="msg-err" hidden>Merci d'écrire votre message.</p></div>
        <label class="consent"><input type="checkbox" id="rgpd" required><span>J'accepte que mes données soient utilisées pour répondre à ma demande, conformément à la politique de confidentialité.</span></label>
        <p class="err" id="rgpd-err" hidden>Votre accord est nécessaire pour vous répondre.</p>
        <button class="btn primary" type="submit">Envoyer</button>
      </form>
    </div></section>`;
  }

  function cartPage() {
    const ship = { home: 4.95, relay: 3.95 };
    let mode = "home";
    const render = () => {
      const lines = Object.entries(cart).filter(([id, q]) => byId(id) && q > 0);
      const el = document.getElementById("cartbox");
      if (!lines.length) { el.innerHTML = `<div class="empty"><h2>Votre panier est vide</h2><p class="muted">Commencez par choisir un âge.</p><a class="btn primary" href="#catalogue">Voir le catalogue</a></div>`; return; }
      const sub = lines.reduce((s, [id, q]) => s + byId(id).price * q, 0);
      const fee = sub >= SHIP_FREE ? 0 : ship[mode];
      const vat = r => lines.filter(([id]) => byId(id).vat === r).reduce((s, [id, q]) => { const t = byId(id).price * q; return s + t - t / (1 + r / 100); }, 0);
      const pct = Math.min(100, sub / SHIP_FREE * 100);
      el.innerHTML = `<div class="cart"><div>${lines.map(([id, q]) => { const p = byId(id); return `<div class="line"><a class="cover" href="#produit-${id}" aria-hidden="true" tabindex="-1">${cover(p, false)}</a><div><h3><a href="#produit-${id}" style="color:inherit">${esc(p.title)}</a></h3><span class="muted" style="font-size:15px">${eur(p.price)} · TVA ${p.vat} %</span></div><div class="end"><div class="qty" role="group" aria-label="Quantité pour ${esc(p.title)}"><button data-dec="${id}" aria-label="Retirer un">−</button><span>${q}</span><button data-inc="${id}" aria-label="Ajouter un">+</button></div><b>${eur(p.price * q)}</b><button class="link" data-del="${id}">Retirer</button></div></div>`; }).join("")}</div>
        <aside class="summary panel" aria-label="Récapitulatif">
          <h2 style="font-size:26px">Récapitulatif</h2>
          <p style="margin:0;font-weight:700">${sub >= SHIP_FREE ? "Livraison offerte" : "Plus que " + eur(SHIP_FREE - sub) + " pour la livraison offerte"}</p>
          <div class="progress" aria-hidden="true"><i style="width:${pct}%"></i></div>
          <fieldset style="margin:14px 0"><legend class="sr">Mode de livraison</legend>
            <label class="radio"><input type="radio" name="ship" value="home" ${mode === "home" ? "checked" : ""}><span><b>bpost à domicile</b><br><small class="muted">1 à 2 jours ouvrés</small></span><b>${sub >= SHIP_FREE ? "0 €" : eur(ship.home)}</b></label>
            <label class="radio"><input type="radio" name="ship" value="relay" ${mode === "relay" ? "checked" : ""}><span><b>Point relais</b><br><small class="muted">2 à 3 jours ouvrés</small></span><b>${sub >= SHIP_FREE ? "0 €" : eur(ship.relay)}</b></label>
          </fieldset>
          <div class="sumrow"><span>Sous-total</span><span>${eur(sub)}</span></div>
          <div class="sumrow"><span>Livraison</span><span>${fee ? eur(fee) : "Offerte"}</span></div>
          <div class="sumrow total"><span>Total TTC</span><span>${eur(sub + fee)}</span></div>
          <p class="muted" style="font-size:14px">Dont TVA 6 % : ${eur(vat(6))} · TVA 21 % : ${eur(vat(21) + (fee - fee / 1.21))}</p>
          <button class="btn primary" style="width:100%" id="pay">Commander</button>
          <p class="muted" style="font-size:14px;text-align:center;margin:10px 0 0">Bancontact · Visa · Mastercard · Payconiq</p>
        </aside></div>`;
      el.querySelectorAll("input[name=ship]").forEach(r => r.onchange = () => { mode = r.value; render(); });
      el.querySelector("#pay").onclick = () => { el.innerHTML = `<div class="ok" role="status" tabindex="-1" id="paid"><h2>Merci ! (paiement simulé)</h2><p>Sur le site réel, ce bouton ouvrira le paiement sécurisé (Mollie ou Stripe, avec Bancontact). Aucun paiement n'a été effectué.</p><button class="btn ghost" id="again">Revenir au panier</button></div>`; document.getElementById("paid").focus(); document.getElementById("again").onclick = render; };
    };
    setTimeout(() => {
      render();
      document.getElementById("cartbox").addEventListener("click", e => {
        const b = e.target.closest("button"); if (!b) return;
        if (b.dataset.inc) cart[b.dataset.inc]++;
        else if (b.dataset.dec) cart[b.dataset.dec] = Math.max(0, cart[b.dataset.dec] - 1);
        else if (b.dataset.del) cart[b.dataset.del] = 0;
        else return;
        Object.keys(cart).forEach(k => { if (!cart[k]) delete cart[k]; });
        saveCart(); render();
      });
    });
    return `<section class="band"><div class="wrap"><h1>Mon panier</h1><p class="muted">Panier de démonstration : deux articles y sont placés d'office.</p><div id="cartbox"></div></div></section>`;
  }

  function notFound() {
    return `<section class="band"><div class="wrap empty"><h1>Page introuvable</h1><p class="muted">Ce lien ne mène nulle part.</p><a class="btn primary" href="#accueil">Retour à l'accueil</a></div></section>`;
  }

  const legal = { "mentions": "Mentions légales", "cgv": "Conditions générales de vente", "confidentialite": "Politique de confidentialité", "retours": "Livraison et retours" };
  function legalPage(k) {
    return `<section class="band"><div class="wrap" style="max-width:760px"><h1>${legal[k]}</h1><p class="lead">Page à compléter avant la mise en ligne.</p><p>Elle devra contenir : identité de l'entreprise (dénomination, adresse, numéro BCE, numéro de TVA, e-mail), conditions de vente, prix TTC, modalités de livraison, droit de rétractation de 14 jours et son formulaire type, garantie légale de 2 ans, traitement des données personnelles (RGPD) et cookies.</p><a href="#accueil">Retour à l'accueil</a></div></section>`;
  }

  /* ---------- Routeur ---------- */
  const routes = { accueil: home, catalogue, "nos-jeux": ourGames, "a-propos": about, contact, panier: cartPage };
  const titles = { accueil: "Accueil", catalogue: "Catalogue", "nos-jeux": "Nos jeux", "a-propos": "À propos", contact: "Contact", panier: "Panier" };
  function route() {
    const raw = decodeURIComponent(location.hash.slice(1)) || "accueil";
    const [name, qs] = raw.split("?");
    const q = new URLSearchParams(qs || "");
    let html, title, nav = name;
    if (name.startsWith("produit-")) { const p = byId(name.slice(8)); html = product(name.slice(8)); title = p ? p.title : "Introuvable"; nav = "catalogue"; }
    else if (legal[name]) { html = legalPage(name); title = legal[name]; }
    else if (routes[name]) { html = routes[name](q); title = titles[name]; }
    else { html = notFound(); title = "Introuvable"; }
    app.innerHTML = html;
    document.title = title + " · Gribouille & Dé";
    document.querySelectorAll(".nav a").forEach(a => a.getAttribute("href") === "#" + nav ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
    document.querySelector(".nav").classList.remove("open");
    document.getElementById("menu").setAttribute("aria-expanded", "false");
    window.scrollTo(0, 0);
    if (location.hash && location.hash !== "#accueil") app.focus({ preventScroll: true });
  }

  document.addEventListener("click", e => {
    const b = e.target.closest("[data-add]");
    if (b) { e.preventDefault(); addToCart(b.dataset.add); }
  });
  document.getElementById("menu").addEventListener("click", e => {
    const o = document.querySelector(".nav").classList.toggle("open");
    e.currentTarget.setAttribute("aria-expanded", o);
  });
  document.getElementById("newsform").addEventListener("submit", e => {
    e.preventDefault();
    const i = e.target.querySelector("input");
    if (!/^\S+@\S+\.\S+$/.test(i.value)) { i.setAttribute("aria-invalid", "true"); toast("Adresse e-mail invalide"); return; }
    i.value = ""; i.removeAttribute("aria-invalid"); toast("Inscription simulée : rien n'a été envoyé");
  });
  document.getElementById("year").textContent = new Date().getFullYear();
  window.addEventListener("hashchange", route);
  updateCount();
  route();
}
