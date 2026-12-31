/* SK Mapa — 99-app.js · as abas e os botões */
(function (M) {
  'use strict';
  const $ = M.$, E = M.esc;
  let aberto = null, ocupado = false;
  // ---------- texto da IA (markdown simples) ----------
  function md(t) {
    const partes = String(t || '').split(/```([^\n]*)\n([\s\S]*?)```/g); let h = '';
    for (let i = 0; i < partes.length; i++) {
      if (i % 3 === 0) h += partes[i].split(/\n{2,}/).map((b) => '<p>' + E(b).replace(/^### (.*)$/gm, '<b>$1</b>').replace(/^## (.*)$/gm, '<b>$1</b>').replace(/^# (.*)$/gm, '<b>$1</b>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\n/g, '<br>') + '</p>').join('');
      else if (i % 3 === 2) h += '<div class="cbx" data-lang="' + E(partes[i - 1].trim()) + '"><div class="cbar"><span>' + E(partes[i - 1].trim() || 'código') + '</span><button class="bt p" data-cbx="copiar">📋</button><button class="bt p" data-cbx="salvar">💾 Salvar</button><button class="bt p" data-cbx="rodar">▶</button><button class="bt p" data-cbx="criar">✨</button><button class="bt p" data-cbx="baixar">⬇</button></div><pre><code>' + E(partes[i]) + '</code></pre></div>';
    }
    return '<div class="md">' + h + '</div>';
  }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-copia]'); if (b) M.copiar(b.nextElementSibling.textContent); });
  // 💾 códigos do chat: salvar no projeto (sem projeto aberto cria "meus-codigos"), ▶ rodar, ✨ levar ao Criar, ⬇ baixar
  const EXT = { html: 'html', htm: 'html', javascript: 'js', js: 'js', jsx: 'jsx', ts: 'ts', tsx: 'tsx', typescript: 'ts', css: 'css', python: 'py', py: 'py', json: 'json', bash: 'sh', sh: 'sh', shell: 'sh', md: 'md', markdown: 'md', sql: 'sql', xml: 'xml', svg: 'svg', yaml: 'yml', yml: 'yml', txt: 'txt' };
  function infoBloco(cx) {
    const l = cx.dataset.lang || '', code = cx.querySelector('code').textContent;
    const fp = (/filepath:\s*(\S+)/.exec(l) || [])[1] || (/(?:^|\s)([\w.\/-]+\.[a-z0-9]{1,5})\s*$/i.exec(l) || [])[1] || '';
    let lang = (l.split(/\s+/)[0] || '').toLowerCase(); if (!EXT[lang] && fp) lang = fp.split('.').pop().toLowerCase();
    if (!EXT[lang]) lang = /^\s*<(!doctype|html|head|body|div)/i.test(code) ? 'html' : /^\s*(def |import |from \w+ import|print\()/m.test(code) ? 'py' : /^\s*[{\[]/.test(code) ? 'json' : 'txt';
    return { code, fp, lang, ext: EXT[lang] || lang };
  }
  function paginaDe(x) { if (x.ext === 'html' || x.ext === 'svg') return x.code; if (x.ext === 'js') return '<!doctype html><meta charset="utf-8"><pre id=o style="white-space:pre-wrap;font:14px monospace"></pre><script>var o=document.getElementById("o");console.log=function(){o.textContent+=[].map.call(arguments,function(a){return typeof a==="object"?JSON.stringify(a,null,1):a}).join(" ")+"\\n"};window.onerror=function(m,s,l){o.textContent+="❌ ERRO: "+m+" (linha "+l+")\\n"};<\/script><script>' + x.code.replace(/<\/script/gi, '<\\/script') + '<\/script>'; if (x.ext === 'css') return '<!doctype html><style>' + x.code + '</style><h1>Título</h1><p>Texto com <a href="#">link</a>.</p><button>Botão</button><input placeholder="campo">'; return ''; }
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-cbx]'); if (!b) return; const cx = b.closest('.cbx'); const x = infoBloco(cx), acao = b.dataset.cbx;
    if (acao === 'copiar') return M.copiar(x.code);
    if (acao === 'baixar') return M.baixar((x.fp ? x.fp.split('/').pop() : 'codigo.' + x.ext), new Blob([x.code], { type: 'text/plain' }));
    if (acao === 'rodar') { const h = paginaDe(x); if (!h) return M.aviso('▶ Roda HTML, JS e CSS aqui. Este é ' + x.lang + ': use ⌨ Terminal para rodar.'); modal('<h2>▶ Rodando</h2><iframe id="cbxF" sandbox="allow-scripts allow-forms allow-modals" style="width:100%;height:65vh;border:1px solid #e5e7eb;border-radius:10px;background:#fff"></iframe>'); $('#cbxF').srcdoc = h; return; }
    if (acao === 'criar') { const nome = x.fp || 'index.' + x.ext; if (x.ext === 'html' && !M.criar.arquivos()) { M.criar.usarArquivo(nome, x.code); } else { const D = M.criar.D; const at = Object.assign({}, M.criar.arquivos() || {}); at[nome] = x.code; D.modo = 'varios'; D.versoes = D.versoes.slice(0, D.atual + 1); D.versoes.push({ arquivos: at, mudou: [nome], pedido: '(código do chat: ' + nome + ')', nota: '', quando: Date.now() }); D.atual = D.versoes.length - 1; M.criar.salvar(); } $('#modal').hidden = true; irPara('criar'); M.aviso('✨ No Criar: veja a prévia e peça mudanças.'); return; }
    if (acao === 'salvar') {
      let nome = prompt('Salvar com que nome?' + (M.S.nome ? ' (no projeto ' + M.S.nome + ')' : ' (vai para o projeto "meus-codigos")'), x.fp || 'codigo-' + new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '') + '.' + x.ext);
      if (!nome) return; nome = nome.trim().replace(/^\/+/, '');
      if (!M.S.nome) { const tem = (await M.projetos()).includes('meus-codigos'); if (tem) await M.abrirProjeto('meus-codigos'); else M.novoProjeto('meus-codigos', {}); }
      if (M.S.arquivos[nome] != null && M.S.arquivos[nome] !== x.code && !confirm('Já existe ' + nome + '. Trocar pelo novo? (o antigo fica no ↩ dos 📒 Rascunhos)')) return;
      if (M.S.arquivos[nome] != null && M.S.arquivos[nome] !== x.code) { M.S.rascunhos[nome] = { texto: x.code, original: M.S.arquivos[nome], aplicado: true, quando: Date.now() }; }
      M.S.arquivos[nome] = x.code; M.mapa.analisar(); M.salvarJa(); cabecalho(); M.aviso('💾 Salvo: ' + nome + ' no projeto ' + M.S.nome + ' (📁 Projeto)', '', 5000);
    }
  });
  function modal(html, fala) { $('#mcx').innerHTML = html + '<div class="lin" style="margin-top:10px">' + (fala ? '<button class="bt f" id="mOuvir">🔊 Ouvir</button>' : '') + '<button class="bt" data-x>Fechar</button></div>'; $('#modal').hidden = false; if (fala) { $('#mOuvir').onclick = () => (M.voz.falando() ? M.voz.parar() : M.voz.falar(fala)); if (M.cfg.lerSozinho) M.voz.falar(fala); } }
  $('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal' || e.target.closest('[data-x]')) { $('#modal').hidden = true; M.voz.parar(); } });
  async function trabalho(rotulo, f) {
    if (ocupado) return M.aviso('Espere terminar o que está fazendo.');
    ocupado = true; M.aviso('⏳ ' + rotulo, '', 60000);
    try { return await f(); } catch (e) { M.aviso('❌ ' + e.message, 'ruim', 7000); } finally { ocupado = false; setTimeout(() => { if (!ocupado) { const a = $('#aviso'); if (/^⏳/.test(a.textContent)) a.style.display = 'none'; } }, 300); }
  }
  // ---------- abas ----------
  const ABAS = { proj: pintarProj, criar: pintarCriar, mapa: pintarMapa, ia: pintarIA, notas: pintarNotas, previa: pintarPrevia, term: pintarTerm, cfg: pintarCfg };
  let aba = 'proj';
  $('#abas').onclick = (e) => { const b = e.target.closest('[data-a]'); if (b) irPara(b.dataset.a); };
  function irPara(a) { aba = a; M.$$('#abas button').forEach((x) => x.classList.toggle('on', x.dataset.a === a)); Object.keys(ABAS).forEach((k) => ($('#a-' + k).hidden = k !== a)); ABAS[a](); M.voz.enfeitar($('#a-' + a)); window.scrollTo(0, 0); try { document.body.scrollTop = 0; } catch (e) {} }
  M.irPara = irPara;
  function cabecalho() { $('#pnome').textContent = M.S.nome ? '📦 ' + M.S.nome + ' · ' + Object.keys(M.S.arquivos).length + ' arquivos' : 'nenhum projeto'; $('#vers').textContent = M.versao; }
  // ======================= 📁 PROJETO =======================
  async function pintarProj() {
    const el = $('#a-proj'); const lista = await M.projetos();
    el.innerHTML = '<div class="card"><h2>Importar</h2><label class="bt f">📦 Projeto .zip<input type="file" id="iZip" accept=".zip,application/zip" hidden></label><label class="bt">📁 Pasta<input type="file" id="iPasta" webkitdirectory multiple hidden></label><button class="bt" id="iGh">🐙 Do repositório (GitHub)</button><div id="ghBox"></div><p class="m" id="iSt">Só os arquivos de texto entram (sem node_modules). Tudo fica salvo sozinho no aparelho.</p></div>' +
      (lista.length ? '<div class="card"><h2>Projetos guardados</h2>' + lista.map((n) => '<div class="it lin"><b style="flex:1">' + E(n) + (n === M.S.nome ? ' ✅' : '') + '</b><button class="bt p" data-abre="' + E(n) + '">Abrir</button><button class="bt p" data-apaga="' + E(n) + '">🗑</button></div>').join('') + '</div>' : '') +
      (M.S.nome ? '<div class="card"><h2>Arquivos de ' + E(M.S.nome) + '</h2><input type="text" id="busca" placeholder="🔎 Procurar arquivo"><div class="arv" id="arv"></div></div><div class="card" id="ver" hidden></div>' : '');
    $('#iZip').onchange = async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; await trabalho('abrindo ' + f.name, async () => { const r = await M.importar.deZip(f); M.aviso('✅ ' + r.n + ' arquivos (' + r.pulados + ' que não são texto ficaram de fora)'); pintarProj(); }); };
    $('#iPasta').onchange = async (e) => { const fs = [...e.target.files]; e.target.value = ''; if (!fs.length) return; await trabalho('lendo a pasta', async () => { const r = await M.importar.dePasta(fs); M.aviso('✅ ' + r.n + ' arquivos'); pintarProj(); }); };
    $('#iGh').onclick = () => pintarGh();
    el.querySelectorAll('[data-abre]').forEach((b) => (b.onclick = async () => { await M.abrirProjeto(b.dataset.abre); pintarProj(); }));
    el.querySelectorAll('[data-apaga]').forEach((b) => (b.onclick = async () => { if (!confirm('Apagar o projeto "' + b.dataset.apaga + '" deste aparelho? (as notas dele também)')) return; await M.apagarProjeto(b.dataset.apaga); if (M.S.nome === b.dataset.apaga) M.S = { nome: '', arquivos: {}, notas: [], rascunhos: {}, resumos: {}, chat: [], log: [] }; cabecalho(); pintarProj(); }));
    if (M.S.nome) { arvore(''); $('#busca').oninput = (e) => arvore(e.target.value); if (aberto && M.S.arquivos[aberto] != null) verArq(aberto); }
  }
  function arvore(q) {
    const ps = Object.keys(M.S.arquivos).sort().filter((p) => !q || p.toLowerCase().includes(q.toLowerCase())); let ult = null, h = '';
    for (const p of ps) { const d = p.includes('/') ? p.slice(0, p.lastIndexOf('/')) : ''; if (d !== ult) { h += '<div class="pasta">📁 ' + E(d || '(raiz)') + '</div>'; ult = d; } h += '<div class="arq' + (p === aberto ? ' on' : '') + '" data-p="' + E(p) + '"><span>' + (M.S.rascunhos[p] ? (M.S.rascunhos[p].aplicado ? '✅ ' : '✏️ ') : '') + E(p.split('/').pop()) + '</span><span class="m">' + M.kb(M.S.arquivos[p].length) + (M.S.resumos[p] ? ' · 📝' : '') + '</span></div>'; }
    $('#arv').innerHTML = h || '<p class="m">Nada.</p>';
    $('#arv').onclick = (e) => { const a = e.target.closest('[data-p]'); if (a) { aberto = a.dataset.p; arvore($('#busca').value); verArq(aberto); } };
  }
  function botoesIA(p) { return Object.entries(M.ia.PEDE).map(([k, v]) => '<button class="bt p" data-ia="' + k + '" data-p="' + E(p) + '">' + v[0] + '</button>').join('') + '<button class="bt p" data-ia="chat" data-p="' + E(p) + '">💬 Levar ao chat</button>'; }
  function verArq(p) {
    const el = $('#ver'); if (!el) return; el.hidden = false; const t = M.S.arquivos[p], info = (M.mapaInfo || M.mapa.analisar()).info[p] || { funcoes: [] }, r = M.S.resumos[p];
    el.innerHTML = '<h2>' + E(p) + '</h2><p class="m">' + t.split('\n').length + ' linhas · ' + M.kb(t.length) + (info.usa && info.usa.length ? ' · usa: ' + info.usa.map(E).join(', ') : '') + (info.usadoPor && info.usadoPor.length ? ' · usado por: ' + info.usadoPor.map(E).join(', ') : '') + '</p>' +
      (r ? '<p>📝 ' + E(r.texto) + '</p>' : '') + '<div class="lin">' + botoesIA(p) + '<button class="bt p" id="edita">✏️ Editar</button>' + (/\.(md|markdown|txt)$/i.test(p) ? '<button class="bt p" id="vPag">📄 Página</button>' : '') + '</div>' +
      '<input type="text" id="extra" placeholder="(opcional) o que você quer — ex.: deixar o botão salvar funcionando" style="margin:6px 0">' +
      (info.funcoes.length ? '<p class="m">Funções: ' + info.funcoes.map((f) => '<a href="#" data-lin="' + f.lin + '">' + E(f.nome) + ':' + f.lin + '</a>').join(' · ') + '</p>' : '') +
      '<pre class="cod" id="cod">' + E(t).split('\n').map((l, i) => '<span id="L' + (i + 1) + '"><span class="m" style="user-select:none">' + String(i + 1).padStart(4) + '  </span>' + l + '</span>').join('\n') + '</pre>';
    el.querySelectorAll('[data-lin]').forEach((a) => (a.onclick = (e) => { e.preventDefault(); const s = $('#L' + a.dataset.lin); if (s) { s.scrollIntoView({ block: 'center' }); s.style.background = '#fef3c7'; } }));
    if ($('#vPag')) $('#vPag').onclick = () => mostrarPagina(t, p.split('/').pop().replace(/\.\w+$/, ''));
    $('#edita').onclick = () => { el.querySelector('#cod').outerHTML = '<textarea id="txt" rows="22" style="font:13px ui-monospace,monospace">' + E(t) + '</textarea><div class="lin"><button class="bt f" id="grava">💾 Guardar</button><button class="bt" id="cancela">Cancelar</button></div>'; $('#grava').onclick = () => { M.S.arquivos[p] = $('#txt').value; M.mapa.analisar(); M.salvar(); M.aviso('💾 Guardado'); verArq(p); }; $('#cancela').onclick = () => verArq(p); };
  }
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-ia]'); if (!b) return; const p = b.dataset.p, k = b.dataset.ia, extra = ($('#extra') || {}).value || '';
    if (k === 'chat') { chatAnexo = p; irPara('ia'); M.aviso('📎 ' + p + ' vai junto na próxima mensagem do chat'); return; }
    const t = M.S.arquivos[p]; const est = M.tok((M.cfg.prompt || '') + (k === 'refatorar' ? t : t.slice(0, M.cfg.maxArq)));
    await trabalho(M.ia.PEDE[k][0] + ' ' + p + ' (~' + est + ' tokens)…', async () => { const n = await M.ia.acaoArquivo(p, k, extra); modal('<h2>' + E(n.titulo) + '</h2>' + (n.rascunho ? '<p>✏️ <b>Virou rascunho</b> — veja a diferença e aplique em 📒 Notas.</p>' : '') + md(n.texto), n.texto); if (aba === 'proj') pintarProj(); });
  });
  // ---------- GitHub ----------
  async function pintarGh() {
    const box = $('#ghBox');
    if (!M.cfg.ghTok) { box.innerHTML = '<div class="card"><p class="m">Cole o token do GitHub uma vez (fica só neste aparelho):</p><input type="password" id="ghT" placeholder="ghp_… ou github_pat_…"><button class="bt f" id="ghOk">Guardar</button></div>'; $('#ghOk').onclick = () => { M.cfg.ghTok = $('#ghT').value.trim(); M.salvarCfg(); pintarGh(); }; return; }
    box.innerHTML = '<div class="card"><input type="text" id="ghQ" placeholder="🔎 Procurar repositório"><div id="ghL" class="m">⏳ buscando seus repositórios…</div></div>';
    try {
      const rs = await M.importar.repos();
      const pinta = () => { const q = $('#ghQ').value.toLowerCase(); $('#ghL').innerHTML = rs.filter((r) => r.full_name.toLowerCase().includes(q)).slice(0, 60).map((r) => '<div class="it lin"><span style="flex:1">' + (r.private ? '🔒 ' : '') + E(r.full_name) + ' <span class="m">' + new Date(r.pushed_at).toLocaleDateString('pt-BR') + '</span></span><button class="bt p" data-rep="' + E(r.full_name) + '">Puxar</button></div>').join('') || 'Nenhum.'; };
      $('#ghQ').oninput = pinta; pinta();
      $('#ghL').onclick = async (e) => { const b = e.target.closest('[data-rep]'); if (!b) return; await trabalho('puxando ' + b.dataset.rep, async () => { const r = await M.importar.deRepo(b.dataset.rep, '', (i, n, p) => M.aviso('⏳ ' + i + '/' + n + ' ' + p, '', 60000)); M.aviso('✅ ' + r.n + ' arquivos do repositório'); pintarProj(); }); };
    } catch (er) { $('#ghL').innerHTML = '❌ ' + E(er.message) + ' <button class="bt p" id="ghTroca">Trocar token</button>'; $('#ghTroca').onclick = () => { M.cfg.ghTok = ''; M.salvarCfg(); pintarGh(); }; }
  }
  // ======================= ✨ CRIAR DO ZERO =======================
  function pintarCriar() {
    const el = $('#a-criar'), C = M.criar, D = C.D, v = D.versoes[D.atual], varios = D.modo === 'varios', temArq = M.S.nome && Object.keys(M.S.arquivos).length;
    const at = C.arquivos();
    el.innerHTML = '<div class="card"><h2>✨ Criar do zero</h2>' +
      (!v ? '<div class="lin"><button class="bt ' + (!varios ? 'f' : 'p') + '" data-modo="html" style="flex:1">📄 Um HTML só</button><button class="bt ' + (varios ? 'f' : 'p') + '" data-modo="varios" style="flex:1">🌳 Vários arquivos (qualquer formato)</button></div>' : '') +
      '<p class="m">' + (varios ? 'A IA cria os arquivos que precisar (html, js, py, md, json…), em pastas. Você vê a <b>árvore</b> e muda <b>um arquivo por vez</b> (gasta pouco) ou o projeto todo.' : 'A IA faz <b>um arquivo HTML só</b>, que já aparece funcionando aqui embaixo.') + ' Tudo salva sozinho.</p>' +
      '<textarea id="crP" rows="3" placeholder="' + (v ? 'O que mudar? (no projeto todo — ou toque 🔁 num arquivo da árvore)' : varios ? 'Ex.: um script Python que junta PDFs, com um README explicando' : 'Ex.: um app para marcar os prazos dos meus processos') + '"></textarea>' +
      '<div class="lin"><button class="bt f" id="crGo" style="flex:1;font-size:17px;padding:12px">' + (v ? '🔁 Mudar' + (varios ? ' o projeto' : '') : '✨ Criar') + '</button>' + (v ? '<button class="bt p" id="crNovo">🆕 Começar outro</button>' : '') + '</div>' +
      (!v && temArq ? '<div class="lin"><button class="bt p" id="crUsaProj" style="flex:1">🌳 Trazer o projeto aberto (' + E(M.S.nome) + ') para mexer aqui</button></div>' + (!varios && Object.keys(M.S.arquivos).some((p) => /\.html?$/i.test(p)) ? '<div class="lin"><select id="crArq" style="flex:1">' + Object.keys(M.S.arquivos).filter((p) => /\.html?$/i.test(p)).map((p) => '<option>' + E(p) + '</option>').join('') + '</select><button class="bt p" id="crUsa">✏️ Mexer neste HTML</button></div>' : '') : '') +
      '<p class="m">IA: ' + E((M.PROV[M.cfg.prov] || {}).nome || '?') + ' · ' + E(M.cfg.modelo || '') + ' (troque em 🤖 IA)</p></div>' +
      (v ? '<div class="card"><div class="lin"><b style="flex:1">Versão ' + (D.atual + 1) + ' de ' + D.versoes.length + '</b><button class="bt p" id="crVolta"' + (D.atual > 0 ? '' : ' disabled') + '>↩ Anterior</button><button class="bt p" id="crFrente"' + (D.atual < D.versoes.length - 1 ? '' : ' disabled') + '>↪</button></div><p class="m">Pedido: ' + E(v.pedido) + (v.mudou ? ' · mudou: ' + v.mudou.map(E).join(', ') : '') + '</p>' + (v.nota ? '<p>' + E(v.nota) + '</p>' : '') +
        (at ? '<h3>🌳 Arquivos (' + Object.keys(at).length + ')</h3><div class="arv">' + arvoreCriar(at, v.mudou || []) + '</div><div id="crArqBox"></div>' : '') +
        ((at ? C.entrada() : true) ? '<h3>👁 Prévia' + (at ? ' (' + E(C.entrada()) + ')' : '') + '</h3><iframe id="crPrev" title="prévia" sandbox="allow-scripts allow-forms allow-modals allow-downloads" style="width:100%;height:65vh;border:1px solid #e5e7eb;border-radius:10px;background:#fff"></iframe><div id="crErros"></div>' : '<p class="m">(sem página HTML para prévia — veja os arquivos na árvore)</p>') +
        '<label class="m">Nome</label><input type="text" id="crNome" value="' + E(D.nome) + '">' +
        '<div class="lin"><button class="bt f" id="crBaixa">⬇ Baixar ' + (at ? '.zip' : '.html') + '</button><button class="bt" id="crComp">📤 Compartilhar</button><button class="bt" id="crProj">📁 Virar projeto</button>' + (!at ? '<button class="bt p" id="crCod">👁 Código</button>' : '') + '<button class="bt p" id="crRoda">▶ Rodar de novo</button></div></div>' : '');
    const errosUI = () => { const x = $('#crErros'); if (!x) return; x.innerHTML = D.erros.length ? '<div class="card" style="border-color:#fecaca"><b>🐞 ' + D.erros.length + ' erro(s) na prévia</b>' + D.erros.slice(-5).map((t) => '<div class="log erro">' + E(t) + '</div>').join('') + '<button class="bt f" id="crConserta">🛠 Pedir para consertar</button></div>' : '<p class="m">✅ Nenhum erro na prévia.</p>'; const b = $('#crConserta'); if (b) b.onclick = () => fazer('Conserte estes erros que apareceram ao rodar:\n' + D.erros.slice(-8).join('\n')); };
    const rodar = () => { const f = $('#crPrev'); if (!f) return; D.erros = []; errosUI(); f.srcdoc = C.previa(); };
    const pinta = () => { pintarCriar(); M.voz.enfeitar(el); };
    async function fazer(t, soArq) { await trabalho(soArq ? 'mudando ' + soArq + '…' : v ? 'mudando…' : 'criando… (pode levar 1 minuto)', async () => { if (D.modo === 'varios') await C.pedirVarios(t, soArq); else await C.pedir(t); localStorage.removeItem('skmapa:rascunhoCriar'); M.aviso('✅ Versão ' + (C.D.atual + 1) + ' pronta', '', 4000); pinta(); }); }
    $('#crP').value = localStorage.getItem('skmapa:rascunhoCriar') || ''; $('#crP').oninput = () => { try { localStorage.setItem('skmapa:rascunhoCriar', $('#crP').value); } catch (e) {} };
    el.querySelectorAll('[data-modo]').forEach((b) => (b.onclick = () => { D.modo = b.dataset.modo; C.salvar(); pinta(); }));
    $('#crGo').onclick = () => { const t = $('#crP').value.trim(); if (!t) return M.aviso('Diga (🎤) ou escreva o que você quer'); fazer(t); };
    if ($('#crNovo')) $('#crNovo').onclick = () => { if (!confirm('Começar outro? (este fica guardado se você ⬇ baixar ou 📁 virar projeto antes)')) return; C.comecarDeNovo(); pinta(); };
    if ($('#crUsa')) $('#crUsa').onclick = () => { const p = $('#crArq').value; C.usarArquivo(p, M.S.arquivos[p]); pinta(); };
    if ($('#crUsaProj')) $('#crUsaProj').onclick = () => { D.modo = 'varios'; D.nome = M.S.nome; D.versoes.push({ arquivos: JSON.parse(JSON.stringify(M.S.arquivos)), pedido: '(projeto ' + M.S.nome + ')', nota: '', quando: Date.now() }); D.atual = D.versoes.length - 1; C.salvar(); pinta(); };
    if (!v) return;
    $('#crVolta').onclick = () => { C.voltar(); pinta(); };
    $('#crFrente').onclick = () => { C.avancar(); pinta(); };
    $('#crNome').oninput = (e) => { D.nome = e.target.value.trim() || 'meu-app'; C.salvar(); };
    const nomeArq = () => D.nome.replace(/[^\w\-]+/g, '-') || 'meu-app';
    const pacote = async () => { if (!at) return { nome: nomeArq() + '.html', blob: new Blob([C.html()], { type: 'text/html' }) }; const z = new JSZip(); for (const [p, t] of Object.entries(at)) z.file(nomeArq() + '/' + p, t); return { nome: nomeArq() + '.zip', blob: await z.generateAsync({ type: 'blob' }) }; };
    $('#crBaixa').onclick = async () => { const x = await pacote(); M.baixar(x.nome, x.blob); };
    $('#crComp').onclick = async () => { const x = await pacote(); M.compartilhar(x.nome, x.blob); };
    if ($('#crCod')) $('#crCod').onclick = () => modal('<h2>👁 ' + E(D.nome) + '.html</h2><p class="m">' + C.html().split('\n').length + ' linhas</p><div class="lin"><button class="bt p" id="crCopia">📋 Copiar</button></div><pre class="cod" style="max-height:60vh">' + E(C.html()) + '</pre>');
    document.addEventListener('click', function cp(e) { if (e.target.id === 'crCopia') { M.copiar(C.html()); document.removeEventListener('click', cp); } });
    $('#crProj').onclick = () => { M.novoProjeto(nomeArq(), at ? JSON.parse(JSON.stringify(at)) : { 'index.html': C.html() }); M.aviso('📁 Virou o projeto "' + nomeArq() + '" — veja em 📁 Projeto, 🗺 Mapa, 👁 Prévia.'); };
    $('#crRoda').onclick = rodar;
    if (at) el.querySelector('.arv').onclick = (e) => { const a = e.target.closest('[data-cp]'); if (a) abrirArqCriar(a.dataset.cp); };
    function abrirArqCriar(p) {
      const t = at[p], box = $('#crArqBox');
      box.innerHTML = '<div class="card"><h3>📄 ' + E(p) + ' <span class="m">' + t.split('\n').length + ' linhas</span></h3><textarea id="crMuda" rows="2" placeholder="O que mudar SÓ neste arquivo?"></textarea><div class="lin"><button class="bt f" id="crMudaGo">🔁 Mudar só este</button><button class="bt p" id="crEd">✏️ Editar eu mesmo</button>' + (/\.md$/i.test(p) ? '<button class="bt p" id="crPag">📄 Página</button>' : '') + '<button class="bt p" id="crCopA">📋</button><button class="bt p" id="crFecha">✖</button></div><pre class="cod" style="max-height:45vh">' + E(t) + '</pre></div>';
      M.voz.enfeitar(box); box.scrollIntoView({ block: 'start' });
      $('#crMudaGo').onclick = () => { const x = $('#crMuda').value.trim(); if (!x) return M.aviso('Diga (🎤) o que mudar neste arquivo'); fazer(x, p); };
      $('#crCopA').onclick = () => M.copiar(t); $('#crFecha').onclick = () => (box.innerHTML = '');
      if ($('#crPag')) $('#crPag').onclick = () => mostrarPagina(t, p.split('/').pop().replace(/\.md$/i, ''));
      $('#crEd').onclick = () => { box.querySelector('pre').outerHTML = '<textarea id="crTxt" rows="18" style="font:13px ui-monospace,monospace">' + E(t) + '</textarea><button class="bt f" id="crGrava">💾 Guardar</button>'; $('#crGrava').onclick = () => { C.editarArq(p, $('#crTxt').value); M.aviso('💾 Guardado'); pinta(); }; };
    }
    M.on('criarErro', () => { if (aba === 'criar') errosUI(); });
    rodar();
  }
  function arvoreCriar(at, mudou) { let ult = null, h = ''; for (const p of Object.keys(at).sort()) { const d = p.includes('/') ? p.slice(0, p.lastIndexOf('/')) : ''; if (d !== ult) { h += '<div class="pasta">📁 ' + E(d || '(raiz)') + '</div>'; ult = d; } h += '<div class="arq" data-cp="' + E(p) + '"><span>' + (mudou.includes(p) ? '🆕 ' : '') + E(p.split('/').pop()) + '</span><span class="m">' + M.kb(at[p].length) + ' · 🔁</span></div>'; } return h; }
  // 📄 página tipo playground (de um .md ou de uma resposta da IA)
  function mostrarPagina(md, nome) {
    const h = M.md.pagina(md, nome); const n = (nome || 'pagina').replace(/[^\w\-]+/g, '-') + '.html';
    modal('<h2>📄 ' + E(nome || 'Página') + '</h2><div class="lin"><button class="bt f" id="pgB">⬇ Baixar</button><button class="bt" id="pgC">📤 Compartilhar</button></div><iframe id="pgF" sandbox="allow-scripts allow-modals allow-downloads allow-popups" style="width:100%;height:65vh;border:1px solid #e5e7eb;border-radius:10px;background:#fff"></iframe>');
    $('#pgF').srcdoc = h; $('#pgB').onclick = () => M.baixar(n, new Blob([h], { type: 'text/html' })); $('#pgC').onclick = () => M.compartilhar(n, new Blob([h], { type: 'text/html' }));
  }
  M.on('irPrevia', (p) => { irPara('previa'); if (p && $('#pv')) { $('#pv').value = p; } if ($('#pvR')) $('#pvR').click(); });
  M.on('mostrarPagina', (x) => mostrarPagina(x.md, x.nome));
  // ======================= 🗺 MAPA =======================
  let modoDes = 'arquivos';
  function pintarMapa() {
    const el = $('#a-mapa'); if (!M.S.nome) { el.innerHTML = '<div class="card">Importe um projeto em 📁 Projeto.</div>'; return; }
    const { info, rotas } = M.mapa.analisar(); const vs = Object.values(info); const nF = vs.reduce((a, i) => a + i.funcoes.length, 0);
    const d = M.mapa.desenho(modoDes);
    // 28/12: mapa em LISTA (cabe no celular): pasta → arquivos; toque no arquivo e ele mostra o que USA e QUEM USA ele
    const pastas = {}; for (const i of vs.sort((a, b) => a.p.localeCompare(b.p))) { const dd = i.p.includes('/') ? i.p.slice(0, i.p.lastIndexOf('/')) : '(raiz)'; (pastas[dd] = pastas[dd] || []).push(i); }
    const linhaArq = (i) => '<div class="mapa-arq" data-ma="' + E(i.p) + '"><div class="lin" style="flex-wrap:nowrap"><b style="flex:1;min-width:0;overflow-wrap:anywhere">📄 ' + E(i.p.split('/').pop()) + '</b><span class="m" style="white-space:nowrap">' + i.linhas + ' l.' + (i.usa.length ? ' · ➡' + i.usa.length : '') + (i.usadoPor.length ? ' · ⬅' + i.usadoPor.length : '') + '</span></div>' + (() => { const dsc = M.mapa.descricao(i.p); return dsc ? '<div style="font-size:14px;color:#374151">' + E(dsc.slice(0, 120)) + '</div>' : ''; })() + (i.tags.length ? '<div class="m">' + i.tags.join(' ') + '</div>' : '') + '</div>';
    el.innerHTML = '' +
      '<div class="card"><h2>🖼 Desenho do projeto</h2><p class="m">As setas mostram quem usa quem. Toque numa caixa e o arquivo abre na lista embaixo.</p><div class="lin"><button class="bt ' + (M.cfg.desenhoReal ? 'p' : 'f') + '" data-dz="0">📱 Caber na tela</button><button class="bt ' + (M.cfg.desenhoReal ? 'f' : 'p') + '" data-dz="1">🔍 Tamanho real (arraste para o lado)</button></div><div class="lin"><button class="bt p" data-des="arquivos">Por arquivo</button><button class="bt p" data-des="pastas">Por pasta</button><button class="bt p" id="bPng">🖼 ⬇ Imagem PNG</button><button class="bt p" id="bPngC">📤 Compartilhar imagem</button></div>' + (d.porPasta && modoDes === 'arquivos' ? '<p class="m">Muitos arquivos: mostrando por pasta.</p>' : '') + '<div class="svgbox' + (M.cfg.desenhoReal ? '' : ' svgcabe') + '" id="svg">' + d.svg + '</div></div>' +
      '<div class="card"><h2>🗺 Mapa do projeto</h2><p class="m">' + vs.length + ' arquivos · ' + nF + ' funções · ' + rotas.length + ' rotas. Toque num arquivo: aparece o que ele <b>usa</b> (➡) e <b>quem usa</b> ele (⬅).</p>' +
      '<input type="text" id="mq" placeholder="🔎 Procurar arquivo (ex.: login, banco, chat)" style="margin:4px 0 8px">' +
      '<div id="mapaLista">' + Object.entries(pastas).map(([dd, l]) => '<details class="mapa-pasta"' + (Object.keys(pastas).length <= 4 ? ' open' : '') + '><summary>📁 ' + E(dd) + ' <span class="m">(' + l.length + ')</span></summary>' + l.map(linhaArq).join('') + '</details>').join('') + '</div></div>' +

      '<div class="card"><h2>📖 Explicar o ambiente</h2><p class="m">Um resumo curto: o que é, como abrir, telas e botões, o que cada parte faz e o que está escondido nos arquivos grandes. É isso que vale levar para outra IA (Haiku, Claude…).</p><div class="lin"><button class="bt f" id="bExp">📖 Ver</button><button class="bt p" id="bExpC">📋 Copiar</button><button class="bt p" id="bExpB">⬇ .md</button></div></div>' +
      '<div class="card"><h2>📋 Plano de funções</h2><div class="lin"><button class="bt p" id="bPlano">📋 Copiar o plano (para a IA)</button><button class="bt p" id="bPlanoMd">⬇ Plano (.md)</button></div><input type="text" id="pq" placeholder="🔎 Procurar arquivo ou função (ex.: salvar, login, fetch)" style="margin:6px 0"><div id="plano"></div></div>';
    el.querySelectorAll('[data-des]').forEach((b) => (b.onclick = () => { modoDes = b.dataset.des; pintarMapa(); }));
    // toque no arquivo: abre ali mesmo com ➡ usa / ⬅ usado por / funções / botões
    const abrirMapaArq = (bx) => {
      const p = bx.dataset.ma, i = info[p]; const ja = bx.querySelector('.mapa-det'); if (ja) { ja.remove(); return; }
      el.querySelectorAll('.mapa-det').forEach((x) => x.remove());
      const lk = (l) => l.length ? l.map((q) => '<a href="#" data-vai2="' + E(q) + '">' + E(q.split('/').pop()) + '</a>').join(' · ') : '<span class="m">nenhum</span>';
      const det = document.createElement('div'); det.className = 'mapa-det';
      det.innerHTML = '<div><b>➡ usa:</b> ' + lk(i.usa) + '</div><div><b>⬅ quem usa ele:</b> ' + lk(i.usadoPor) + '</div>' + (M.S.resumos[p] ? '<div>📝 ' + E(M.S.resumos[p].texto.slice(0, 300)) + '</div>' : '') + (i.funcoes.length ? '<div class="m">🔧 ' + i.funcoes.slice(0, 15).map((f) => E(f.nome) + ':' + f.lin).join(' · ') + (i.funcoes.length > 15 ? ' … +' + (i.funcoes.length - 15) : '') + '</div>' : '') +
        '<div class="lin"><button class="bt p f" data-mab="abrir">👁 Abrir</button><button class="bt p" data-mab="explicar">💡 Explicar</button><button class="bt p" data-mab="chat">💬 Levar ao chat</button></div>';
      bx.appendChild(det); det.scrollIntoView({ block: 'nearest' });
    };
    $('#mapaLista').onclick = (e) => {
      const v2 = e.target.closest('[data-vai2]'); if (v2) { e.preventDefault(); const alvo = el.querySelector('[data-ma="' + CSS.escape(v2.dataset.vai2) + '"]'); if (alvo) { const dt = alvo.closest('details'); if (dt) dt.open = true; abrirMapaArq(alvo); alvo.scrollIntoView({ block: 'center' }); } return; }
      const bt = e.target.closest('[data-mab]'); if (bt) { const p = bt.closest('[data-ma]').dataset.ma; if (bt.dataset.mab === 'abrir') { aberto = p; irPara('proj'); } else if (bt.dataset.mab === 'chat') { chatAnexo = p; irPara('ia'); M.aviso('📎 ' + p + ' vai junto na próxima mensagem'); } else { aberto = p; irPara('proj'); setTimeout(() => { const b2 = document.querySelector('#ver [data-ia="explicar"]'); if (b2) b2.click(); }, 300); } return; }
      const bx = e.target.closest('[data-ma]'); if (bx && !e.target.closest('.mapa-det')) abrirMapaArq(bx);
    };
    $('#mq').oninput = (e) => { const q = e.target.value.toLowerCase(); el.querySelectorAll('.mapa-pasta').forEach((dt) => { let n = 0; dt.querySelectorAll('[data-ma]').forEach((x) => { const v = !q || x.dataset.ma.toLowerCase().includes(q) || (M.S.resumos[x.dataset.ma] && M.S.resumos[x.dataset.ma].texto.toLowerCase().includes(q)); x.hidden = !v; if (v) n++; }); dt.hidden = !n; if (q) dt.open = true; }); };
    el.querySelectorAll('[data-dz]').forEach((b) => (b.onclick = () => { M.cfg.desenhoReal = b.dataset.dz === '1'; M.salvarCfg(); pintarMapa(); }));
    $('#svg').onclick = (e) => { const g = e.target.closest('.no'); if (!g) return; const p = g.dataset.p;
      const alvo = el.querySelector('[data-ma="' + CSS.escape(p) + '"]');
      if (alvo) { const dt = alvo.closest('details'); if (dt) dt.open = true; if (!alvo.querySelector('.mapa-det')) abrirMapaArq(alvo); alvo.scrollIntoView({ block: 'center' }); return; }
      // caixa de PASTA: abre a pasta na lista
      const pasta = [...el.querySelectorAll('.mapa-pasta')].find((dt) => dt.querySelector('summary').textContent.includes(p)); if (pasta) { pasta.open = true; pasta.scrollIntoView({ block: 'start' }); } };
    const png = () => new Promise((ok, no) => { const sv = $('#svg svg'); if (!sv) return no(new Error('sem desenho')); const vb = (sv.getAttribute('viewBox') || '0 0 800 600').split(/\s+/).map(Number); const w = vb[2] || 800, h = vb[3] || 600, esc = Math.min(2, 8000 / Math.max(w, h)); let x = new XMLSerializer().serializeToString(sv); if (!/^<svg[^>]*\swidth=/.test(x)) x = x.replace('<svg', '<svg width="' + w + '" height="' + h + '"'); const im = new Image(); im.onload = () => { const cv = document.createElement('canvas'); cv.width = Math.round(w * esc); cv.height = Math.round(h * esc); const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.scale(esc, esc); g.drawImage(im, 0, 0, w, h); cv.toBlob((b) => (b ? ok(b) : no(new Error('não gerou'))), 'image/png'); }; im.onerror = () => no(new Error('não consegui desenhar')); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(x); });
    $('#bPng').onclick = async () => { try { M.baixar((M.S.nome || 'projeto') + '-mapa.png', await png()); } catch (e) { M.aviso('❌ ' + e.message); } };
    $('#bPngC').onclick = async () => { try { await M.compartilhar((M.S.nome || 'projeto') + '-mapa.png', await png()); } catch (e) { M.aviso('❌ ' + e.message); } };
    const expl = () => M.mapa.explicar();
    $('#bExp').onclick = () => { const t = expl(); modal('<h2>📖 Ambiente de ' + E(M.S.nome) + '</h2><p class="m">' + t.length + ' letras (~' + M.tok(t) + ' tokens)</p><div class="lin"><button class="bt p" id="bExpC2">📋 Copiar</button><button class="bt p" id="bExpIA">💬 Levar ao chat</button></div><pre class="cod" style="white-space:pre-wrap;max-height:60vh">' + E(t) + '</pre>'); $('#bExpC2').onclick = () => M.copiar(t); $('#bExpIA').onclick = () => { try { localStorage.setItem('skmapa:rascunhoChat', 'Este é o meu projeto:\n' + t + '\n\nMinha pergunta: '); } catch (e) {} $('#modal').hidden = true; irPara('ia'); }; };
    $('#bExpC').onclick = () => M.copiar(expl());
    $('#bExpB').onclick = () => M.baixar((M.S.nome || 'projeto') + '-ambiente.md', new Blob(['```\n' + expl() + '\n```\n'], { type: 'text/markdown' }));
    $('#bPlano').onclick = () => M.copiar(M.mapa.planoTexto(true));
    $('#bPlanoMd').onclick = () => M.baixar((M.S.nome || 'projeto') + '-plano.md', new Blob(['```\n' + M.mapa.planoTexto(true) + '\n```\n'], { type: 'text/markdown' }));
    $('#pq').oninput = (e) => plano(e.target.value); plano('');
  }
  function plano(q) {
    const { info, rotas } = M.mapaInfo; q = (q || '').toLowerCase();
    const vs = Object.values(info).filter((i) => i.tipo !== 'outro').sort((a, b) => a.p.localeCompare(b.p)).filter((i) => !q || i.p.toLowerCase().includes(q) || i.funcoes.some((f) => f.nome.toLowerCase().includes(q) || (f.tags || []).join(' ').toLowerCase().includes(q)) || (M.S.resumos[i.p] && M.S.resumos[i.p].texto.toLowerCase().includes(q)));
    $('#plano').innerHTML = (rotas.length && !q ? '<div class="it"><b>🚪 Rotas</b><br>' + rotas.map((r) => '<span class="tag">' + r.met + ' ' + E(r.cam) + '</span> <span class="m">' + E(r.p) + ':' + r.lin + '</span>').join('<br>') + '</div>' : '') +
      vs.slice(0, 150).map((i) => '<div class="it"><b data-vai="' + E(i.p) + '" style="cursor:pointer;color:#1d4ed8">' + E(i.p) + '</b> <span class="m">' + i.tipo + ' · ' + i.linhas + ' linhas</span> ' + i.tags.map((t) => '<span class="tag">' + E(t) + '</span>').join('') +
        (M.S.resumos[i.p] ? '<div>📝 ' + E(M.S.resumos[i.p].texto.slice(0, 300)) + '</div>' : '') +
        (i.funcoes.length ? '<div class="m" style="margin-top:3px">' + i.funcoes.filter((f) => !q || i.p.toLowerCase().includes(q) || f.nome.toLowerCase().includes(q) || (f.tags || []).join(' ').toLowerCase().includes(q)).slice(0, 40).map((f) => '<b>' + E(f.nome) + '</b>:' + f.lin + ((f.tags || []).length ? ' ' + f.tags.join(' ') : '')).join(' · ') + '</div>' : '') + '</div>').join('') || '<p class="m">Nada com isso.</p>';
    $('#plano').onclick = (e) => { const v = e.target.closest('[data-vai]'); if (v) { aberto = v.dataset.vai; irPara('proj'); } };
  }
  // ======================= 🤖 IA =======================
  let chatAnexo = '';
  function pintarIA() {
    const el = $('#a-ia'), P = M.PROV[M.cfg.prov] || {}, u = M.ia.ultimo();
    const nRes = Object.keys(M.S.resumos).length, nCod = M.S.nome ? Object.values(M.mapa.analisar().info).filter((i) => ['componente', 'código', 'página', 'python', 'estilo'].includes(i.tipo) && i.linhas > 3).length : 0;
    const salvas = M.chave.salvas(), mods = (M.cfg.modelos || {})[M.cfg.prov] || [];
    el.innerHTML = '<div class="card"><h2>🔑 Chave da IA</h2><p class="m">Cole a chave de qualquer IA (Gemini, Groq, OpenRouter, Claude, OpenAI, DeepSeek) ou escreva <b>ollama</b>. Eu descubro qual é e busco os modelos que ela libera. Fica só neste aparelho.</p>' +
      '<div class="lin"><input type="password" id="kNova" placeholder="cole a chave aqui" style="flex:1"><button class="bt p" id="kColar">📋 Colar</button><button class="bt f" id="kUsar">✅ Usar</button></div>' +
      (salvas.length ? '<div class="lin" style="margin-top:6px">' + salvas.map((p) => '<button class="bt p' + (p === M.cfg.prov ? ' f' : '') + '" data-prov="' + p + '">' + (p === M.cfg.prov ? '✅ ' : '') + E(M.PROV[p].nome) + '</button>').join('') + '</div>' +
        '<label class="m">Modelo da ' + E(P.nome || '') + (mods.length ? ' (' + mods.length + ' que a sua chave libera)' : '') + '</label><div class="lin"><select id="kMod" style="flex:1">' + (mods.length ? mods : [M.cfg.modelo || P.modelo]).map((m) => '<option' + (m === (M.cfg.modelo || P.modelo) ? ' selected' : '') + '>' + E(m) + '</option>').join('') + '</select><button class="bt p" id="kAtualiza">🔄</button></div>' : '<p><b>Nenhuma chave ainda.</b></p>') +
      '<div class="lin" style="margin-top:6px"><label class="m" style="flex:1"><input type="checkbox" id="kLer"' + (M.cfg.lerSozinho ? ' checked' : '') + '> 🔊 ler as respostas em voz alta (' + (M.cfg.motorVoz === 'aparelho' ? E((M.voz.vozBoa() || {}).name || 'voz do aparelho') : '🗣 Francisco') + ')</label>' + (u ? '<button class="bt p" id="bUlt">👁 último pedido: ' + u.letras + ' letras</button>' : '') + '</div></div>' +
      '<div class="card">' +
      '<label class="m">Seu prompt (vai junto em tudo; pode ficar vazio — nada mais vai escondido)</label><textarea id="pr" rows="2" placeholder="Ex.: Responda em português do Brasil, direto e simples.">' + E(M.cfg.prompt) + '</textarea></div>' +
      (M.S.nome ? '<div class="card"><h2>🗺 Perguntar sobre o projeto</h2><p class="m">Manda um resumo do projeto (sem o código) e a sua pergunta. A IA diz <b>onde ir</b>.</p><div class="lin"><button class="bt ' + (M.cfg.modoPlano !== 'plano' ? 'f' : 'p') + '" data-mp="explicar" style="flex:1">📖 Explicação curta</button><button class="bt ' + (M.cfg.modoPlano === 'plano' ? 'f' : 'p') + '" data-mp="plano" style="flex:1">🗺 Lista de funções</button></div><textarea id="pq2" rows="2" placeholder="Ex.: onde fica o salvar no banco? por que o botão de login não faz nada?"></textarea><label class="m"><input type="checkbox" id="cRes"' + (nRes ? ' checked' : '') + '> mandar junto os resumos (' + nRes + ')</label> <span class="m" id="estP"></span><br><button class="bt f" id="bPlanoIA">🗺 Perguntar</button></div>' +
        '<div class="card"><h2>📝 Resumo curtinho de cada arquivo</h2><p class="m">Uma chamada pequena por arquivo (só uma vez; só refaz o que mudou). Depois a IA sabe onde ir sem ler tudo. ' + nRes + ' de ' + nCod + ' já resumidos.</p><button class="bt f" id="bRes">📝 Resumir os que faltam</button><button class="bt" id="bPara">⏹ Parar</button></div>' : '') +
      '<div class="card"><h2>💬 Conversa</h2><p class="m">💾 Salva sozinha a cada mensagem — com ou sem projeto, não some ao trocar de aba ou puxar repositório.</p>' + '<div class="it" style="background:' + (M.cfg.fio ? '#eff6ff' : '#fff') + '"><label style="display:flex;gap:8px;align-items:center;font-weight:600"><input type="checkbox" id="cFio"' + (M.cfg.fio ? ' checked' : '') + ' style="width:24px;height:24px"> 🧵 Fio da meada ' + (M.cfg.fio ? '(LIGADO)' : '(desligado — não gasta nada)') + '</label><p class="m">Ligado: quando as mensagens antigas saem das últimas ' + M.cfg.msgs + ', ela faz um resumo curtinho (checkpoint) e manda junto, para não perder o fio.</p>' +
      (M.cfg.fio ? (M.conv.atual().resumo ? '<div class="md" style="white-space:pre-wrap;font-size:14px;max-height:30vh;overflow:auto">' + E(M.conv.atual().resumo) + '</div>' : '<p class="m">Ainda sem resumo (começa quando a conversa passar de ' + M.cfg.msgs + ' mensagens).</p>') + '<div class="lin"><button class="bt p" id="cFioJa">🔄 Fazer o resumo agora</button>' + (M.conv.atual().resumo ? '<button class="bt p" id="cFioNova">🧵➕ Conversa nova levando o resumo</button><button class="bt p" id="cFioOuve">🔊</button>' : '') + '</div>' : '') + '</div>' +
      '<div class="it" style="background:' + (M.cfg.guia ? '#f0fdf4' : '#fff') + '"><label style="display:flex;gap:8px;align-items:center;font-weight:600"><input type="checkbox" id="cGuia"' + (M.cfg.guia ? ' checked' : '') + ' style="width:24px;height:24px"> 🧭 Guia do SK Mapa ' + (M.cfg.guia ? '(LIGADO, ~' + M.tok(M.GUIA) + ' tokens por pergunta)' : '(desligado)') + '</label><p class="m">Ligado: a IA recebe um resumo curtinho do que este app tem, para te ensinar a usar. <a href="#" id="cGuiaVer">ver o texto</a></p><button class="bt p" id="cComo">❓ Me ensina a usar o SK Mapa</button></div>' +
      '<div class="lin"><select id="cConv" style="flex:1">' + M.conv.lista().map((c) => '<option value="' + c.id + '"' + (c.id === M.conv.atual().id ? ' selected' : '') + '>' + E(c.titulo) + ' (' + c.msgs.length + ')</option>').join('') + '</select><button class="bt f" id="cNova">➕ Nova</button></div><button class="bt ' + (M.voz.emConversa() ? '' : 'f') + '" id="cVoz" style="width:100%;font-size:17px;padding:14px">' + (M.voz.emConversa() ? '⏹ Parar a conversa por voz' : '🎙 Conversar por voz (fale; ela responde falando)') + '</button><p class="m">Vão só as últimas ' + M.cfg.msgs + ' mensagens + o seu prompt.' + (chatAnexo ? ' 📎 <b>' + E(chatAnexo) + '</b> vai junto <a href="#" id="tiraAnexo">(tirar)</a>' : '') + '</p><div id="msgs"></div><textarea id="cIn" rows="3" placeholder="Pergunte o que quiser"></textarea><div class="lin"><button class="bt f" id="cEnv">Enviar</button>' + (M.S.nome ? '<select id="cArq" style="width:auto;flex:1"><option value="">📎 levar um arquivo junto…</option>' + Object.keys(M.S.arquivos).sort().map((p) => '<option' + (p === chatAnexo ? ' selected' : '') + '>' + E(p) + '</option>').join('') + '</select>' : '') + '<button class="bt p" id="cCopia">📋 Copiar a conversa</button><button class="bt p" id="cLimpa">🗑 Apagar esta conversa</button></div>' +
      (M.conv.notas().length ? '<p class="m" style="margin-top:8px">📌 Notas gerais para levar junto (aparecem no campo, você vê o que vai):</p><div>' + M.conv.notas().slice(0, 12).map((n) => '<button class="bt p" data-leva="' + n.id + '">📌 ' + E(n.texto.replace(/\s+/g, ' ').slice(0, 40)) + '…</button>').join('') + '</div>' : '') + '</div>';
    $('#pr').oninput = (e) => { M.cfg.prompt = e.target.value; M.salvarCfg(); };
    const usarChave = async () => { const k = $('#kNova').value.trim(); if (!k) return M.aviso('Cole a chave primeiro'); await trabalho('reconhecendo a chave…', async () => { const r = await M.chave.usar(k); M.aviso('✅ Chave da ' + M.PROV[r.prov].nome + ' · ' + r.modelos.length + ' modelos · usando ' + r.modelo, '', 6000); pintarIA(); M.voz.enfeitar($('#a-ia')); }); };
    $('#kUsar').onclick = usarChave;
    $('#kColar').onclick = async () => { try { $('#kNova').value = (await navigator.clipboard.readText()).trim(); usarChave(); } catch (e) { M.aviso('Não consegui ler a área de transferência: segure no campo e toque Colar.'); } };
    el.querySelectorAll('[data-prov]').forEach((b) => (b.onclick = async () => { await M.chave.trocarPara(b.dataset.prov); pintarIA(); M.voz.enfeitar($('#a-ia')); }));
    if ($('#kMod')) $('#kMod').onchange = (e) => { M.cfg.modelo = e.target.value; M.salvarCfg(); M.aviso('🤖 ' + e.target.value); };
    if ($('#kAtualiza')) $('#kAtualiza').onclick = async () => { await trabalho('buscando os modelos…', async () => { M.cfg.modelos[M.cfg.prov] = await M.chave.listar(M.cfg.prov, M.cfg.chaves[M.cfg.prov] || ''); M.salvarCfg(); pintarIA(); M.voz.enfeitar($('#a-ia')); }); };
    $('#kLer').onchange = (e) => { M.cfg.lerSozinho = e.target.checked; M.salvarCfg(); if (!e.target.checked) M.voz.parar(); };
    el.querySelectorAll('[data-ir]').forEach((b) => (b.onclick = () => irPara(b.dataset.ir)));
    if ($('#bUlt')) $('#bUlt').onclick = () => modal('<h2>👁 O que foi para a IA</h2><p class="m">' + E(u.prov) + ' · ' + E(u.modelo) + ' · ' + u.letras + ' letras (~' + M.tok('x'.repeat(u.letras)) + ' tokens)</p><b>Seu prompt:</b><pre class="cod" style="white-space:pre-wrap">' + E(u.sistema || '(vazio)') + '</pre>' + u.msgs.map((m) => '<b>' + (m.role === 'user' ? 'Você' : 'IA') + ':</b><pre class="cod" style="white-space:pre-wrap;max-height:30vh">' + E(m.content) + '</pre>').join(''));
    if (M.S.nome) {
      const est = () => { $('#estP').textContent = '~' + M.tok((M.cfg.modoPlano === 'plano' ? M.mapa.planoTexto($('#cRes').checked) : M.mapa.explicar()) + $('#pq2').value) + ' tokens'; };
      el.querySelectorAll('[data-mp]').forEach((b) => (b.onclick = () => { M.cfg.modoPlano = b.dataset.mp; M.salvarCfg(); pintarIA(); M.voz.enfeitar($('#a-ia')); }));
      $('#pq2').oninput = est; $('#cRes').onchange = est; est();
      $('#bPlanoIA').onclick = async () => { const q = $('#pq2').value.trim(); if (!q) return M.aviso('Escreva a pergunta'); await trabalho('perguntando com o plano…', async () => { const n = await M.ia.perguntarPlano(q, $('#cRes').checked, M.cfg.modoPlano === 'plano' ? 'plano' : 'explicar'); modal('<h2>' + E(n.titulo) + '</h2>' + md(n.texto) + '<p class="m">Guardado em 📒 Notas.</p>', n.texto); pintarIA(); }); };
      $('#bRes').onclick = async () => { await trabalho('resumindo…', async () => { const r = await M.ia.resumirTodos((i, n, p) => M.aviso('📝 ' + i + '/' + n + ' ' + p, '', 60000)); M.aviso('✅ ' + r.feitos + ' resumidos, ' + r.pulados + ' já estavam' + (r.parado ? ' (parado)' : ''), '', 6000); pintarIA(); }); };
      $('#bPara').onclick = () => M.ia.parar();
    }
    const tira = $('#tiraAnexo'); if (tira) tira.onclick = (e) => { e.preventDefault(); chatAnexo = ''; pintarIA(); };
    if ($('#cArq')) $('#cArq').onchange = (e) => { chatAnexo = e.target.value; };
    const cv = M.conv.atual().msgs;
    $('#msgs').innerHTML = cv.slice(-30).map((m, i) => '<div class="msg ' + (m.role === 'user' ? 'u' : 'a') + '">' + (m.role === 'user' ? E(m.content.length > 600 ? m.content.slice(0, 600) + '…' : m.content).replace(/\n/g, '<br>') : md(m.content) + '<button class="bt p" data-ouve="' + i + '">🔊</button><button class="bt p" data-guarda="' + i + '">📌 Guardar</button><button class="bt p" data-pag="' + i + '">📄 Página</button>') + '</div>').join('');
    const ult30 = cv.slice(-30); $('#msgs').onclick = (e) => { const b = e.target.closest('[data-ouve]'); if (b) M.voz.falando() ? M.voz.parar() : M.voz.falar(ult30[+b.dataset.ouve].content); const pg = e.target.closest('[data-pag]'); if (pg) mostrarPagina(ult30[+pg.dataset.pag].content, 'Resposta da IA'); const g = e.target.closest('[data-guarda]'); if (g) { M.conv.guardarNota(ult30[+g.dataset.guarda].content, M.conv.atual().titulo); M.aviso('📌 Guardado nas notas gerais (📒 Notas) — não some.'); } };
    $('#cGuia').onchange = (e) => { M.cfg.guia = e.target.checked; M.salvarCfg(); pintarIA(); M.voz.enfeitar($('#a-ia')); };
    $('#cGuiaVer').onclick = (e) => { e.preventDefault(); modal('<h2>🧭 O que a IA recebe com o guia ligado</h2><p>' + E(M.GUIA) + '</p>', M.GUIA); };
    $('#cComo').onclick = async () => { await trabalho('perguntando…', async () => { const g = M.cfg.guia; M.cfg.guia = true; try { const r = await M.ia.chat('Me explique de um jeito bem simples, em passos curtos, como usar o SK Mapa para entender e consertar um projeto meu, e como não perder nada.', ''); pintarIA(); M.voz.enfeitar($('#a-ia')); if (M.cfg.lerSozinho) M.voz.falar(r); } finally { M.cfg.guia = g; } }); };
    $('#cFio').onchange = (e) => { M.cfg.fio = e.target.checked; M.salvarCfg(); pintarIA(); M.voz.enfeitar($('#a-ia')); };
    if ($('#cFioJa')) $('#cFioJa').onclick = async () => { if (!cv.length) return M.aviso('A conversa ainda está vazia'); await trabalho('resumindo a conversa…', async () => { await M.ia.fioAgora(); pintarIA(); M.voz.enfeitar($('#a-ia')); }); };
    if ($('#cFioNova')) $('#cFioNova').onclick = () => { M.conv.nova(true); pintarIA(); M.voz.enfeitar($('#a-ia')); M.aviso('🧵 Conversa nova, já com o resumo da outra. A outra continua na lista.'); };
    if ($('#cFioOuve')) $('#cFioOuve').onclick = () => M.voz.falar(M.conv.atual().resumo);
    $('#cConv').onchange = (e) => { M.conv.abrir(e.target.value); pintarIA(); M.voz.enfeitar($('#a-ia')); };
    $('#cNova').onclick = () => { M.conv.nova(); pintarIA(); M.voz.enfeitar($('#a-ia')); M.aviso('➕ Conversa nova. As outras continuam guardadas na lista.'); };
    $('#cCopia').onclick = () => M.copiar(M.conv.texto(M.conv.atual()));
    el.querySelectorAll('[data-leva]').forEach((b) => (b.onclick = () => { const n = M.conv.notas().find((x) => x.id === b.dataset.leva); $('#cIn').value = 'Contexto (minha nota):\n' + n.texto + '\n\n' + $('#cIn').value; $('#cIn').dispatchEvent(new Event('input')); $('#cIn').focus(); }));
    $('#cIn').value = localStorage.getItem('skmapa:rascunhoChat') || ''; $('#cIn').oninput = () => { try { localStorage.setItem('skmapa:rascunhoChat', $('#cIn').value); } catch (e) {} };
    $('#cVoz').onclick = () => M.voz.conversar(() => { if (aba === 'ia') { pintarIA(); M.voz.enfeitar($('#a-ia')); } });
    $('#cEnv').onclick = async () => { const t = $('#cIn').value.trim(); if (!t) return; await trabalho('perguntando…', async () => { const r = await M.ia.chat(t, chatAnexo); chatAnexo = ''; localStorage.removeItem('skmapa:rascunhoChat'); pintarIA(); M.voz.enfeitar($('#a-ia')); if (M.cfg.lerSozinho) M.voz.falar(r); }); };
    $('#cLimpa').onclick = () => { if (!cv.length) return; if (!confirm('Apagar a conversa "' + M.conv.atual().titulo + '"? (as notas 📌 que você guardou ficam)')) return; M.conv.apagar(M.conv.atual().id); pintarIA(); M.voz.enfeitar($('#a-ia')); };
  }
  // ======================= 📒 NOTAS =======================
  function pintarNotas() {
    const el = $('#a-notas'), rs = Object.entries(M.S.rascunhos);
    el.innerHTML = '<div class="card"><div class="lin"><button class="bt f" id="bZip">⬇ Baixar a versão funcional (.zip)</button><button class="bt" id="bMd">⬇ Notas (.md)</button></div><p class="m">A versão funcional leva os arquivos do projeto com os rascunhos que você ✅ aplicou, e as notas.</p></div>' +
      '<div class="card"><h2>📌 Notas gerais (' + M.conv.notas().length + ')</h2><p class="m">Guardadas do chat. Não dependem de projeto nem de conversa — não somem. Toque 💬 para levar a uma conversa.</p>' + (M.conv.notas().length ? M.conv.notas().map((n) => '<div class="it"><div class="lin"><span style="flex:1;cursor:pointer" data-gv="' + n.id + '">' + E(n.texto.replace(/\s+/g, ' ').slice(0, 90)) + '…<br><span class="m">' + E(n.de) + ' · ' + new Date(n.quando).toLocaleString('pt-BR').slice(0, 16) + '</span></span><button class="bt p" data-gl="' + n.id + '">💬</button><button class="bt p" data-gc="' + n.id + '">📋</button><button class="bt p" data-ga="' + n.id + '">🗑</button></div></div>').join('') + '<button class="bt p" id="bGerais">⬇ Notas gerais (.md)</button>' : '<p class="m">No chat, toque 📌 Guardar numa resposta.</p>') + '</div>' +
      '<div class="card"><h2>✏️ Rascunhos (' + rs.length + ')</h2>' + (rs.length ? rs.map(([p, r]) => '<div class="it"><b>' + E(p) + '</b> ' + (r.aplicado ? '<span class="tag">✅ aplicado</span>' : '<span class="tag">esperando</span>') + '<div class="lin"><button class="bt p" data-df="' + E(p) + '">👁 Diferença</button>' + (r.aplicado ? '<button class="bt p" data-des="' + E(p) + '">↩ Desfazer</button>' : '<button class="bt p f" data-ap="' + E(p) + '">✅ Aplicar</button>') + '<button class="bt p" data-jf="' + E(p) + '">🗑</button></div></div>').join('') : '<p class="m">Quando você pede 🛠 Refatorar, o arquivo novo vem para cá. Só muda o projeto quando você toca ✅ Aplicar.</p>') + '</div>' +
      '<div class="card"><h2>📒 Notas (' + M.S.notas.length + ')</h2>' + (M.S.notas.length ? M.S.notas.map((n) => '<div class="it"><div class="lin"><b style="flex:1;cursor:pointer" data-nv="' + n.id + '">' + E(n.titulo) + '</b><span class="m">' + new Date(n.quando).toLocaleString('pt-BR').slice(0, 16) + '</span><button class="bt p" data-nc="' + n.id + '">📋</button><button class="bt p" data-na="' + n.id + '">🗑</button></div></div>').join('') : '<p class="m">Cada resposta da IA (plano, análise, explicação…) fica aqui.</p>') + '</div>';
    $('#bZip').onclick = async () => { if (!M.S.nome) return; M.baixar(M.S.nome + '-funcional.zip', await M.notas.zipProjeto()); };
    $('#bMd').onclick = () => M.baixar((M.S.nome || 'projeto') + '-notas.md', new Blob([M.notas.notasMD()], { type: 'text/markdown' }));
    if ($('#bGerais')) $('#bGerais').onclick = () => M.baixar('notas-gerais-sk-mapa.md', new Blob([M.conv.notas().map((n) => '## ' + new Date(n.quando).toLocaleString('pt-BR') + ' — ' + n.de + '\n\n' + n.texto).join('\n\n---\n\n')], { type: 'text/markdown' }));
    el.onclick = (e) => {
      const t = e.target.closest('[data-df],[data-ap],[data-des],[data-jf],[data-nv],[data-nc],[data-na],[data-gv],[data-gl],[data-gc],[data-ga]'); if (!t) return; const d = t.dataset;
      const gn = (id) => M.conv.notas().find((x) => x.id === id);
      if (d.gv) modal('<h2>📌 Nota</h2>' + md(gn(d.gv).texto), gn(d.gv).texto);
      if (d.gl) { try { localStorage.setItem('skmapa:rascunhoChat', 'Contexto (minha nota):\n' + gn(d.gl).texto + '\n\n'); } catch (er) {} irPara('ia'); }
      if (d.gc) M.copiar(gn(d.gc).texto);
      if (d.ga) { if (confirm('Apagar esta nota?')) { M.conv.apagarNota(d.ga); pintarNotas(); } }
      if (d.df) { const r = M.S.rascunhos[d.df]; modal('<h2>👁 ' + E(d.df) + '</h2><p class="m">verde = entra · vermelho = sai</p>' + M.notas.diff(r.aplicado ? r.original : M.S.arquivos[d.df], r.texto)); }
      if (d.ap) { if (confirm('Aplicar o rascunho em ' + d.ap + '? (o original fica guardado para desfazer)')) { M.notas.aplicar(d.ap); M.aviso('✅ Aplicado'); pintarNotas(); } }
      if (d.des) { M.notas.desfazer(d.des); M.aviso('↩ Voltou o original'); pintarNotas(); }
      if (d.jf) { if (confirm('Jogar fora este rascunho?')) { M.notas.jogarFora(d.jf); pintarNotas(); } }
      if (d.nv) { const n = M.S.notas.find((x) => x.id === d.nv); modal('<h2>' + E(n.titulo) + '</h2>' + (n.pergunta ? '<p class="m">Pedido: ' + E(n.pergunta) + '</p>' : '') + md(n.texto), n.texto); }
      if (d.nc) { const n = M.S.notas.find((x) => x.id === d.nc); M.copiar(n.texto); }
      if (d.na) { if (confirm('Apagar esta nota?')) { M.S.notas = M.S.notas.filter((x) => x.id !== d.na); M.salvar(); pintarNotas(); } }
    };
  }
  // ======================= 👁 PRÉVIA =======================
  function pintarPrevia() {
    const el = $('#a-previa'); const hs = Object.keys(M.S.arquivos).filter((p) => /\.html?$/i.test(p)).sort((a, b) => (a.endsWith('index.html') ? -1 : 0) - (b.endsWith('index.html') ? -1 : 0) || a.length - b.length);
    el.innerHTML = '<div class="card"><h2>👁 Prévia</h2>' + (hs.length ? '<div class="lin"><select id="pv" style="flex:1">' + hs.map((p) => '<option>' + E(p) + '</option>').join('') + '</select><button class="bt f" id="pvR">▶ Rodar</button></div><p class="m" id="pvSt">Roda a página com o CSS e o JS do projeto dentro. Os erros aparecem embaixo.</p><iframe id="previa" title="prévia"></iframe>' : '<p class="m">Este projeto não tem página HTML.</p>') + '</div>' +
      '<div class="card"><h2>🐞 Erros e avisos (' + M.S.log.length + ')</h2><div class="lin"><button class="bt p" id="lgC">💬 Mandar os erros para o chat</button><button class="bt p" id="lgL">🧹 Limpar</button></div><div id="lg"></div></div>';
    const pintaLog = () => { const l = $('#lg'); if (l) l.innerHTML = M.S.log.slice(-80).reverse().map((x) => '<div class="log ' + x.tipo + '">' + (x.tipo === 'erro' ? '❌ ' : '⚠ ') + E(x.texto) + '</div>').join('') || '<p class="m">Nenhum.</p>'; };
    pintaLog(); M.on('log', () => { if (aba === 'previa') pintaLog(); });
    if (hs.length) $('#pvR').onclick = () => { const r = M.previa.montar($('#pv').value); M.S.log = []; pintaLog(); $('#previa').srcdoc = r.html; $('#pvSt').innerHTML = (r.tsx ? '⚠ Esta página usa TSX/Vite: precisa montar antes (⌨ Terminal: <code>npm run build</code>). ' : '') + (r.faltam.length ? '⚠ Não achei: ' + r.faltam.map(E).join(', ') : '▶ Rodando.'); };
    $('#lgC').onclick = () => { if (!M.S.log.length) return M.aviso('Nenhum erro'); irPara('ia'); $('#cIn').value = 'A prévia deu estes erros. Onde está o problema e como conserto?\n\n' + M.S.log.slice(-20).map((x) => '- ' + x.tipo + ': ' + x.texto).join('\n'); };
    $('#lgL').onclick = () => { M.S.log = []; M.salvar(); pintaLog(); };
  }
  // ======================= ⌨ TERMINAL =======================
  let saida = '', saidaSK = 'SK Mapa — terminal aqui dentro (sem Termux, sem gastar IA). Digite: ajuda\n';
  const PRONTOS_SK = ['ajuda', 'tree', 'wc', 'funcs', 'plano', 'projetos', 'receitas', 'zip', 'backup'];
  const escreveTerm = (t) => { saida = (saida + t).slice(-150000); const o = $('#term-out'); if (o && aba === 'term' && M.cfg.termModo === 'real') { o.textContent = saida; o.scrollTop = o.scrollHeight; } };
  const estadoTerm = (s) => { const x = $('#tSt'); if (x) x.textContent = s; };
  M.on('termCodigo', () => { const c = $('#tCodCx'); if (c) c.hidden = false; });
  M.on('termPorta', (p) => { M.aviso('👁 O terminal ligou um endereço. Toque 👁 ' + p + ' no ⌨ Terminal para ver aqui.', '', 7000); if (aba === 'term') pintaPortas(); });
  function pintaPortas() { const b = $('#tPortas'); if (!b) return; const fixas = ['5173', '5000', '3000', '8080', '4173']; b.innerHTML = [...M.terminal.vistas].map((p) => '<button class="bt p f" data-porta="' + p + '">👁 ' + p + ' ✨</button>').join('') + fixas.filter((p) => !M.terminal.vistas.has(p)).map((p) => '<button class="bt p" data-porta="' + p + '">' + p + '</button>').join(''); }
  function verPorta(p) { const u = 'http://127.0.0.1:' + p + '/'; modal('<h2>👁 ' + E(u) + '</h2><div class="lin"><button class="bt p" id="vpRe">🔄</button><button class="bt p" id="vpCop">📋 Endereço</button><button class="bt p" id="vpFora">↗ Abrir fora</button></div><iframe id="vpF" style="width:100%;height:70vh;border:1px solid #e5e7eb;border-radius:10px;background:#fff" src="' + u + '"></iframe>'); $('#vpRe').onclick = () => ($('#vpF').src = u + '?r=' + Date.now()); $('#vpCop').onclick = () => M.copiar(u); $('#vpFora').onclick = () => window.open(u, '_blank'); }
  function pintarTerm() {
    const el = $('#a-term'), PCx = !!M.terminal.pc;
    if (M.cfg.termModo === 'termux') M.cfg.termModo = 'real';
    const sk = M.cfg.termModo !== 'real';
    const recs = (M.cfg.receitas || []).map((r, i) => ({ r, i })).filter((x) => (x.r.tipo === 'termux') === !sk);
    const lista = PCx ? M.pacotes.PC : M.pacotes.TERMUX;
    el.innerHTML = '<div class="card"><div class="lin"><button class="bt ' + (sk ? 'f' : 'p') + '" data-tm="sk" style="flex:1">🧠 SK (aqui dentro)</button><button class="bt ' + (!sk ? 'f' : 'p') + '" data-tm="real" style="flex:1">' + (PCx ? '💻 Terminal do PC' : '📱 Termux / PC') + '</button></div>' +
      (sk ? '<p class="m">Mexe no projeto aberto' + (M.S.nome ? ' (<b>' + E(M.S.nome) + '</b>)' : '') + ' sem internet e sem IA. Junte comandos com <code>&&</code>.</p>'
        : '<div class="lin"><b style="flex:1"><span class="m" id="tSt">' + (M.terminal.ligado() ? (PCx ? '🟢 ligado no PC' : '🟢 ligado') : '⚪ desligado') + '</span></b><button class="bt f" id="tLiga">🔌 Ligar</button><button class="bt" id="tDes">Desligar</button></div>' +
          '<div class="lin" id="tCodCx" hidden><input type="text" id="tCod" placeholder="código da janela preta do PC" style="flex:1;text-transform:uppercase"><button class="bt f" id="tCodOk">🔑</button></div>' +
          (PCx ? '<p class="m">💻 Você está no programa do PC: o terminal do computador liga sozinho.</p>' : '<p class="m">No Termux, 1ª vez: <code>pkg install ttyd</code> e depois <code id="tCmd">ttyd -W -i 127.0.0.1 -p 7681 bash</code> <button class="bt p" id="tCop">📋</button>. No PC, abra o SK Mapa pelo Caça-Bug PC.</p>') +
          '<div class="lin"><button class="bt p" data-r="ls">📂 ' + (PCx ? 'dir' : 'ls') + '</button><button class="bt p" data-r="up">⬆ cd ..</button><button class="bt p" data-r="npmi">📦 npm i</button><button class="bt p" data-r="dev">▶ dev</button><button class="bt p" data-r="build">🏗 build</button><button class="bt p" data-r="c">⏹ Ctrl+C</button></div>' +
          '<div class="lin"><button class="bt p f" id="tIA">🤖 Mostrar à IA</button><button class="bt p" id="tLevar">📤 Levar o projeto</button><button class="bt p" id="tVerif">🧰 Verificar o que tem</button></div><div id="tInst"></div>') +
      '<div id="term-out"></div><div class="lin" style="margin-top:6px"><input type="text" id="tIn" placeholder="' + (sk ? 'ex.: grep salvar && funcs salvar' : 'comando e Enter') + '" style="flex:1" autocapitalize="off" autocorrect="off" spellcheck="false"><button class="bt f" id="tEnv">▶</button><button class="bt" id="tLimpa">🧽</button></div>' +
      (sk ? '<h3>⚡ Prontos</h3><div>' + PRONTOS_SK.map((c) => '<button class="bt p" data-c="' + E(c) + '">' + E(c) + '</button>').join('') + '</div>' : '') +
      '<h3>📒 Minhas receitas ' + (sk ? '(SK)' : PCx ? '(PC)' : '(Termux)') + '</h3><div id="rc">' + (recs.map((x) => '<span><button class="bt p" data-c="' + E(x.r.cmd) + '" title="' + E(x.r.cmd) + '">' + E(x.r.nome) + '</button><button class="bt p" data-rx="' + x.i + '">×</button></span>').join('') || '<span class="m">nenhuma ainda</span>') + '</div>' +
      '<div class="lin"><input type="text" id="rNome" placeholder="nome da receita" style="flex:1"><input type="text" id="rCmd" placeholder="comandos (use &&)" style="flex:2" autocapitalize="off"><button class="bt p" id="rAdd">+ Guardar</button></div><p class="m">As receitas vão junto no 💾 backup. Com o campo de comandos vazio, + Guardar usa o último comando que você rodou.</p></div>' +
      (!sk ? '<div class="card"><h2>👁 Ver o que o terminal ligou</h2><p class="m">Depois do <code>npm run dev</code> o endereço aparece aqui sozinho (✨).</p><div class="lin" id="tPortas"></div><div class="lin"><input type="text" id="tPorta" placeholder="outra porta (ex.: 5001)" inputmode="numeric" style="width:170px"><button class="bt p" id="tPortaIr">👁 Ver</button></div></div>' +
        '<div class="card"><h2>⚡ Comandos prontos <span class="m">(aperta e roda)</span></h2>' + lista.map((p, i) => p.g ? '<h3>' + E(p.g) + '</h3>' : '<div style="margin:6px 0"><button class="bt ' + (p.perigo ? 'p' : 'f') + '" data-pr="' + i + '" style="text-align:left">' + E(p.n) + '</button>' + (p.d ? '<div class="m">' + E(p.d) + '</div>' : '') + '</div>').join('') + '</div>' : '');
    const out = $('#term-out'); out.textContent = sk ? saidaSK : saida; out.scrollTop = out.scrollHeight;
    let ultimo = '';
    const pinta = () => { pintarTerm(); M.voz.enfeitar(el); };
    el.querySelectorAll('[data-tm]').forEach((b) => (b.onclick = () => { M.cfg.termModo = b.dataset.tm; M.salvarCfg(); pinta(); }));
    const real = (c) => { if (M.terminal.mandar(c)) return true; M.aviso('🔌 Ligando o terminal…'); M.terminal.ligar(escreveTerm, estadoTerm); setTimeout(() => { if (!M.terminal.mandar(c)) M.aviso(PCx ? 'O terminal do PC não ligou.' : 'Terminal não ligou: o ttyd está aberto no Termux?', 'ruim', 6000); }, 1500); return false; };
    const manda = async (c) => {
      c = (c || '').trim(); if (!c) return; ultimo = c; $('#tIn').value = '';
      if (sk) { saidaSK += '\n'; const r = await M.termSK.rodar(c); if (r.startsWith('\x0c')) saidaSK = r.slice(1); else saidaSK = (saidaSK + r + '\n').slice(-80000); out.textContent = saidaSK; out.scrollTop = out.scrollHeight; cabecalho(); }
      else real(c);
    };
    $('#tEnv').onclick = () => manda($('#tIn').value); $('#tIn').onkeydown = (e) => { if (e.key === 'Enter') manda($('#tIn').value); };
    $('#tLimpa').onclick = () => { if (sk) saidaSK = ''; else saida = ''; out.textContent = ''; };
    el.querySelectorAll('[data-c]').forEach((b) => (b.onclick = () => manda(b.dataset.c)));
    el.querySelectorAll('[data-rx]').forEach((b) => (b.onclick = () => { if (!confirm('Apagar esta receita?')) return; M.cfg.receitas.splice(+b.dataset.rx, 1); M.salvarCfg(); pinta(); }));
    $('#rAdd').onclick = () => { const c = $('#rCmd').value.trim() || ultimo, n = $('#rNome').value.trim(); if (!c) return M.aviso('Escreva os comandos da receita'); M.cfg.receitas = M.cfg.receitas || []; M.cfg.receitas.push({ nome: n || c.slice(0, 24), cmd: c, tipo: sk ? 'sk' : 'termux' }); M.salvarCfg(); M.aviso('📒 Receita guardada'); pinta(); };
    if (sk) return;
    $('#tLiga').onclick = () => M.terminal.ligar(escreveTerm, estadoTerm); $('#tDes').onclick = () => M.terminal.desligar();
    if ($('#tCop')) $('#tCop').onclick = () => M.copiar($('#tCmd').textContent);
    $('#tCodOk').onclick = () => { M.terminal.guardarCodigo($('#tCod').value); $('#tCodCx').hidden = true; M.terminal.ligar(escreveTerm, estadoTerm); };
    el.querySelectorAll('[data-r]').forEach((b) => (b.onclick = () => { const r = b.dataset.r; if (r === 'c') return M.terminal.bruto('\x03') || M.aviso('Ligue o terminal primeiro'); real({ ls: PCx || M.terminal.win() ? 'dir /o:gn' : 'ls -la', up: 'cd ..', npmi: 'npm install', dev: 'npm run dev', build: 'npm run build' }[r]); }));
    $('#tIA').onclick = () => { const t = saida.slice(-3000).trim(); if (!t) return M.aviso('O terminal está vazio.'); try { localStorage.setItem('skmapa:rascunhoChat', 'Veja o que apareceu no terminal:\n```\n' + t + '\n```\n'); } catch (e) {} irPara('ia'); };
    $('#tLevar').onclick = async () => { try { const l = await M.pacotes.levarProjeto(); $('#tIn').value = l; M.aviso('⬇ Baixei o projeto. Quando terminar de baixar, toque ▶ (o comando já está no campo).', '', 7000); } catch (e) { M.aviso('❌ ' + e.message); } };
    $('#tVerif').onclick = () => { const w = PCx || M.terminal.win(); real(w ? M.pacotes.VERIFICAR_PC : M.pacotes.VERIFICAR_TERMUX); if (w) $('#tInst').innerHTML = '<p class="m">Falta algum? Toque para instalar:</p><div class="lin">' + Object.keys(M.pacotes.INSTALAR).map((k) => '<button class="bt p" data-inst="' + E(k) + '">⬇ ' + E(k) + '</button>').join('') + '</div>'; else $('#tInst').innerHTML = '<p class="m">Falta algum? <button class="bt p" data-c2="pkg install -y nodejs python git unzip ttyd">⬇ Instalar todos no Termux</button></p>'; };
    $('#tInst').onclick = (e) => { const b = e.target.closest('[data-inst]'); if (b) real(M.pacotes.INSTALAR[b.dataset.inst]); const c = e.target.closest('[data-c2]'); if (c) real(c.dataset.c2); };
    pintaPortas(); $('#tPortas').onclick = (e) => { const b = e.target.closest('[data-porta]'); if (b) verPorta(b.dataset.porta); };
    $('#tPortaIr').onclick = () => { const p = $('#tPorta').value.replace(/\D/g, ''); if (p) verPorta(p); };
    el.querySelectorAll('[data-pr]').forEach((b) => (b.onclick = async () => {
      const p = lista[+b.dataset.pr]; if (p.perigo && !confirm('⚠ ' + p.perigo)) return;
      if (p.bruto) return M.terminal.bruto(p.bruto) || M.aviso('Ligue o terminal primeiro');
      if (p.cola) { let t = ''; try { t = await navigator.clipboard.readText(); } catch (x) {} if (!t.trim()) return M.aviso('Copie o comando primeiro (no Comparador: 📋 Copiar o comando do Termux).'); if (/\brm\s+-/.test(t) && !confirm('Esse comando APAGA arquivos. Rodar mesmo?')) return; if (!confirm('Vou rodar no terminal:\n\n' + t.slice(0, 600) + '\n\nRodar?')) return; return real(t.trim().split('\n').join('; ')); }
      real(p.c);
    }));
    if (PCx && !M.terminal.ligado()) M.terminal.ligar(escreveTerm, estadoTerm);
  }
  // ======================= ⚙️ =======================
  function pintarCfg() {
    const el = $('#a-cfg'), c = M.cfg;
    el.innerHTML = '<div class="card" style="border-color:#93c5fd"><h2>💾 Backup — para nunca mais perder</h2><p class="m">Guarda <b>tudo</b>: conversas, notas, criações, projetos, receitas e ajustes.</p>' +
      '<label class="m"><input type="checkbox" id="bkCh" checked> levar as chaves e o token junto (não mande este arquivo para ninguém)</label>' +
      '<div class="lin"><button class="bt f" id="bkB">⬇ Baixar backup</button><button class="bt" id="bkC">📤 Compartilhar backup</button></div>' +
      '<label class="bt">♻️ Restaurar de um arquivo<input type="file" id="bkR" accept=".zip,.json,application/zip,application/json" hidden></label><p class="m">Restaurar <b>junta</b> com o que já tem (não apaga nada).</p>' +
      '<h3>☁️ Automático no seu GitHub</h3><label style="display:flex;gap:8px;align-items:center;font-weight:600"><input type="checkbox" id="bkAuto"' + (c.autoGh ? ' checked' : '') + ' style="width:24px;height:24px"> Backup automático (repositório PRIVADO ' + M.backup.REPO + ', sem chaves)</label>' +
      '<p class="m" id="bkSt">' + (c.ghUltimo ? 'Último: ' + new Date(c.ghUltimo).toLocaleString('pt-BR') : (c.ghTok ? 'Ainda não fez nenhum.' : 'Precisa do token do GitHub (lá embaixo).')) + '</p>' +
      '<div class="lin"><button class="bt p" id="bkGhUp">☁️⬆ Mandar agora</button><button class="bt p" id="bkGhDown">☁️⬇ Trazer do GitHub</button></div></div>' +
      '<div class="card"><h2>🤖 IA</h2><label class="m">Qual IA</label><select id="gProv">' + Object.entries(M.PROV).map(([k, p]) => '<option value="' + k + '"' + (k === c.prov ? ' selected' : '') + '>' + E(p.nome) + '</option>').join('') + '</select>' +
      '<label class="m">Modelo (vazio = ' + E((M.PROV[c.prov] || {}).modelo || '') + ')</label><input type="text" id="gMod" value="' + E(c.modelo) + '">' +
      '<label class="m">Chave da ' + E((M.PROV[c.prov] || {}).nome || '') + ' (fica só neste aparelho)</label><input type="password" id="gKey" value="' + E(c.chaves[c.prov] || '') + '">' +
      (c.prov === 'ollama' ? '<label class="m">Endereço do Ollama</label><input type="text" id="gOll" value="' + E(c.ollama) + '">' : '') +
      '<label class="m">Mensagens que o chat livre manda (as últimas)</label><input type="number" id="gMsg" min="2" max="40" value="' + c.msgs + '">' +
      '<label class="m">Tamanho máximo de um arquivo mandado para analisar (letras)</label><input type="number" id="gMax" min="2000" max="200000" step="1000" value="' + c.maxArq + '"></div>' +
      '<div class="card"><h2>🗣 Voz Francisco</h2><p class="m">A mesma dos outros apps: o programinha <b>voz-francisco.py</b> (grátis, sem chave) ligado no Termux ou no PC. Com ele ligado, o SK Mapa fala com a Francisco sozinho.</p>' +
      '<select id="gMotor"><option value="">🗣 Francisco (se estiver ligada) — senão a voz do aparelho</option><option value="aparelho"' + (c.motorVoz === 'aparelho' ? ' selected' : '') + '>📱 Só a voz do aparelho</option></select>' +
      '<label class="m">Voz do Francisco</label><select id="gVozFr">' + [['pt-BR-FranciscoNeural', 'Francisco'], ['pt-BR-AntonioNeural', 'Antonio'], ['pt-BR-ThalitaMultilingualNeural', 'Thalita'], ['pt-BR-FranciscaNeural', 'Francisca']].map(([v, n]) => '<option value="' + v + '"' + ((c.vozFr || 'pt-BR-FranciscoNeural') === v ? ' selected' : '') + '>' + n + '</option>').join('') + '</select>' +
      '<p id="frSt" class="m">⏳ vendo se a Francisco está ligada…</p><div class="lin"><button class="bt f" id="frTesta">▶ Testar</button><button class="bt p" id="frBaixa">⬇ voz-francisco.py</button><button class="bt p" id="frCmd">📋 Comando do Termux</button></div>' +
      '<p class="m">Primeira vez: toque ⬇ (vai para Downloads), depois 📋 e cole no Termux. Deixe o Termux aberto.</p></div>' +
      '<div class="card"><h2>🔊 Voz do aparelho (reserva)</h2>' + (!M.voz.temVoz ? '<p>❌ Este navegador não tem voz. Abra o SK Mapa no <b>Chrome</b> do celular (ou no Edge do PC).</p>' : '<select id="gVoz"><option value="">Automática (Francisco, pte ou a do sistema)</option>' + (M.voz.ANDROID ? '<option value="' + M.voz.SISTEMA + '"' + (c.voz === M.voz.SISTEMA ? ' selected' : '') + '>📱 Voz do sistema do Android (a das configurações)</option>' : '') + (() => { const pt = M.voz.vozesPt(), todas = M.voz.todas(), l = pt.length ? pt : todas; return l.map((v) => '<option value="' + E(v.name) + '"' + (c.voz === v.name ? ' selected' : '') + '>' + E(v.name + ' — ' + v.lang) + '</option>').join(''); })() + '</select><p class="m">Usando agora: <b>' + E((M.voz.vozBoa() || {}).name || 'nenhuma') + '</b> · ' + M.voz.todas().length + ' vozes no aparelho</p><label class="m">Velocidade</label><input type="range" id="gVel" min="0.7" max="1.5" step="0.05" value="' + (c.vozVel || 1) + '"><div class="lin"><button class="bt f" id="gTesta">▶ Testar a voz</button><button class="bt p" id="gVozR">🔄 Procurar vozes de novo</button></div>' + (M.voz.ANDROID ? '<p class="m">No celular, o Chrome usa a voz escolhida em <b>Configurações → Acessibilidade (ou Sistema) → Saída de texto para fala → Google → ⚙️ → Idioma: Português (Brasil) → Instalar dados de voz</b>; ali você escolhe a voz (a pte é uma delas).</p>' : '') + '') + '</div>' +
      '<div class="card"><h2>🐙 GitHub e ⌨ terminal</h2><label class="m">Token do GitHub (fica só neste aparelho)</label><input type="password" id="gGh" value="' + E(c.ghTok) + '"><label class="m">Endereço do terminal (ttyd)</label><input type="text" id="gT" value="' + E(c.termUrl) + '"></div>' +
      '<div class="card"><button class="bt f" id="gOk">💾 Guardar</button><p class="m">Nunca cole chave ou token numa conversa com IA. Aqui elas ficam só no aparelho e não vão no ⬇ zip.</p></div>';
    $('#bkB').onclick = async () => { await trabalho('montando o backup…', async () => { const r = await M.backup.arquivo($('#bkCh').checked); M.baixar(r.nome, r.blob); M.aviso('💾 ' + r.resumo, '', 6000); }); };
    $('#bkC').onclick = async () => { await trabalho('montando o backup…', async () => { const r = await M.backup.arquivo($('#bkCh').checked); await M.compartilhar(r.nome, r.blob); }); };
    $('#bkR').onchange = async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; await trabalho('restaurando…', async () => { const r = await M.backup.restaurarArquivo(f); M.aviso('♻️ Voltou: ' + r + ' — abri a conversa no 🤖 IA (as outras estão na lista de cima)', '', 9000); cabecalho(); irPara('ia'); }); };
    $('#bkAuto').onchange = (e) => { c.autoGh = e.target.checked; M.salvarCfg(); if (c.autoGh) { if (!c.ghTok) return M.aviso('Ponha o token do GitHub aqui embaixo e toque 💾 Guardar.'); M.backup.auto(true); M.aviso('☁️ Backup automático ligado: manda quando algo muda (no máximo a cada 3 min) e quando você sai do app.', '', 7000); } };
    $('#bkGhUp').onclick = async () => { await trabalho('mandando para o GitHub…', async () => { const r = await M.backup.subir(); M.aviso('☁️ Mandado: ' + r, '', 6000); pintarCfg(); }); };
    $('#bkGhDown').onclick = async () => { if (!confirm('Trazer o backup do GitHub e juntar com o que tem aqui?')) return; await trabalho('trazendo do GitHub…', async () => { const r = await M.backup.descer(); M.aviso('♻️ Voltou do GitHub: ' + r + ' — abri a conversa no 🤖 IA (as outras estão na lista de cima)', '', 9000); cabecalho(); irPara('ia'); }); };
    $('#gMotor').onchange = (e) => { c.motorVoz = e.target.value; M.salvarCfg(); };
    $('#gVozFr').onchange = (e) => { c.vozFr = e.target.value; M.salvarCfg(); };
    $('#frTesta').onclick = () => M.voz.falar('Olá, Maikon. Esta é a voz que vai ler as respostas para você.');
    $('#frBaixa').onclick = async () => { const t = window.SKMAPA_VOZPY || (await fetch('voz-francisco.py').then((r) => (r.ok ? r.text() : '')).catch(() => '')); if (!t) return M.aviso('Não achei o voz-francisco.py dentro da pasta do SK Mapa.'); M.baixar('voz-francisco.py', new Blob([t], { type: 'text/x-python' })); };
    $('#frCmd').onclick = () => M.copiar('pip install edge-tts; python ~/storage/downloads/voz-francisco.py');
    M.voz.testarFr().then((ok) => { const x = $('#frSt'); if (x) x.innerHTML = ok ? '✅ <b>A Francisco está ligada.</b>' : '⚪ A Francisco está desligada — ligue o voz-francisco.py no Termux.'; });
    if ($('#gVoz')) {
      $('#gVoz').onchange = (e) => { c.voz = e.target.value; M.salvarCfg(); pintarCfg(); };
      $('#gVel').onchange = (e) => { c.vozVel = +e.target.value; M.salvarCfg(); };
      $('#gTesta').onclick = () => M.voz.falar('Olá, Maikon. Esta é a voz que vai ler as respostas para você.');
      $('#gVozR').onclick = () => { M.voz.falar(' '); setTimeout(pintarCfg, 800); };
    }
    $('#gProv').onchange = (e) => { c.prov = e.target.value; c.modelo = ''; M.salvarCfg(); pintarCfg(); };
    $('#gOk').onclick = () => { c.modelo = $('#gMod').value.trim(); c.chaves[c.prov] = $('#gKey').value.trim(); if ($('#gOll')) c.ollama = $('#gOll').value.trim(); c.msgs = +$('#gMsg').value || 6; c.maxArq = +$('#gMax').value || 12000; c.ghTok = $('#gGh').value.trim(); c.termUrl = $('#gT').value.trim(); M.salvarCfg(); M.aviso('💾 Guardado'); };
  }
  // ---------- começo ----------
  M.on('vozes', () => { if (aba === 'cfg') pintarCfg(); });
  M.on('projeto', () => { M.mapa.analisar(); aberto = null; cabecalho(); });
  (async () => { cabecalho(); await M.conv.carregar(); await M.criar.carregar(); const u = localStorage.getItem('skmapa:ultimo'); if (u) { try { await M.abrirProjeto(u); } catch (e) {} } irPara('proj'); })();
  if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) (function(){return new Promise(function(){})})('sw.js').catch(() => {});
})(window.M);
