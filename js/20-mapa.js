/* SK Mapa — 20-mapa.js · lê o projeto: funções (com a linha), quem importa quem, rotas, e o que cada parte faz.
   Desenha o projeto (SVG) e faz o PLANO DE FUNÇÕES — e um plano curtinho em texto para a IA saber onde ir. */
(function (M) {
  'use strict';
  const NAO = new Set(['if', 'for', 'while', 'switch', 'catch', 'function', 'return', 'else', 'do', 'try', 'with', 'constructor']);
  const TAGS = [[/\bfetch\(|axios|XMLHttpRequest|\/api\//, '🌐 rede/API'], [/localStorage|indexedDB|sessionStorage|\.save\(|salvar/i, '💾 salva'], [/addEventListener|onclick|\.onclick|onChange|onClick|onSubmit/, '👆 botões'], [/innerHTML|createElement|render|return\s*\(\s*</, '🖥 tela'], [/\b(app|router)\.(get|post|put|delete|patch)\(/, '🚪 rota'], [/\bselect\b.*\bfrom\b|insert into|pgTable|db\.|prisma|supabase|neon\(/i, '🗄 banco'], [/generativelanguage|openai|groq|anthropic|openrouter|ollama/i, '🤖 IA']];
  const tipoDe = (p) => /\.(tsx|jsx)$/i.test(p) ? 'componente' : /\.(m?[jt]s|cjs)$/i.test(p) ? 'código' : /\.html?$/i.test(p) ? 'página' : /\.s?css$/i.test(p) ? 'estilo' : /\.py$/i.test(p) ? 'python' : /\.json$/i.test(p) ? 'dados' : /\.md$/i.test(p) ? 'texto' : 'outro';
  function funcoesJS(t) {
    const L = t.split('\n'), F = [];
    const reF = [/^\s*(?:export\s+)?(?:default\s+)?(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)\s*\(/, /^\s*(?:export\s+)?(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:function\b|\([^)]*\)\s*=>|[A-Za-z_$][\w$]*\s*=>)/, /^\s*(?:export\s+)?(?:default\s+)?class\s+([A-Za-z_$][\w$]*)/, /^\s{0,8}(?:async\s+)?([A-Za-z_$][\w$]*)\s*\([^)]*\)\s*\{\s*$/, /^\s*([A-Za-z_$][\w$]*)\s*:\s*(?:async\s*)?(?:function\b|\([^)]*\)\s*=>)/];
    L.forEach((l, i) => { if (l.length > 400) return; for (const r of reF) { const m = r.exec(l); if (m && !NAO.has(m[1])) { F.push({ nome: m[1], lin: i + 1 }); break; } } });
    F.forEach((f, k) => { const fim = k + 1 < F.length ? F[k + 1].lin - 1 : L.length; const corpo = L.slice(f.lin - 1, fim).join('\n'); f.linhas = fim - f.lin + 1; f.tags = TAGS.filter(([r]) => r.test(corpo)).map(([, n]) => n); if (/^[A-Z]/.test(f.nome) && /return\s*\(?\s*</.test(corpo)) f.tags.unshift('🧩 componente'); });
    return F;
  }
  function funcoesPy(t) { const F = []; t.split('\n').forEach((l, i) => { const m = /^\s*(?:async\s+)?(def|class)\s+(\w+)/.exec(l); if (m) F.push({ nome: m[2], lin: i + 1, tags: [] }); }); return F; }
  function normal(p) { const o = []; p.split('/').forEach((s) => { if (!s || s === '.') return; if (s === '..') o.pop(); else o.push(s); }); return o.join('/'); }
  function resolver(de, alvo, arqs) {
    if (!alvo || /^(https?:|data:|\/\/|#)/.test(alvo)) return null;
    const dir = de.includes('/') ? de.slice(0, de.lastIndexOf('/') + 1) : '';
    let base = alvo.startsWith('@/') ? 'client/src/' + alvo.slice(2) : alvo.startsWith('/') ? alvo.slice(1) : normal(dir + alvo);
    if (base == null) return null; base = base.split(/[?#]/)[0];
    for (const x of ['', '.ts', '.tsx', '.js', '.jsx', '.mjs', '.json', '.css', '/index.ts', '/index.tsx', '/index.js']) if (arqs[base + x] != null) return base + x;
    const sem = base.replace(/\.(js|jsx|mjs)$/, ''); for (const x of ['.ts', '.tsx']) if (arqs[sem + x] != null) return sem + x;
    return null;
  }
  function analisar() {
    const A = M.S.arquivos, info = {}, arestas = [], rotas = [];
    for (const [p, t] of Object.entries(A)) {
      const tipo = tipoDe(p), linhas = t.split('\n').length; const i = { p, tipo, linhas, kb: t.length, funcoes: [], usa: [], tags: [] };
      if (/\.(m?[jt]sx?|cjs)$/i.test(p)) {
        i.funcoes = funcoesJS(t);
        for (const m of t.matchAll(/(?:import\s+(?:[\w*{}\s,$]+\s+from\s+)?|require\s*\(\s*|import\s*\(\s*|export\s+(?:\*|\{[^}]*\})\s+from\s+)['"`]([^'"`]+)['"`]/g)) { const r = resolver(p, m[1], A); if (r) i.usa.push(r); }
        for (const m of t.matchAll(/\b(?:app|router)\.(get|post|put|delete|patch)\(\s*['"`]([^'"`]+)['"`]/g)) rotas.push({ met: m[1].toUpperCase(), cam: m[2], p, lin: t.slice(0, m.index).split('\n').length });
      } else if (/\.py$/i.test(p)) i.funcoes = funcoesPy(t);
      else if (/\.html?$/i.test(p)) {
        for (const m of t.matchAll(/<script[^>]+src\s*=\s*["']([^"']+)|<link[^>]+href\s*=\s*["']([^"']+\.css)/gi)) { const r = resolver(p, m[1] || m[2], A); if (r) i.usa.push(r); }
        const inl = [...t.matchAll(/<script(?![^>]*\bsrc)[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]).join('\n'); if (inl.trim()) i.funcoes = funcoesJS(inl).map((f) => Object.assign(f, { dentro: true }));
      } else if (/\.s?css$/i.test(p)) { for (const m of t.matchAll(/@import\s+(?:url\()?['"]([^'"]+)/g)) { const r = resolver(p, m[1], A); if (r) i.usa.push(r); } }
      i.usa = [...new Set(i.usa)]; i.usa.forEach((u) => arestas.push([p, u]));
      i.tags = [...new Set(i.funcoes.flatMap((f) => f.tags || []))];
      info[p] = i;
    }
    const usadoPor = {}; arestas.forEach(([a, b]) => { (usadoPor[b] = usadoPor[b] || []).push(a); });
    Object.values(info).forEach((i) => (i.usadoPor = usadoPor[i.p] || []));
    M.mapaInfo = { info, arestas, rotas }; return M.mapaInfo;
  }
  // ---------- desenho ----------
  const COR = { componente: '#dbeafe', código: '#e0e7ff', página: '#fef3c7', estilo: '#fce7f3', python: '#dcfce7', dados: '#f3f4f6', texto: '#f9fafb', outro: '#f9fafb' };
  function desenho(modo) {
    const { info, arestas } = M.mapaInfo || analisar();
    let nos = Object.values(info).filter((i) => i.tipo !== 'outro' && i.tipo !== 'texto' && (i.tipo !== 'dados' || i.usadoPor.length));
    let ar = arestas; let porPasta = modo === 'pastas' || nos.length > 70;
    const dirDe = (p, n) => { const d = p.split('/').slice(0, -1); return d.length ? d.slice(0, n).join('/') : '(raiz)'; };
    let prof = 9; for (; prof > 1; prof--) { if (new Set(nos.map((n) => dirDe(n.p, prof))).size <= 45) break; }
    const pasta = (p) => dirDe(p, prof);
    if (porPasta) {
      const g = {}; nos.forEach((i) => { const k = pasta(i.p); g[k] = g[k] || { p: k, tipo: 'código', n: 0, linhas: 0 }; g[k].n++; g[k].linhas += i.linhas; });
      const set = new Set(); ar = arestas.map(([a, b]) => [pasta(a), pasta(b)]).filter(([a, b]) => a !== b && !set.has(a + '>' + b) && set.add(a + '>' + b));
      nos = Object.values(g);
    }
    const cols = {}; nos.forEach((n) => { const k = porPasta ? n.p.split('/')[0] : (n.p.includes('/') ? n.p.split('/').slice(0, -1).join('/') : '(raiz)'); (cols[k] = cols[k] || []).push(n); });
    const ks = Object.keys(cols).sort(), W = 190, H = 34, GX = 60, GY = 10, pos = {};
    ks.forEach((k, c) => cols[k].sort((a, b) => a.p.localeCompare(b.p)).forEach((n, r) => { pos[n.p] = { x: 20 + c * (W + GX), y: 46 + r * (H + GY) }; }));
    const largura = 40 + ks.length * (W + GX), altura = 60 + Math.max(1, ...ks.map((k) => cols[k].length)) * (H + GY);
    const linhas = ar.filter(([a, b]) => pos[a] && pos[b]).map(([a, b]) => { const A = pos[a], B = pos[b]; const x1 = A.x + W, y1 = A.y + H / 2, x2 = B.x, y2 = B.y + H / 2; const mesma = Math.abs(A.x - B.x) < 5; return '<path d="M' + (mesma ? A.x + W : x1) + ',' + y1 + ' C' + (mesma ? A.x + W + 40 : (x1 + x2) / 2) + ',' + y1 + ' ' + (mesma ? A.x + W + 40 : (x1 + x2) / 2) + ',' + y2 + ' ' + (mesma ? A.x + W : x2) + ',' + y2 + '" fill="none" stroke="#94a3b8" stroke-width="1.2" marker-end="url(#seta)"/>'; }).join('');
    const titulos = ks.map((k, c) => '<text x="' + (20 + c * (W + GX)) + '" y="28" font-size="13" font-weight="700" fill="#374151">📁 ' + M.esc(k) + '</text>').join('');
    const caixas = nos.map((n) => { const q = pos[n.p], nome = porPasta ? n.p.split('/').slice(-2).join('/') + ' (' + n.n + ')' : n.p.split('/').pop(); return '<g class="no" data-p="' + M.esc(n.p) + '" style="cursor:pointer"><rect x="' + q.x + '" y="' + q.y + '" width="' + W + '" height="' + H + '" rx="8" fill="' + (COR[n.tipo] || '#fff') + '" stroke="#64748b"/><text x="' + (q.x + 8) + '" y="' + (q.y + 15) + '" font-size="12" fill="#111827">' + M.esc(nome.length > 26 ? nome.slice(0, 25) + '…' : nome) + '</text><text x="' + (q.x + 8) + '" y="' + (q.y + 28) + '" font-size="10" fill="#6b7280">' + n.linhas + ' linhas' + (n.funcoes ? ' · ' + n.funcoes.length + ' funções' : '') + '</text></g>'; }).join('');
    return { svg: '<svg xmlns="http://www.w3.org/2000/svg" width="' + largura + '" height="' + altura + '" viewBox="0 0 ' + largura + ' ' + altura + '" style="background:#fff"><defs><marker id="seta" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#94a3b8"/></marker></defs>' + titulos + linhas + caixas + '</svg>', porPasta };
  }
  // ---------- plano curtinho para a IA ----------
  function planoTexto(comResumo) {
    const { info, rotas } = M.mapaInfo || analisar();
    const L = ['PROJETO: ' + M.S.nome + ' (' + Object.keys(info).length + ' arquivos)', ''];
    Object.values(info).sort((a, b) => a.p.localeCompare(b.p)).forEach((i) => {
      if (i.tipo === 'outro') return;
      let l = '- ' + i.p + ' (' + i.linhas + ' l.)';
      if (i.funcoes.length) l += ' fn: ' + i.funcoes.slice(0, 25).map((f) => f.nome + ':' + f.lin).join(', ') + (i.funcoes.length > 25 ? ', …' : '');
      if (i.usa.length) l += ' | usa: ' + i.usa.map((u) => u.split('/').pop()).join(', ');
      const r = comResumo && M.S.resumos[i.p]; if (r && r.texto) l += '\n    ↳ ' + r.texto.replace(/\s+/g, ' ').slice(0, 240);
      L.push(l);
    });
    if (rotas.length) { L.push('', 'ROTAS:'); rotas.forEach((r) => L.push('- ' + r.met + ' ' + r.cam + ' → ' + r.p + ':' + r.lin)); }
    return L.join('\n');
  }
  function descricaoDe(t, p) {
    const m = /^\s*(\/\*[\s\S]*?\*\/|(?:\s*\/\/[^\n]*\n){1,8}|(?:\s*#[^\n]*\n){1,8}|<!--[\s\S]*?-->)/.exec(t.slice(0, 3000)); if (!m) return '';
    const nome = p.split('/').pop().replace(/\.\w+$/, '');
    const ls = m[1].replace(/^\/\*+|\*+\/$|<!--|-->/g, '').split('\n').map((l) => l.replace(/^\s*(\*|\/\/|#)+\s?/, '').trim())
      .filter((l) => l.length > 3 && !/^[=*\-#~_ ]+$/.test(l) && !/^!?\s*(usr|bin|env)/.test(l) && !(l.length < 40 && l.includes(nome)));
    return ls.slice(0, 2).join(' ').replace(/\s+/g, ' ').slice(0, 170);
  }
  // 📖 EXPLICAR O AMBIENTE — um resumo CURTO (para gente e para IA): o que é, como abrir, telas/botões, partes e o que está escondido nos arquivos grandes
  function explicar() {
    const A = M.S.arquivos, ps = Object.keys(A).sort(), { info } = M.mapaInfo || analisar();
    const out = [], txt = (p) => A[p] || '';
    const limpa = (t) => String(t).replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
    // o que é
    const leia = ps.find((p) => /^(readme|leia-me)[^/]*\.md$/i.test(p)) || ps.find((p) => /(^|\/)(readme|leia-me)[^/]*\.md$/i.test(p));
    const idx = ps.find((p) => /^index\.html?$/i.test(p)) || ps.find((p) => /(^|\/)index\.html?$/i.test(p)) || ps.find((p) => /\.html?$/i.test(p));
    const pk = ps.find((p) => /^package\.json$/.test(p)) || ps.find((p) => /(^|\/)package\.json$/.test(p) && !/node_modules/.test(p));
    let titulo = ''; if (idx) titulo = limpa((/<title>([\s\S]*?)<\/title>/i.exec(txt(idx)) || [])[1] || '');
    out.push('📖 AMBIENTE: ' + (M.S.nome || 'projeto') + (titulo ? ' — "' + titulo + '"' : '') + ' · ' + ps.length + ' arquivos');
    if (leia) { const l = txt(leia).split('\n').map((x) => x.trim()).filter((x) => x && !/^[-=#>*|`]{2,}/.test(x)).slice(0, 4).join(' ').replace(/[#*>`]/g, '').slice(0, 400); if (l) out.push('O QUE É (do ' + leia + '): ' + l); }
    // como abrir / rodar
    const abrir = [];
    if (idx) abrir.push('abre pelo ' + idx + ' (navegador)');
    if (pk) { try { const j = JSON.parse(txt(pk)); const sc = Object.keys(j.scripts || {}); if (sc.length) abrir.push('package.json: npm run ' + sc.slice(0, 8).join(' / ')); const dp = Object.keys(Object.assign({}, j.dependencies, j.devDependencies)); const fw = ['react', 'vue', 'vite', 'next', 'express', 'electron', '@capacitor/core', 'tailwindcss', 'drizzle-orm'].filter((x) => dp.includes(x)); if (fw.length) abrir.push('usa ' + fw.join(', ')); } catch (e) {} }
    if (ps.some((p) => /(^|\/)(main|app|montar)\.py$/.test(p))) abrir.push('tem Python: ' + ps.filter((p) => /(^|\/)(main|app|montar)\.py$/.test(p)).slice(0, 3).join(', '));
    if (ps.some((p) => /capacitor\.config/.test(p))) abrir.push('vira APK pelo Capacitor');
    if (ps.some((p) => /(^|\/)electron\//.test(p) || /electron\.(c|m)?js$/.test(p))) abrir.push('tem versão PC (Electron)');
    if (abrir.length) out.push('COMO ABRIR: ' + abrir.join(' · '));
    // telas e botões (lidos do código)
    const botoes = new Map(), abas = new Set();
    for (const p of ps) { if (!/\.(html?|jsx?|tsx?|vue)$/i.test(p)) continue; const t = txt(p);
      for (const m of t.matchAll(/<button[^>]*>([\s\S]{1,80}?)<\/button>/gi)) { const b = limpa(m[1].replace(/'\s*\+[^+]*\+\s*'/g, '')); if (b && b.length <= 40 && !/[{}()=;]/.test(b)) botoes.set(b, (botoes.get(b) || 0) + 1); }
      if (p === idx) for (const m of t.matchAll(/data-(?:a|aba|tab|side|painel)=["']([\w-]{2,20})["']/g)) abas.add(m[1]);
      for (const m of t.matchAll(/<h[12][^>]*>([\s\S]{1,60}?)<\/h[12]>/gi)) { const h = limpa(m[1]); if (h && !/[{}=;]/.test(h)) abas.add(h.slice(0, 30)); } }
    if (abas.size) out.push('TELAS/ABAS: ' + [...abas].slice(0, 30).join(' · '));
    if (botoes.size) out.push('BOTÕES (' + botoes.size + '): ' + [...botoes.entries()].sort((a, b) => b[1] - a[1]).slice(0, 40).map((x) => x[0]).join(' · '));
    // partes: por pasta, com a 1ª linha de comentário de cada módulo (é onde o autor diz o que ele faz)
    // o comentário do topo: junta as 1as linhas com sentido (pula "=====", o nome do arquivo e o nome do app)
    const cab = descricaoDe;
    const porPasta = {};
    for (const p of ps) { const i = info[p]; if (!i || i.tipo === 'outro') continue; const d = p.includes('/') ? p.slice(0, p.lastIndexOf('/')) : '(raiz)'; (porPasta[d] = porPasta[d] || []).push(p); }
    const partes = [];
    for (const [d, l] of Object.entries(porPasta)) {
      partes.push('📁 ' + d + ' (' + l.length + ')');
      for (const p of l.slice(0, 25)) { const c = cab(txt(p), p); const i = info[p]; partes.push('  - ' + p.split('/').pop() + (c ? ': ' + c : '') + (i && i.tags && i.tags.length ? ' ' + i.tags.join('') : '')); }
      if (l.length > 25) partes.push('  … +' + (l.length - 25));
    }
    const iPartes = out.length;
    // escondido nos grandes: HTML guardado como texto dentro do JS (ferramentas embutidas)
    const esc = [];
    for (const p of [...ps].sort((a, b) => txt(b).length - txt(a).length)) { const t = txt(p); const pag = (t.match(/<!doctype html|<html[\s>]/gi) || []).length; if (t.length > 150000 || pag >= 3) { const nomes = [...t.matchAll(/["']?(?:nome|titulo)["']?\s*:\s*["']([^"'\n<]{3,40})["']/g)].map((m) => m[1]); esc.push('- ' + p + ' (' + Math.round(t.length / 1024) + ' KB' + (pag ? ', ' + pag + ' página(s) HTML guardadas como texto' : '') + ')' + (nomes.length ? ': ' + [...new Set(nomes)].slice(0, 25).join(', ') : '')); } }
    if (esc.length) out.push('ESCONDIDO NOS ARQUIVOS GRANDES (o mapa de funções não enxerga dentro):\n' + esc.slice(0, 8).join('\n'));
    out.push('PARTES (o que cada módulo diz que faz):\n' + partes.join('\n'));
    let t = out.join('\n\n'); if (t.length > 7000) t = t.slice(0, 7000) + '\n…(cortado)';
    return t;
  }
  M.mapa = { analisar, desenho, planoTexto, tipoDe, explicar, descricao: (p) => descricaoDe(M.S.arquivos[p] || '', p) };
})(window.M);
