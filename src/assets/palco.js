// Mapa de palco: uma folha A4 em SVG que se edita na tela, imprime e vira imagem.
{
  const BASE = new URL(".", document.currentScript.src);
  const $ = (id) => document.getElementById(id);
  const folha = $("folha"), raiz = $("palco");
  const L = 760, A = 670, X0 = 20, Y0 = 136, R = 44; // palco dentro da folha
  const MICS = [
    ["fio", "Sem fio", "#3b7fc6"],
    ["voz", "Pedestal de voz", "#eb6390"],
    ["perc", "Pedestal de percussão", "#43ae4e"],
  ];
  const p = (nome, x, y, mics = "") => ({ nome, x, y, mics: mics ? mics.split(" ") : [] });
  const MODELOS = {
    reisado: () => [
      p("Mestre", 310, 100, "fio"), p("Rei", 450, 100, "fio"), p("Rainha", 310, 215), p("Mateus", 450, 215),
      p("Embaixador", 100, 80), p("Embaixador", 660, 80),
      ...[175, 270, 365, 460].flatMap((y) => [p("Guerreiro", 100, y), p("Guerreiro", 660, y)]),
      p("Caixeiro", 100, 600, "voz perc"), p("Zabumbeiro", 240, 600, "voz perc"),
      p("Tamborzeiro", 380, 600, "voz perc"), p("Tamborzeiro", 520, 600, "voz perc"), p("Tamborzeiro", 660, 600, "voz perc"),
    ],
    cabacal: () => [
      p("Pífano 1", 100, 300, "voz"), p("Pífano 2", 240, 300, "voz"),
      p("Zabumba", 380, 300, "voz perc"), p("Caixa", 520, 300, "voz perc"), p("Prato", 660, 300, "voz perc"),
    ],
  };
  const PAPEIS = {
    reisado: ["Mestre", "Contramestre", "Rei", "Rainha", "Mateus", "Catirina", "Embaixador", "Guerreiro", "Caixeiro", "Zabumbeiro", "Tamborzeiro"],
    cabacal: ["Pífano", "Zabumba", "Caixa", "Prato"],
  };
  const PADRAO = { "Mestre": "fio", "Rei": "fio", "Caixeiro": "voz perc", "Zabumbeiro": "voz perc", "Tamborzeiro": "voz perc", "Pífano": "voz", "Zabumba": "voz perc", "Caixa": "voz perc", "Prato": "voz perc" };
  const CAMPOS = ["evento", "quando", "onde", "obs"];
  const novo = (modelo) => ({ modelo, evento: "", quando: "", onde: "", obs: "", virado: false, gente: MODELOS[modelo]() });

  // Só aceita o que tem a forma esperada: o mapa pode vir de um link.
  const texto = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
  const entre = (v, a, b) => Math.min(b, Math.max(a, Math.round(Number(v) / 10) * 10 || 0));
  const limpar = (s) => {
    if (!s || !Object.hasOwn(MODELOS, s.modelo) || !Array.isArray(s.gente)) return null;
    return {
      modelo: s.modelo, evento: texto(s.evento, 60), quando: texto(s.quando, 50), onde: texto(s.onde, 70), obs: texto(s.obs, 260), virado: !!s.virado,
      gente: s.gente.slice(0, 40).map((g) => ({
        nome: texto(g?.nome, 22), x: entre(g?.x, R, L - R), y: entre(g?.y, R, A - R),
        mics: MICS.map((m) => m[0]).filter((m) => Array.isArray(g?.mics) && g.mics.includes(m)),
      })),
    };
  };
  // Primeira formação da banda, em duas filas: quem a guardou sem mexer passa para a fila única.
  const ANTIGA = "280,200 480,200 180,430 380,430 580,430";
  const guardado = (modelo) => {
    try {
      const s = limpar(JSON.parse(localStorage.getItem("palco-" + modelo)));
      if (s && modelo === "cabacal" && s.gente.map((g) => g.x + "," + g.y).join(" ") === ANTIGA)
        MODELOS.cabacal().forEach((g, i) => { s.gente[i].x = g.x; s.gente[i].y = g.y; });
      return s;
    } catch { return null; }
  };
  const guardar = () => { try { localStorage.setItem("palco-" + e.modelo, JSON.stringify(e)); localStorage.setItem("palco-ultimo", e.modelo); } catch {} };
  const doLink = () => {
    try {
      const b = location.hash.match(/^#m=([\w-]+)$/)[1].replace(/-/g, "+").replace(/_/g, "/");
      return limpar(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b), (c) => c.charCodeAt(0)))));
    } catch { return null; }
  };
  let ultimo = "reisado";
  try { if (localStorage.getItem("palco-ultimo") === "cabacal") ultimo = "cabacal"; } catch {}
  let e = doLink() || guardado(ultimo) || novo(ultimo);
  let passos = [], ativo = -1, letreiro = "";
  const lembrar = () => { passos.push(JSON.stringify(e)); if (passos.length > 60) passos.shift(); $("desfazer").disabled = false; };
  const avisar = (t) => { $("aviso").textContent = t; };

  // ---------- desenho ----------
  const el = (pai, nome, at, txt) => {
    const n = document.createElementNS("http://www.w3.org/2000/svg", nome);
    for (const k in at) n.setAttribute(k, at[k]);
    if (txt !== undefined) n.textContent = txt;
    pai.append(n);
    return n;
  };
  const TX = { "font-family": "'Alegreya Sans','Trebuchet MS',sans-serif", fill: "#0a0a0a" };
  const TI = { "font-family": "'Londrina Solid',Impact,sans-serif", "font-weight": 900, fill: "#0a0a0a" };
  // Forma e cor diferentes, para funcionar também em impressão preto e branco.
  const mic = (pai, tipo, x, y) => {
    const at = { fill: MICS.find((m) => m[0] === tipo)[2], stroke: "#0a0a0a", "stroke-width": 2.5, "stroke-linejoin": "round" };
    if (tipo === "fio") el(pai, "circle", { cx: x, cy: y, r: 8.5, ...at });
    if (tipo === "voz") el(pai, "rect", { x: x - 8, y: y - 8, width: 16, height: 16, ...at });
    if (tipo === "perc") el(pai, "path", { d: `M${x} ${y - 10}L${x + 10} ${y + 8}H${x - 10}Z`, ...at });
  };
  // Numera quem repete o nome e usa microfone: "Tamborzeiro 2".
  const rotulos = () => {
    const conta = {}, vez = {};
    e.gente.forEach((g) => { if (g.mics.length) conta[g.nome] = (conta[g.nome] || 0) + 1; });
    return e.gente.map((g) => (g.mics.length && conta[g.nome] > 1 ? [g.nome, String((vez[g.nome] = (vez[g.nome] || 0) + 1))] : [g.nome, ""]));
  };
  const quebrar = (t, n) => {
    const out = [""];
    for (const w of t.split(/\s+/)) { if ((out.at(-1) + " " + w).trim().length > n) out.push(""); out[out.length - 1] = (out.at(-1) + " " + w).trim(); }
    return out;
  };
  const vista = (g) => (e.virado ? [L - g.x, A - g.y] : [g.x, g.y]);

  const desenhar = () => {
    const foco = document.activeElement?.closest?.("#folha g[data-i]")?.dataset.i;
    folha.replaceChildren();
    el(folha, "rect", { width: 800, height: 1131, fill: "#fff" });
    const titulo = e.evento.trim() || "Mapa de palco";
    el(folha, "text", { x: 20, y: 56, "font-size": Math.min(40, 1060 / Math.max(1, titulo.length)), ...TI }, titulo);
    el(folha, "text", { x: 20, y: 84, "font-size": 18, "font-weight": 800, ...TX }, e.modelo === "cabacal" ? "Banda Cabaçal São Cosme e São Damião" : raiz.dataset.nome);
    const onde = [e.quando, e.onde].map((t) => t.trim()).filter(Boolean).join(" · ");
    el(folha, "text", { x: 20, y: 110, "font-size": Math.min(17, 1250 / Math.max(1, onde.length)), ...TX }, onde);
    if (letreiro) el(folha, "image", { href: letreiro, x: 640, y: 22, width: 140, height: 80 });

    const palco = el(folha, "g", { transform: `translate(${X0} ${Y0})` });
    el(palco, "rect", { width: L, height: A, rx: 14, fill: "#f5f8f9", stroke: "#0a0a0a", "stroke-width": 4 });
    const yP = e.virado ? A : 0;
    el(palco, "rect", { x: L / 2 - 95, y: yP - 13, width: 190, height: 26, rx: 6, fill: "#ebcb52", stroke: "#0a0a0a", "stroke-width": 3 });
    el(palco, "text", { x: L / 2, y: yP + 6, "font-size": 17, "font-weight": 800, "text-anchor": "middle", ...TX }, "Público (frente)");
    const nomes = rotulos();
    e.gente.forEach((g, i) => {
      const [x, y] = vista(g);
      const micTxt = MICS.filter((m) => g.mics.includes(m[0])).map((m) => m[1].toLowerCase()).join(", ") || "sem microfone";
      const q = el(palco, "g", { "data-i": i, tabindex: 0, role: "button", "aria-label": `${nomes[i].join(" ").trim() || "Sem nome"}, ${micTxt}`, class: "pessoa" });
      el(q, "circle", { cx: x, cy: y, r: R, fill: "#fff", stroke: "#0a0a0a", "stroke-width": 4 });
      const tam = Math.min(18, 148 / Math.max(1, g.nome.length)), n = nomes[i][1];
      el(q, "text", { x, y: y + (n ? 0 : 6), "font-size": tam, "font-weight": 800, "text-anchor": "middle", ...TX }, g.nome);
      if (n) el(q, "text", { x, y: y + 20, "font-size": 18, "font-weight": 800, "text-anchor": "middle", ...TX }, n);
      if (i === ativo) el(q, "circle", { cx: x, cy: y, r: R + 6, fill: "none", stroke: "#1f5c9e", "stroke-width": 4, "stroke-dasharray": "8 5", class: "marca" });
      g.mics.forEach((m, k) => mic(q, m, x + (k - (g.mics.length - 1) / 2) * 28, y + (e.virado ? 1 : -1) * (R + 15)));
    });

    // Legenda com totais e lista de canais
    let y = Y0 + A + 42;
    let x = 20;
    MICS.forEach(([id, nome]) => {
      const n = e.gente.filter((g) => g.mics.includes(id)).length;
      mic(folha, id, x + 10, y - 6);
      const t = `${nome}: ${n}`;
      el(folha, "text", { x: x + 28, y, "font-size": 18, "font-weight": 800, ...TX }, t);
      x += id === "fio" ? 150 : 230;
    });
    const canais = e.gente.flatMap((g, i) => MICS.filter((m) => g.mics.includes(m[0])).map((m) => [m[0], `${nomes[i].join(" ").trim()}, ${{ fio: "sem fio", voz: "voz", perc: "percussão" }[m[0]]}`]));
    const obs = e.obs.trim() ? quebrar("Observações: " + e.obs.trim(), 98).slice(0, 4) : [];
    y += 34;
    const altura = 1131 - 38 - obs.length * 20 - y;
    const cols = canais.length > 21 ? 4 : 3, linhas = Math.max(6, Math.ceil(canais.length / cols)), passo = Math.min(22, altura / linhas);
    canais.forEach(([, t], i) => el(folha, "text", { x: 20 + Math.floor(i / linhas) * (760 / cols), y: y + (i % linhas) * passo, "font-size": Math.min(cols === 4 ? 13 : 16, passo * 0.85), ...TX }, `${i + 1}. ${t}`));
    obs.forEach((t, i) => el(folha, "text", { x: 20, y: 1131 - 40 - (obs.length - 1 - i) * 20, "font-size": 16, ...TX }, t));
    el(folha, "text", { x: 20, y: 1131 - 14, "font-size": 14, ...TX }, raiz.dataset.contato);
    if (foco !== undefined) folha.querySelector(`g[data-i="${foco}"]`)?.focus({ preventScroll: true });
  };

  // ---------- lista ----------
  const listar = () => {
    $("gente").replaceChildren(...e.gente.map((g, i) => {
      const li = document.createElement("li");
      li.dataset.i = i;
      const nome = Object.assign(document.createElement("input"), { value: g.nome, maxLength: 22, id: "nome-" + i });
      nome.setAttribute("aria-label", "Nome da posição");
      li.append(nome);
      MICS.forEach(([id, rot]) => {
        const l = document.createElement("label"), c = Object.assign(document.createElement("input"), { type: "checkbox", checked: g.mics.includes(id), value: id });
        l.className = "mic " + id;
        l.append(c, { fio: "Sem fio", voz: "Voz", perc: "Percussão" }[id]);
        l.title = rot;
        li.append(l);
      });
      const x = Object.assign(document.createElement("button"), { type: "button", textContent: "Tirar" });
      x.setAttribute("aria-label", "Tirar " + g.nome);
      li.append(x);
      return li;
    }));
    marcar();
  };
  const marcar = () => [...$("gente").children].forEach((li, i) => li.classList.toggle("ativo", i === ativo));
  const tudo = () => {
    document.querySelector(`#modelos input[value=${e.modelo}]`).checked = true;
    CAMPOS.forEach((c) => { $(c).value = e[c]; });
    $("papeis").replaceChildren(...PAPEIS[e.modelo].map((v) => Object.assign(document.createElement("option"), { value: v })));
    listar(); desenhar();
  };
  const mudou = () => { guardar(); desenhar(); };

  // ---------- ações ----------
  $("ajustes").addEventListener("submit", (ev) => ev.preventDefault());
  $("modelos").addEventListener("change", (ev) => { guardar(); e = guardado(ev.target.value) || novo(ev.target.value); passos = []; $("desfazer").disabled = true; ativo = -1; tudo(); guardar(); });
  CAMPOS.forEach((c) => { $(c).addEventListener("focus", lembrar); $(c).addEventListener("input", () => { e[c] = $(c).value; mudou(); }); });
  const indice = (ev) => Number(ev.target.closest("li")?.dataset.i ?? -1);
  $("gente").addEventListener("focusin", (ev) => {
    const i = indice(ev); if (i < 0) return;
    if (ev.target.id) lembrar();
    if (i !== ativo) { ativo = i; marcar(); desenhar(); }
  });
  $("gente").addEventListener("input", (ev) => { if (ev.target.type === "checkbox") return; e.gente[indice(ev)].nome = ev.target.value; mudou(); });
  $("gente").addEventListener("change", (ev) => {
    if (ev.target.type !== "checkbox") return;
    lembrar();
    const g = e.gente[indice(ev)], marcados = [...ev.target.closest("li").querySelectorAll(":checked")].map((c) => c.value);
    g.mics = MICS.map((m) => m[0]).filter((m) => marcados.includes(m));
    mudou();
  });
  const tirar = (i) => { lembrar(); e.gente.splice(i, 1); ativo = -1; listar(); mudou(); };
  $("gente").addEventListener("click", (ev) => { if (ev.target.tagName === "BUTTON") tirar(indice(ev)); });
  const vaga = (nome) => {
    const livre = (x, y) => e.gente.every((g) => Math.hypot(g.x - x, g.y - y) >= 2 * R + 6);
    const igual = e.gente.findLast((g) => g.nome === nome);
    const cand = [];
    for (let y = 100; y <= A - 60; y += 25) for (let x = 60; x <= L - 60; x += 20) if (livre(x, y)) cand.push([x, y]);
    const [ax, ay] = igual ? [igual.x, igual.y] : [L / 2, A / 2];
    cand.sort((a, b) => Math.hypot(a[0] - ax, 2 * (a[1] - ay)) - Math.hypot(b[0] - ax, 2 * (b[1] - ay)));
    return cand[0] || [L / 2, A / 2];
  };
  const incluir = () => {
    const nome = $("papel").value.trim();
    if (!nome) { $("papel").focus(); return avisar("Escreva quem vai entrar, por exemplo: Mateus."); }
    if (e.gente.length >= 40) return avisar("O mapa comporta até 40 pessoas.");
    lembrar();
    const [x, y] = vaga(nome);
    e.gente.push(p(nome, entre(x, R, L - R), entre(y, R, A - R), PADRAO[nome] || ""));
    ativo = e.gente.length - 1; $("papel").value = "";
    listar(); mudou(); avisar(nome + " entrou no mapa. Arraste para o lugar certo.");
  };
  $("incluir").addEventListener("click", incluir);
  $("papel").addEventListener("keydown", (ev) => { if (ev.key === "Enter") { ev.preventDefault(); incluir(); } });
  $("desfazer").addEventListener("click", () => {
    const agora = JSON.stringify(e); let s;
    do s = passos.pop(); while (s === agora && passos.length);
    if (s) e = JSON.parse(s);
    $("desfazer").disabled = !passos.length; ativo = -1; tudo(); guardar();
  });
  $("virar").addEventListener("click", () => { lembrar(); e.virado = !e.virado; mudou(); });
  $("zerar").addEventListener("click", () => { lembrar(); e = { ...e, gente: MODELOS[e.modelo]() }; ativo = -1; tudo(); guardar(); avisar("Posições e microfones voltaram ao modelo. Use Desfazer se mudou de ideia."); });

  // arrastar e teclado
  let pega = null;
  const ponto = (ev) => new DOMPoint(ev.clientX, ev.clientY).matrixTransform(folha.getScreenCTM().inverse());
  const mover = (i, vx, vy) => { const g = e.gente[i]; [g.x, g.y] = e.virado ? [L - vx, A - vy] : [vx, vy]; g.x = entre(g.x, R, L - R); g.y = entre(g.y, R, A - R); };
  folha.addEventListener("pointerdown", (ev) => {
    const q = ev.target.closest("g[data-i]"); if (!q) return;
    ev.preventDefault();
    const i = Number(q.dataset.i), a = ponto(ev), [x, y] = vista(e.gente[i]);
    lembrar(); pega = { i, dx: a.x - x, dy: a.y - y }; ativo = i;
    folha.setPointerCapture(ev.pointerId); marcar(); desenhar();
  });
  folha.addEventListener("pointermove", (ev) => { if (!pega) return; const a = ponto(ev); mover(pega.i, a.x - pega.dx, a.y - pega.dy); desenhar(); });
  const soltar = () => { if (pega) { pega = null; guardar(); } };
  folha.addEventListener("pointerup", soltar); folha.addEventListener("pointercancel", soltar);
  folha.addEventListener("keydown", (ev) => {
    const q = ev.target.closest("g[data-i]"); if (!q) return;
    const i = Number(q.dataset.i), d = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[ev.key];
    if (d) { ev.preventDefault(); lembrar(); const [x, y] = vista(e.gente[i]); mover(i, x + d[0], y + d[1]); ativo = i; marcar(); mudou(); }
    if (ev.key === "Delete") tirar(i);
  });

  // ---------- saída ----------
  const dados = async (u) => {
    const r = await fetch(new URL(u, BASE)); if (!r.ok) throw new Error(u);
    const b = await r.blob();
    return new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = no; f.readAsDataURL(b); });
  };
  let fontes;
  const imagem = async () => {
    fontes ||= Promise.all([["Alegreya Sans", 400, "AlegreyaSans-400"], ["Alegreya Sans", 800, "AlegreyaSans-800"], ["Londrina Solid", 900, "LondrinaSolid-900"]]
      .map(async ([f, w, a]) => `@font-face{font-family:"${f}";font-weight:${w};src:url(${await dados(`identidade/fonts/${a}.woff2`)})}`)).then((l) => l.join(""));
    fontes.catch(() => { fontes = undefined; });
    const c = folha.cloneNode(true);
    c.querySelectorAll(".marca").forEach((n) => n.remove());
    c.setAttribute("width", 800); c.setAttribute("height", 1131);
    const st = document.createElementNS("http://www.w3.org/2000/svg", "style"); st.textContent = await fontes; c.prepend(st);
    const im = new Image();
    im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(c));
    await im.decode();
    const k = Object.assign(document.createElement("canvas"), { width: 2000, height: 2828 }), g = k.getContext("2d");
    // O Safari só aplica fontes e imagens embutidas a partir do segundo desenho.
    g.drawImage(im, 0, 0, 2000, 2828); await new Promise((r) => setTimeout(r, 200)); g.drawImage(im, 0, 0, 2000, 2828);
    return new Promise((ok, no) => k.toBlob((b) => (b ? ok(b) : no(new Error("png"))), "image/png"));
  };
  const arquivo = () => ("mapa-de-palco-" + (e.evento.trim() || e.modelo)).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-+$/, "") + ".png";
  const gerar = async (bt, fim) => {
    bt.disabled = true; avisar("Gerando a imagem...");
    try { await fim(await imagem()); } catch (er) { if (er.name !== "AbortError") avisar("Não deu para gerar a imagem. Tente Imprimir ou PDF."); else avisar(""); }
    bt.disabled = false;
  };
  $("baixar").addEventListener("click", (ev) => gerar(ev.currentTarget, (b) => {
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(b), download: arquivo() });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000); avisar("Imagem baixada.");
  }));
  if (navigator.canShare?.({ files: [new File([""], "a.png", { type: "image/png" })] })) $("enviar").hidden = false;
  $("enviar").addEventListener("click", (ev) => gerar(ev.currentTarget, async (b) => { await navigator.share({ files: [new File([b], arquivo(), { type: "image/png" })] }); avisar("Imagem enviada."); }));
  $("imprimir").addEventListener("click", () => window.print());
  $("link").addEventListener("click", async () => {
    const b = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(e)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    const u = location.origin + location.pathname + "#m=" + b;
    try { await navigator.clipboard.writeText(u); avisar("Link copiado. Quem abrir vê este mapa e pode editar a própria cópia."); }
    catch { history.replaceState(null, "", u); avisar("O link deste mapa está na barra de endereço. Copie de lá."); }
  });
  // Depois de aberto, o link não deve sobrescrever as edições a cada recarga.
  if (location.hash.startsWith("#m=")) history.replaceState(null, "", location.pathname);

  tudo();
  dados("identidade/letreiro.svg").then((d) => { letreiro = d; desenhar(); }).catch(() => {});
}
