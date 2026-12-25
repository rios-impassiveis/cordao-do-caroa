// Separa eventos futuros e passados no dia da visita, sem precisar republicar o site.
{
  const h = new Date();
  const hoje = [h.getFullYear(), h.getMonth() + 1, h.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
  const futuros = document.getElementById("futuros");
  const passados = document.getElementById("passados");
  const max = Number(futuros.dataset.max) || Infinity;
  for (const li of [...futuros.children]) {
    if (li.dataset.dia >= hoje) continue;
    if (passados) passados.prepend(li);
    else li.remove();
  }
  [...futuros.children].slice(max).forEach((li) => li.remove());
  document.getElementById("sem-eventos").hidden = futuros.children.length > 0;
  if (passados) document.getElementById("bloco-passados").hidden = !passados.children.length;
}
