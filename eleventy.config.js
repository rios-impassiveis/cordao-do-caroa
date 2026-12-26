const { HtmlBasePlugin } = require("@11ty/eleventy");

// Datas são sempre tratadas como "dia do calendário", sem fuso.
const iso = (d) => (d instanceof Date ? d.toISOString() : String(d)).slice(0, 10);
const fmt = (opts) => (d) =>
  new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", ...opts }).format(new Date(iso(d) + "T00:00:00Z"));

module.exports = function (cfg) {
  cfg.addPlugin(HtmlBasePlugin);
  cfg.addPassthroughCopy("src/assets");

  cfg.addFilter("iso", iso);
  // Aceita o número escrito de qualquer jeito: "(85) 90000-0000" ou "+55 85 ...".
  cfg.addFilter("zap", (n) => {
    const d = String(n || "").replace(/\D/g, "").replace(/^0+/, "");
    return d ? "https://wa.me/" + (d.length <= 11 ? "55" + d : d) : "";
  });
  // Fotos dentro dos textos só carregam quando a pessoa rola até elas.
  cfg.amendLibrary("md", (md) => {
    const img = md.renderer.rules.image;
    md.renderer.rules.image = (t, i, ...r) => { t[i].attrSet("loading", "lazy"); t[i].attrSet("decoding", "async"); return img(t, i, ...r); };
  });
  cfg.addFilter("juntar", (l) => l.filter(Boolean).join(" · "));
  // ["Ana", "Bia", "Caio"] vira "Ana, Bia e Caio".
  cfg.addFilter("nomes", (n) => new Intl.ListFormat("pt-BR").format([].concat(n || []).filter(Boolean)));
  cfg.addFilter("dataLonga", fmt({ day: "numeric", month: "long", year: "numeric" }));
  cfg.addFilter("dia", fmt({ day: "numeric" }));
  cfg.addFilter("mesAno", fmt({ month: "short", year: "numeric" }));
  cfg.addFilter("semana", fmt({ weekday: "long" }));

  cfg.addCollection("posts", (api) =>
    api.getFilteredByGlob("src/blog/*.md").filter((p) => !p.data.rascunho).sort((a, b) => b.date - a.date));
  cfg.addCollection("eventos", (api) =>
    api.getFilteredByGlob("src/agenda/*.md").sort((a, b) => iso(a.data.data).localeCompare(iso(b.data.data))));

  return {
    dir: { input: "src", output: "_site" },
    markdownTemplateEngine: false,
    htmlTemplateEngine: "njk",
    // O GitHub Actions informa "/nome-do-repo/" antes do domínio próprio e "/" depois.
    pathPrefix: process.env.BASE_PATH || "/",
  };
};
