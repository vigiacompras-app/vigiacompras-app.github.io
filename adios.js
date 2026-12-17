// Vigía — página que se abre al desinstalar. Un toque, opcional y anónimo.
(function () {
  document.querySelectorAll('[data-bye]').forEach(b => b.addEventListener('click', () => {
    if (window.VigiaWeb && window.VigiaWeb.hit) window.VigiaWeb.hit('adios', b.dataset.bye);
    document.getElementById('byeAsk').hidden = true; document.getElementById('byeOk').hidden = false;
  }));
})();
