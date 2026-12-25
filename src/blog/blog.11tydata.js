module.exports = {
  layout: "post.njk",
  permalink: (d) => (d.rascunho ? false : `/blog/${d.page.fileSlug}/`),
};
