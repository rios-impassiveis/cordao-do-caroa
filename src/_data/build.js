// Valores que o GitHub Actions fornece na hora de publicar.
module.exports = {
  repo: process.env.GITHUB_REPOSITORY || "usuario/cordao-do-caroa",
  url: process.env.SITE_URL || "http://localhost:8080",
};
