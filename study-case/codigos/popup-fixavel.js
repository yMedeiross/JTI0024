// Origem: frontend/deck.js (JTI0024). Popup que abre no hover/foco, fixa no clique e solta no segundo clique, Enter/Espaço ou troca de slide.
let pinoFixo = -1;
const fixar = (i) => {
  pinoFixo = pinoFixo === i ? -1 : i;
  document.querySelectorAll('.pdv-pin').forEach((p) => {
    p.classList.toggle('fixo', +p.dataset.pino === pinoFixo);
    p.setAttribute('aria-pressed', String(+p.dataset.pino === pinoFixo));
  });
};
document.addEventListener('slide', () => { if (pinoFixo >= 0) fixar(pinoFixo); }); // o motor dispara CustomEvent('slide') em ir()
document.addEventListener('keydown', (e) => {
  const p = e.target.closest?.('.pdv-pin');
  if (p && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); fixar(+p.dataset.pino); }
});
document.addEventListener('click', (e) => { const p = e.target.closest('.pdv-pin'); if (p) fixar(+p.dataset.pino); });
// CSS: .pdv-pop{opacity:0;visibility:hidden} .pdv-pin:hover .pdv-pop,.pdv-pin:focus-visible .pdv-pop,.pdv-pin.fixo .pdv-pop{opacity:1;visibility:visible}
// Na exportação para PPT: .ap-palco .pdv-pop{display:none}
// Atenção: o motor precisa ignorar Espaço/Enter no pino (apresentacao.js: e.target.closest('.ap-acoes, .pdv-pin')).
