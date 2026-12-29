/* NUTRI JOY: menu, carrossel e animações ao rolar */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  document.documentElement.classList.add('js');
  $('#ano').textContent = new Date().getFullYear();

  /* ---------- Menu ---------- */
  const topo = $('#topo');
  const menu = $('#menu');
  const botaoMenu = $('.menu-botao');

  const abrirMenu = (aberto) => {
    menu.classList.toggle('aberto', aberto);
    botaoMenu.setAttribute('aria-expanded', aberto);
    botaoMenu.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
  };
  botaoMenu.addEventListener('click', () => abrirMenu(!menu.classList.contains('aberto')));
  menu.addEventListener('click', (e) => e.target.closest('a') && abrirMenu(false));
  document.addEventListener('click', (e) => !topo.contains(e.target) && abrirMenu(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('aberto')) {
      abrirMenu(false);
      botaoMenu.focus();
    }
  });

  // Destaca no menu a seção que está na tela
  const links = $$('a', menu);
  const secoes = links.map((a) => $(a.getAttribute('href')));
  let agendado = false;
  const aoRolar = () => {
    agendado = false;
    topo.classList.toggle('fixo', window.scrollY > 40);
    const linha = window.innerHeight * 0.4;
    let atual = 0;
    secoes.forEach((s, i) => { if (s.getBoundingClientRect().top <= linha) atual = i; });
    links.forEach((a, i) => i === atual ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  };
  window.addEventListener('scroll', () => {
    if (!agendado) { agendado = true; requestAnimationFrame(aoRolar); }
  }, { passive: true });
  aoRolar();

  /* ---------- Carrossel ---------- */
  const palco = $('.palco');
  const cartoes = $$('.cartao', palco);
  const pontos = $('.pontos');
  const aviso = $('#aviso-carrossel');
  const total = cartoes.length;
  const meio = Math.floor(total / 2);
  let ativo = 0;

  cartoes.forEach((c, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', `Ver: ${$('h3', c).textContent}`);
    b.addEventListener('click', () => mostrar(i));
    pontos.append(b);
  });

  function mostrar(i, anunciar = true) {
    ativo = (i + total) % total;
    cartoes.forEach((c, n) => {
      const pos = ((n - ativo + meio + total) % total) - meio;
      const antes = Number(c.dataset.pos ?? pos);
      // O cartão que dá a volta aparece do outro lado, sem cruzar a tela
      c.classList.toggle('salta', Math.abs(pos - antes) > meio);
      c.dataset.pos = pos;
    });
    [...pontos.children].forEach((b, n) => n === ativo ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
    if (anunciar) aviso.textContent = `${$('h3', cartoes[ativo]).textContent}, ${ativo + 1} de ${total}`;
  }

  $('.anterior').addEventListener('click', () => mostrar(ativo - 1));
  $('.proximo').addEventListener('click', () => mostrar(ativo + 1));
  $('.carrossel').addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') mostrar(ativo - 1);
    if (e.key === 'ArrowRight') mostrar(ativo + 1);
  });

  // Arrastar com o dedo ou o mouse; um toque simples traz o cartão para o centro
  let inicioX = null;
  palco.addEventListener('pointerdown', (e) => { inicioX = e.clientX; });
  window.addEventListener('pointerup', (e) => {
    if (inicioX === null) return;
    const dx = e.clientX - inicioX;
    inicioX = null;
    if (Math.abs(dx) > 40) return mostrar(ativo + (dx < 0 ? 1 : -1));
    const alvo = e.target.closest?.('.cartao');
    if (alvo) mostrar(cartoes.indexOf(alvo));
  });
  window.addEventListener('pointercancel', () => { inicioX = null; });
  palco.addEventListener('dragstart', (e) => e.preventDefault());

  mostrar(0, false);

  /* ---------- Alimentos que entram conforme a rolagem ---------- */
  const surgem = $$('[data-surge]');
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let pedido = false;
    const mover = () => {
      pedido = false;
      const alt = window.innerHeight;
      const fimDaPagina = window.scrollY + alt >= document.documentElement.scrollHeight - 4;
      // Mede tudo antes de escrever, para a rolagem ficar leve
      const topos = surgem.map((el) => el.getBoundingClientRect().top);
      surgem.forEach((el, i) => {
        // Começa quando o elemento entra por baixo; termina perto do meio da tela
        const p = fimDaPagina ? 1 : Math.min(1, Math.max(0, (alt * 0.98 - topos[i]) / (alt * 0.58)));
        el.style.setProperty('--p', p.toFixed(3));
      });
    };
    const pedir = () => { if (!pedido) { pedido = true; requestAnimationFrame(mover); } };
    window.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', pedir);
    mover();
  }

  /* ---------- Aparecer ao rolar ---------- */
  const revelar = [...$$('[data-revela]'), ...$$('[data-sequencia] > li')];
  if ('IntersectionObserver' in window) {
    const olho = new IntersectionObserver((itens) => itens.forEach((i) => {
      if (i.isIntersecting) { i.target.classList.add('visivel'); olho.unobserve(i.target); }
    }), { threshold: 0.15 });
    revelar.forEach((el) => olho.observe(el));
  } else {
    revelar.forEach((el) => el.classList.add('visivel'));
  }
})();
