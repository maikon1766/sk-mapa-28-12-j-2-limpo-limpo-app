/* SK Mapa — 30-ia.js · IA econômica, qualquer modelo.
   Para a IA vai SÓ: o seu prompt (campinho, pode ficar vazio) + o que o botão manda (o plano, ou UM arquivo).
   Nada escondido, sem histórico nos botões. O chat livre manda só as últimas mensagens. */
(function (M) {
  'use strict';
  M.PROV = {
    groq: { nome: 'Groq', url: 'https://api.groq.com/openai/v1/chat/completions', modelo: 'llama-3.3-70b-versatile', tipo: 'oa' },
    gemini: { nome: 'Gemini', modelo: 'gemini-2.0-flash', tipo: 'gemini' },
    openrouter: { nome: 'OpenRouter', url: 'https://openrouter.ai/api/v1/chat/completions', modelo: 'openrouter/auto', tipo: 'oa' },
    deepseek: { nome: 'DeepSeek', url: 'https://api.deepseek.com/chat/completions', modelo: 'deepseek-chat', tipo: 'oa' },
    openai: { nome: 'OpenAI', url: 'https://api.openai.com/v1/chat/completions', modelo: 'gpt-4o-mini', tipo: 'oa' },
    anthropic: { nome: 'Claude', modelo: 'claude-3-5-haiku-latest', tipo: 'claude' },
    ollama: { nome: 'Ollama (no aparelho)', modelo: 'llama3.2', tipo: 'oa', semChave: true },
  };
  let ultimoPedido = null, parar = false;
  async function chamar(msgs, opt) {
    opt = opt || {}; const c = M.cfg, P = M.PROV[c.prov]; if (!P) throw new Error('Escolha a IA em ⚙️.');
    const chave = (c.chaves[c.prov] || '').trim(), modelo = (c.modelo || P.modelo).trim(), sis = (c.prompt || '').trim();
    if (!chave && !P.semChave) throw new Error('Falta a chave da ' + P.nome + ' (⚙️ — fica só no aparelho).');
    ultimoPedido = { prov: P.nome, modelo, sistema: sis, msgs, letras: sis.length + msgs.reduce((a, m) => a + m.content.length, 0), quando: new Date() };
    M.emitir('pedido', ultimoPedido);
    let r, j; const teto = (c.prov === 'anthropic' || c.prov === 'deepseek') ? 8192 : 32000; if (opt.max) opt.max = Math.min(opt.max, teto);
    if (P.tipo === 'gemini') {
      r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(modelo) + ':generateContent', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': chave }, body: JSON.stringify({ contents: msgs.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })), systemInstruction: sis ? { parts: [{ text: sis }] } : undefined, generationConfig: { maxOutputTokens: opt.max || 4096, temperature: 0.3 } }) });
      j = await r.json(); if (!r.ok) throw new Error((j.error && j.error.message) || r.status);
      return ((j.candidates || [])[0]?.content?.parts || []).map((p) => p.text || '').join('');
    }
    if (P.tipo === 'claude') {
      r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-api-key': chave, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' }, body: JSON.stringify({ model: modelo, max_tokens: opt.max || 4096, system: sis || undefined, messages: msgs }) });
      j = await r.json(); if (!r.ok) throw new Error((j.error && j.error.message) || r.status);
      return (j.content || []).map((p) => p.text || '').join('');
    }
    const url = c.prov === 'ollama' ? c.ollama.replace(/\/+$/, '') + '/v1/chat/completions' : P.url;
    const h = { 'Content-Type': 'application/json' }; if (chave) h.Authorization = 'Bearer ' + chave;
    r = await fetch(url, { method: 'POST', headers: h, body: JSON.stringify({ model: modelo, max_tokens: opt.max || 4096, temperature: 0.3, messages: (sis ? [{ role: 'system', content: sis }] : []).concat(msgs) }) });
    j = await r.json().catch(() => ({})); if (!r.ok) throw new Error((j.error && (j.error.message || j.error)) || ('erro ' + r.status));
    return (j.choices || [])[0]?.message?.content || '';
  }
  function nota(titulo, tipo, arquivo, texto, pergunta) { const n = { id: M.uid(), titulo, tipo, arquivo: arquivo || '', texto, pergunta: pergunta || '', quando: new Date().toISOString() }; M.S.notas.unshift(n); M.salvar(); M.emitir('notas'); return n; }
  const corta = (t, n) => (t.length > n ? t.slice(0, n) + '\n… (cortado: o arquivo tem ' + t.length + ' letras)' : t);
  const lang = (p) => (p.split('.').pop() || '').toLowerCase().replace('mjs', 'js').replace('cjs', 'js');
  // ---------- 📝 resumo curtinho de cada arquivo (uma vez; só refaz se o arquivo mudou) ----------
  async function resumirTodos(aoAndar) {
    parar = false; const info = (M.mapaInfo || M.mapa.analisar()).info;
    const lista = Object.values(info).filter((i) => ['componente', 'código', 'página', 'python', 'estilo'].includes(i.tipo) && i.linhas > 3);
    let feitos = 0, pulados = 0, gasto = 0;
    for (let k = 0; k < lista.length; k++) {
      if (parar) break; const p = lista[k].p, t = M.S.arquivos[p], h = M.hash(t);
      if (M.S.resumos[p] && M.S.resumos[p].hash === h) { pulados++; continue; }
      if (aoAndar) aoAndar(k + 1, lista.length, p);
      const msg = 'Resuma este arquivo em ATÉ 3 linhas: o que ele faz e para que serve no projeto. Depois, numa linha, as funções principais. Português, sem enrolação.\n\nArquivo: ' + p + '\n```' + lang(p) + '\n' + corta(t, Math.min(M.cfg.maxArq, 8000)) + '\n```';
      gasto += msg.length;
      const r = await chamar([{ role: 'user', content: msg }], { max: 300 });
      M.S.resumos[p] = { texto: r.trim(), hash: h, quando: new Date().toISOString() }; feitos++; M.salvar();
    }
    M.emitir('resumos'); return { feitos, pulados, gasto, parado: parar };
  }
  // ---------- 🗺 perguntar com o plano (a IA diz ONDE ir) ----------
  async function perguntarPlano(pergunta, comResumo, modo) {
    const plano = modo === 'plano' ? M.mapa.planoTexto(comResumo) : M.mapa.explicar() + (comResumo && Object.keys(M.S.resumos).length ? '\n\nRESUMOS:\n' + Object.entries(M.S.resumos).map(([p, r]) => '- ' + p + ': ' + r.texto.replace(/\s+/g, ' ').slice(0, 200)).join('\n') : '');
    const msg = plano + '\n\nPERGUNTA: ' + pergunta + '\n\nResponda curto e simples. Diga em qual parte (arquivo, e a linha se souber) está o que eu pergunto e o que fazer. Se precisar ver um arquivo, diga qual eu devo abrir e tocar 🔍/💡.';
    const r = await chamar([{ role: 'user', content: msg }]);
    return nota('🗺 ' + pergunta.slice(0, 60), 'plano', '', r, pergunta);
  }
  // ---------- por arquivo ----------
  const PEDE = {
    analisar: ['🔍 Analisar', 'Analise este arquivo: aponte erros, partes quebradas ou arriscadas e o que falta. Para cada um: a LINHA, o problema e o conserto. Curto.'],
    resumir: ['📝 Resumir', 'Resuma este arquivo: o que faz, as funções principais (com a linha) e com quais outros arquivos ele conversa.'],
    explicar: ['💡 Explicar', 'Explique este arquivo de forma simples, para quem não é programador: o que cada parte faz e onde mexer para mudar cada coisa (com a linha).'],
    refatorar: ['🛠 Refatorar', 'Refatore este arquivo SEM mudar o que ele faz: deixe mais limpo e consertado. Devolva o arquivo COMPLETO num ÚNICO bloco de código (```), e depois, em poucas linhas, o que mudou.'],
  };
  async function acaoArquivo(p, tipo, extra) {
    const [nome, pede] = PEDE[tipo]; const t = M.S.arquivos[p];
    const msg = pede + (extra ? '\n\nO QUE EU QUERO: ' + extra : '') + '\n\nArquivo: ' + p + '\n```' + lang(p) + '\n' + (tipo === 'refatorar' ? t : corta(t, M.cfg.maxArq)) + '\n```';
    const r = await chamar([{ role: 'user', content: msg }], { max: tipo === 'refatorar' ? 8192 : 3000 });
    const n = nota(nome + ' — ' + p, tipo, p, r, extra);
    if (tipo === 'refatorar') {
      const blocos = [...r.matchAll(/```[^\n]*\n([\s\S]*?)```/g)].map((m) => m[1]).sort((a, b) => b.length - a.length);
      if (blocos[0] && blocos[0].length > t.length * 0.3) { M.S.rascunhos[p] = { texto: blocos[0].replace(/\n$/, '') + '\n', nota: n.id, quando: new Date().toISOString() }; M.salvar(); M.emitir('notas'); n.rascunho = true; }
    }
    return n;
  }
  // ---------- 🧵 fio da meada (checkpoint) — só quando LIGADO ----------
  // Quando mensagens saem da janela econômica, faz um resumo curtinho delas (somado ao resumo anterior).
  async function atualizarFio(c, ate) {
    const de = c.resumoAte || 0; if (ate <= de && c.resumo) return c.resumo;
    const novas = c.msgs.slice(de, ate).map((m) => (m.role === 'user' ? 'EU: ' : 'IA: ') + (m.content.length > 3000 ? m.content.slice(0, 3000) + ' …' : m.content)).join('\n\n');
    if (!novas.trim()) return c.resumo || '';
    const pede = 'Atualize o RESUMO desta conversa para servir de memória curta. No máximo 12 linhas: o que eu quero, o que já foi decidido/feito, nomes e detalhes importantes, o que falta. Responda só com o resumo, em português.\n\nRESUMO ATÉ AGORA:\n' + (c.resumo || '(nenhum)') + '\n\nMENSAGENS NOVAS:\n' + novas;
    const sis = M.cfg.prompt; M.cfg.prompt = '';
    try { c.resumo = (await chamar([{ role: 'user', content: pede }], { max: 600 })).trim(); c.resumoAte = ate; c.resumoQuando = Date.now(); M.conv.salvar(); }
    finally { M.cfg.prompt = sis; }
    return c.resumo;
  }
  // ---------- 💬 chat livre ----------
  async function chat(texto, anexo) {
    let conteudo = texto; if (anexo && M.S.arquivos[anexo] != null) conteudo += '\n\nArquivo: ' + anexo + '\n```' + lang(anexo) + '\n' + corta(M.S.arquivos[anexo], M.cfg.maxArq) + '\n```';
    const c = M.conv.atual(); c.msgs.push({ role: 'user', content: conteudo, quando: Date.now() }); M.conv.salvar();
    const jan = Math.max(2, M.cfg.msgs);
    try {
      if (M.cfg.fio) { const fora = c.msgs.length - jan; if (fora > 0 && fora - (c.resumoAte || 0) >= Math.max(2, Math.floor(jan / 2))) { M.aviso('🧵 guardando o fio da meada…', '', 30000); await atualizarFio(c, fora); } }
      const hist = c.msgs.slice(-jan).map((m) => ({ role: m.role, content: m.content }));
      while (hist.length > 1 && hist[0].role !== 'user') hist.shift();
      if (M.cfg.fio && c.resumo) hist[0] = { role: 'user', content: '🧵 RESUMO DA CONVERSA ATÉ AQUI (checkpoint):\n' + c.resumo + '\n\n---\n' + hist[0].content };
      if (M.cfg.guia && M.GUIA) hist[0] = { role: 'user', content: '🧭 GUIA DO APP (para me orientar):\n' + M.GUIA + '\n\n---\n' + hist[0].content };
      const r = await chamar(hist); c.msgs.push({ role: 'assistant', content: r, quando: Date.now() }); M.conv.salvar(); return r;
    } catch (e) { c.msgs.pop(); M.conv.salvar(); throw e; }
  }
  async function fioAgora() { const c = M.conv.atual(); c.resumoAte = 0; c.resumo = ''; return atualizarFio(c, c.msgs.length); }
  M.ia = { fioAgora, chamar, resumirTodos, perguntarPlano, acaoArquivo, chat, nota, PEDE, ultimo: () => ultimoPedido, parar: () => { parar = true; } };
})(window.M);
