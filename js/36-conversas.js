/* SK Mapa — 36-conversas.js
   💬 As conversas NÃO dependem de projeto: ficam salvas sozinhas a cada mensagem (no aparelho),
   com ou sem projeto aberto, e não somem ao trocar de aba, puxar repositório ou fechar o app.
   📌 Notas gerais: o que você guardar da conversa fica num lugar só, para levar a qualquer conversa nova. */
(function (M) {
  'use strict';
  const D = { lista: [], atual: '', notas: [] };
  const LS = 'skmapa:conversas';
  const nova0 = () => ({ id: M.uid(), titulo: 'Conversa nova', msgs: [], quando: Date.now() });
  function salvarJa() {
    const c = atual(); if (c.msgs.length && c.titulo === 'Conversa nova') { const u = c.msgs.find((m) => m.role === 'user'); if (u) c.titulo = u.content.replace(/\s+/g, ' ').slice(0, 50); }
    c.quando = Date.now();
    try { localStorage.setItem(LS, JSON.stringify(D)); } catch (e) {} // cópia rápida
    M.db.put('conversas', JSON.parse(JSON.stringify(D))).catch(() => {});
  }
  function atual() { let c = D.lista.find((x) => x.id === D.atual); if (!c) { c = nova0(); D.lista.unshift(c); D.atual = c.id; } return c; }
  function nova(levarFio) { const c = atual(); if (!c.msgs.length && !levarFio) return c; const n = nova0(); if (levarFio && c.resumo) { n.resumo = c.resumo; n.resumoAte = 0; n.titulo = '🧵 ' + c.titulo.replace(/^🧵 /, ''); } D.lista.unshift(n); D.atual = n.id; salvarJa(); return n; }
  function abrir(id) { if (D.lista.some((x) => x.id === id)) { D.atual = id; salvarJa(); } }
  function apagar(id) { D.lista = D.lista.filter((x) => x.id !== id); if (D.atual === id) D.atual = (D.lista[0] || {}).id || ''; atual(); salvarJa(); }
  function guardarNota(texto, de) { const n = { id: M.uid(), texto, de: de || '', quando: Date.now() }; D.notas.unshift(n); salvarJa(); return n; }
  function apagarNota(id) { D.notas = D.notas.filter((n) => n.id !== id); salvarJa(); }
  function texto(c) { return c.msgs.map((m) => (m.role === 'user' ? 'EU: ' : 'IA: ') + m.content).join('\n\n'); }
  // conversas que ficaram dentro de projetos (versão antiga) → vêm para cá
  async function trazerDosProjetos() {
    let n = 0;
    for (const nome of await M.projetos()) {
      try { const p = await M.db.get('proj:' + nome); if (p && p.chat && p.chat.length) { D.lista.push({ id: M.uid(), titulo: 'Conversa do projeto ' + nome, msgs: p.chat, quando: p.chat[p.chat.length - 1].quando || Date.now() }); p.chat = []; await M.db.put('proj:' + nome, p); n++; } } catch (e) {}
    }
    return n;
  }
  async function carregar() {
    let x = null; try { x = await M.db.get('conversas'); } catch (e) {}
    if (!x) { try { x = JSON.parse(localStorage.getItem(LS) || 'null'); } catch (e) {} }
    if (x) Object.assign(D, x);
    const n = await trazerDosProjetos(); atual(); if (n) salvarJa();
    M.emitir('conversas');
  }
  M.conv = { carregar, atual, nova, abrir, apagar, salvar: salvarJa, lista: () => D.lista, notas: () => D.notas, guardarNota, apagarNota, texto };
  // se algum projeto antigo ainda tiver conversa dentro, traz quando abrir
  M.on('projeto', () => { if (M.S.chat && M.S.chat.length) { D.lista.unshift({ id: M.uid(), titulo: 'Conversa do projeto ' + M.S.nome, msgs: M.S.chat, quando: Date.now() }); M.S.chat = []; M.salvar(); salvarJa(); } });
  // salva também ao sair / esconder o app
  document.addEventListener('visibilitychange', () => { if (document.hidden) salvarJa(); });
  window.addEventListener('pagehide', salvarJa);
})(window.M);
