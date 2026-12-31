/* SK Mapa — 65-term-sk.js · ⌨ TERMINAL SK (aqui dentro, sem Termux, sem gastar IA)
   Comandos sobre o projeto aberto + receitas (vários comandos salvos com um nome).
   Separe comandos com  &&  ou  ;  */
(function (M) {
  'use strict';
  const A = () => M.S.arquivos || {};
  const precisa = () => { if (!M.S.nome) throw new Error('Abra um projeto primeiro (📁 Projeto) — ou use: projetos / abrir NOME'); };
  const acha = (q) => { const a = A(); if (a[q] != null) return q; const l = Object.keys(a).filter((p) => p.endsWith('/' + q) || p.split('/').pop() === q); if (l.length === 1) return l[0]; if (l.length > 1) throw new Error('Tem mais de um "' + q + '": ' + l.join(', ')); throw new Error('Não achei o arquivo "' + q + '"'); };
  const args = (l) => (l.match(/"[^"]*"|'[^']*'|\S+/g) || []).map((x) => x.replace(/^["']|["']$/g, ''));
  function arvore(pref) {
    const ps = Object.keys(A()).filter((p) => !pref || p.startsWith(pref)).sort(); const o = []; let ult = [];
    for (const p of ps) { const pt = p.split('/'); let k = 0; while (k < pt.length - 1 && ult[k] === pt[k]) k++; for (let j = k; j < pt.length - 1; j++) o.push('  '.repeat(j) + '📁 ' + pt[j] + '/'); o.push('  '.repeat(pt.length - 1) + '📄 ' + pt[pt.length - 1] + '  (' + M.kb(A()[p].length) + ')'); ult = pt; }
    return o.join('\n');
  }
  const CMDS = {
    ajuda: ['lista os comandos', () => Object.entries(CMDS).map(([k, v]) => k.padEnd(14) + v[0]).join('\n') + '\n\nJunte vários com  &&  — ex.: grep salvar && funcs salvar\nReceita: salve uma sequência com um nome (botão 📒 ou: receita-salvar NOME comando && comando)'],
    projetos: ['lista os projetos guardados', async () => (await M.projetos()).map((n) => (n === M.S.nome ? '✅ ' : '   ') + n).join('\n') || '(nenhum)'],
    abrir: ['abrir NOME — abre um projeto guardado', async (a) => { if (!(await M.abrirProjeto(a.join(' ')))) throw new Error('Não achei o projeto'); return '✅ aberto: ' + M.S.nome + ' (' + Object.keys(A()).length + ' arquivos)'; }],
    ls: ['ls [pasta] — arquivos da pasta', (a) => { precisa(); const pf = a[0] ? a[0].replace(/\/?$/, '/') : ''; const s = new Set(); for (const p of Object.keys(A())) if (p.startsWith(pf)) { const r = p.slice(pf.length); s.add(r.includes('/') ? '📁 ' + r.split('/')[0] + '/' : '📄 ' + r + '  (' + M.kb(A()[p].length) + ')'); } return [...s].sort().join('\n') || '(vazio)'; }],
    tree: ['tree [pasta] — a árvore inteira', (a) => { precisa(); return arvore(a[0] || ''); }],
    cat: ['cat ARQ [linha-linha] — mostra o arquivo', (a) => { precisa(); const p = acha(a[0]); const L = A()[p].split('\n'); let [i, f] = (a[1] || '1-' + Math.min(L.length, 200)).split('-').map(Number); f = f || i; return L.slice(i - 1, f).map((l, k) => String(i + k).padStart(4) + '  ' + l).join('\n') + (f < L.length && !a[1] ? '\n… (' + L.length + ' linhas; use: cat ' + a[0] + ' 200-400)' : ''); }],
    grep: ['grep TEXTO [pasta] — procura em todos os arquivos', (a) => { precisa(); const q = a[0].toLowerCase(), pf = a[1] || '', o = []; for (const [p, t] of Object.entries(A())) { if (!p.startsWith(pf)) continue; t.split('\n').forEach((l, i) => { if (l.toLowerCase().includes(q)) o.push(p + ':' + (i + 1) + '  ' + l.trim().slice(0, 140)); }); } return o.slice(0, 200).join('\n') + (o.length > 200 ? '\n… +' + (o.length - 200) : '') || 'Nada.'; }],
    find: ['find NOME — acha arquivos pelo nome', (a) => { precisa(); return Object.keys(A()).filter((p) => p.toLowerCase().includes(a[0].toLowerCase())).join('\n') || 'Nada.'; }],
    wc: ['wc — tamanho do projeto por tipo', () => { precisa(); const t = {}; for (const [p, x] of Object.entries(A())) { const e = (p.split('.').pop() || '?').toLowerCase(); t[e] = t[e] || [0, 0, 0]; t[e][0]++; t[e][1] += x.split('\n').length; t[e][2] += x.length; } return Object.entries(t).sort((a, b) => b[1][2] - a[1][2]).map(([e, v]) => ('.' + e).padEnd(8) + String(v[0]).padStart(4) + ' arq ' + String(v[1]).padStart(7) + ' linhas ' + M.kb(v[2])).join('\n'); }],
    funcs: ['funcs [TEXTO] — funções (com linha) de todo o projeto', (a) => { precisa(); const { info } = M.mapa.analisar(), q = (a[0] || '').toLowerCase(), o = []; for (const i of Object.values(info)) for (const f of i.funcoes) if (!q || f.nome.toLowerCase().includes(q) || i.p.toLowerCase().includes(q)) o.push(i.p + ':' + f.lin + '  ' + f.nome + ' ' + (f.tags || []).join('')); return o.slice(0, 300).join('\n') || 'Nada.'; }],
    quem: ['quem ARQ — quem usa e quem é usado', (a) => { precisa(); const p = acha(a[0]); const i = M.mapa.analisar().info[p]; return '📄 ' + p + '\n  usa: ' + (i.usa.join(', ') || '-') + '\n  usado por: ' + (i.usadoPor.join(', ') || '-'); }],
    plano: ['plano — o plano de funções (o que a IA recebe)', () => { precisa(); return M.mapa.planoTexto(true); }],
    explicar: ['explicar — 📖 o resumo curto do ambiente', () => { precisa(); return M.mapa.explicar(); }],
    novo: ['novo ARQ — cria arquivo vazio', (a) => { precisa(); if (A()[a[0]] != null) throw new Error('Já existe'); A()[a[0]] = ''; M.mapa.analisar(); M.salvar(); return '✅ criado ' + a[0]; }],
    mv: ['mv DE PARA — renomeia/move', (a) => { precisa(); const p = acha(a[0]); A()[a[1]] = A()[p]; delete A()[p]; M.mapa.analisar(); M.salvar(); return '✅ ' + p + ' → ' + a[1]; }],
    cp: ['cp DE PARA — copia', (a) => { precisa(); const p = acha(a[0]); A()[a[1]] = A()[p]; M.salvar(); return '✅ copiado'; }],
    rm: ['rm ARQ — apaga (pergunta antes)', (a) => { precisa(); const p = acha(a[0]); if (!confirm('Apagar ' + p + ' do projeto?')) return 'Cancelado.'; delete A()[p]; M.mapa.analisar(); M.salvar(); return '🗑 apagado ' + p + ' (o ⬇ zip antigo e o 💾 backup não mudam)'; }],
    trocar: ['trocar "DE" "PARA" [ARQ] — troca texto (em um ou em todos)', (a) => { precisa(); const ps = a[2] ? [acha(a[2])] : Object.keys(A()); let n = 0; for (const p of ps) { const t = A()[p], q = t.split(a[0]).length - 1; if (q) { A()[p] = t.split(a[0]).join(a[1]); n += q; } } M.salvar(); return '✅ ' + n + ' troca(s)'; }],
    md: ['md ARQ — vira página tipo playground (📄)', (a) => { precisa(); const p = acha(a[0]); M.emitir('mostrarPagina', { md: A()[p], nome: p.split('/').pop().replace(/\.\w+$/, '') }); return '📄 página aberta'; }],
    previa: ['previa [ARQ.html] — roda na 👁 Prévia', (a) => { precisa(); M.emitir('irPrevia', a[0] ? acha(a[0]) : ''); return '▶ abrindo a prévia'; }],
    zip: ['zip — baixa a versão funcional (.zip)', async () => { precisa(); M.baixar(M.S.nome + '-funcional.zip', await M.notas.zipProjeto()); return '⬇ baixando'; }],
    backup: ['backup — baixa o 💾 backup completo (sem chaves)', async () => { const r = await M.backup.arquivo(false); M.baixar(r.nome, r.blob); return '💾 ' + r.resumo; }],
    'backup-gh': ['backup-gh — manda o backup para o seu GitHub agora', async () => '☁️ ' + (await M.backup.subir())],
    receitas: ['receitas — lista as receitas salvas', () => (M.cfg.receitas || []).map((r, i) => i + 1 + '. ' + r.nome + '  →  ' + r.cmd + (r.tipo === 'termux' ? '   (Termux)' : '')).join('\n') || '(nenhuma) — salve com: receita-salvar NOME cmd && cmd'],
    receita: ['receita NOME — roda uma receita salva', async (a) => { const r = (M.cfg.receitas || []).find((x) => x.nome === a.join(' ')); if (!r) throw new Error('Não achei a receita'); if (r.tipo === 'termux') { if (!M.terminal.mandar(r.cmd)) throw new Error('Esta receita é do terminal de verdade: ligue o modo 📱/💻'); return '📱 mandado ao Termux'; } return rodar(r.cmd); }],
    'receita-salvar': ['receita-salvar NOME comandos… — guarda uma receita', (a, linha) => { const nome = a[0]; const cmd = linha.replace(/^\s*receita-salvar\s+("[^"]*"|\S+)\s*/, ''); if (!cmd) throw new Error('Faltou o comando'); M.cfg.receitas = (M.cfg.receitas || []).filter((x) => x.nome !== nome); M.cfg.receitas.push({ nome, cmd, tipo: 'sk' }); M.salvarCfg(); return '📒 receita "' + nome + '" guardada'; }],
    'receitas-json': ['receitas-json — baixa as receitas (formato do Kit/AI Studio)', () => { M.baixar('receitas-sk-mapa.json', new Blob([JSON.stringify((M.cfg.receitas || []).map((r) => ({ nome: r.nome, tipo: r.tipo === 'termux' ? 'bash' : 'sk', code: r.cmd, desc: 'Receita do SK Mapa' })), null, 1)], { type: 'application/json' })); return '⬇ receitas-sk-mapa.json'; }],
    limpar: ['limpar — limpa a tela', () => '\x0c'],
  };
  async function um(linha) {
    const a = args(linha); if (!a.length) return '';
    const c = CMDS[a[0].toLowerCase()]; if (!c) return '❓ não conheço "' + a[0] + '". Digite: ajuda';
    try { const r = await c[1](a.slice(1), linha); return r == null ? '' : String(r); } catch (e) { return '❌ ' + e.message; }
  }
  async function rodar(linha) {
    const partes = linha.split(/\s*(?:&&|;)\s*/).filter(Boolean); if (/^\s*receita-salvar\b/.test(linha)) return um(linha);
    const o = []; for (const p of partes) { const r = await um(p); if (r === '\x0c') { o.length = 0; o.push('\x0c'); continue; } o.push('$ ' + p + '\n' + r); if (r.startsWith('❌')) break; } return o.join('\n\n');
  }
  M.termSK = { rodar, comandos: () => Object.keys(CMDS) };
})(window.M);
