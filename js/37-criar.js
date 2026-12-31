/* SK Mapa — 37-criar.js · ✨ CRIAR DO ZERO
   Você descreve (ou fala) o que quer → a IA faz UM arquivo HTML completo → prévia na hora.
   Pede mudanças em cima dele, volta versão, conserta os erros da prévia, baixa ou vira projeto.
   Tudo salvo sozinho (não depende de projeto). */
(function (M) {
  'use strict';
  const D = { nome: 'meu-app', versoes: [], atual: -1, erros: [], modo: 'html' };
  const REGRAS = 'Você cria apps para celular num ÚNICO arquivo HTML completo (CSS e JavaScript dentro do arquivo; sem bibliotecas de fora, sem CDN; sem servidor). ' +
    'Tema claro e simples, botões grandes, textos em português do Brasil, funciona no celular Android. Salve os dados do usuário em localStorage quando fizer sentido. ' +
    'Não use alert/confirm em excesso. Devolva o arquivo INTEIRO num único bloco ```html … ``` e depois, em no máximo 3 linhas, o que fez.';
  const REGRAS_V = 'Você cria projetos em QUALQUER formato (html, css, js, py, md, json, sh, ts, txt…), em vários arquivos organizados em pastas quando fizer sentido (modular). ' +
    'Se for app de navegador, tenha um index.html que funcione abrindo direto (sem servidor, sem CDN), tema claro, textos em português do Brasil. ' +
    'Para CADA arquivo escreva exatamente uma linha  ### ARQUIVO: caminho/nome.ext  e logo abaixo um bloco ``` com o conteúdo INTEIRO. ' +
    'Em mudanças, devolva SÓ os arquivos que mudaram (inteiros); para apagar um arquivo escreva  ### APAGAR: caminho. No fim, em até 3 linhas, o que fez.';
  function extrairVarios(r) {
    const arq = {}, apagar = []; const re = /###\s*(ARQUIVO|APAGAR)\s*:\s*`?([^\n`]+?)`?\s*\n(?:\s*```[^\n]*\n([\s\S]*?)\n```)?/g; let m;
    while ((m = re.exec(r))) { const c = m[2].trim().replace(/^\.?\//, ''); if (m[1] === 'APAGAR') apagar.push(c); else if (m[3] != null) arq[c] = m[3] + '\n'; }
    if (!Object.keys(arq).length) { const re2 = /```[\w+-]*[ \t]+([\w./-]+\.\w+)[ \t]*\n([\s\S]*?)\n```/g; while ((m = re2.exec(r))) arq[m[1].replace(/^\.?\//, '')] = m[2] + '\n'; }
    const fim = r.replace(/###\s*(ARQUIVO|APAGAR)[^\n]*\n/g, '').replace(/```[\s\S]*?```/g, '').trim();
    return { arq, apagar, nota: fim.slice(0, 600) };
  }
  const arquivos = () => (D.versoes[D.atual] && D.versoes[D.atual].arquivos) || null;
  async function pedirVarios(texto, soArq) {
    const at = arquivos(); let msg;
    if (!at) msg = 'CRIE: ' + texto;
    else {
      const lista = Object.keys(at).sort().map((p) => '- ' + p + ' (' + at[p].split('\n').length + ' linhas)').join('\n');
      if (soArq) msg = 'Meu projeto tem estes arquivos:\n' + lista + '\n\nEste é o arquivo ' + soArq + ':\n### ARQUIVO: ' + soArq + '\n```\n' + at[soArq] + '\n```\n\nMUDE SÓ ESTE ARQUIVO assim (devolva-o inteiro; se precisar MESMO mudar outro, diga qual): ' + texto;
      else { const tot = Object.values(at).reduce((a, t) => a + t.length, 0); const dentro = tot <= 40000 ? Object.keys(at).sort().map((p) => '### ARQUIVO: ' + p + '\n```\n' + at[p] + '\n```').join('\n\n') : 'PLANO (o projeto é grande; arquivos e funções):\n' + planoDe(at);
        msg = 'Meu projeto atual:\n' + lista + '\n\n' + dentro + '\n\nMUDE assim (devolva só os arquivos que mudam, inteiros): ' + texto; }
    }
    const sis = M.cfg.prompt; M.cfg.prompt = (sis ? sis + '\n\n' : '') + REGRAS_V;
    let r; try { r = await M.ia.chamar([{ role: 'user', content: msg }], { max: 16000 }); } finally { M.cfg.prompt = sis; }
    const x = extrairVarios(r); if (!Object.keys(x.arq).length && !x.apagar.length) throw new Error('A IA não devolveu arquivos. Resposta: ' + r.slice(0, 200));
    const novo = Object.assign({}, at || {}, x.arq); x.apagar.forEach((p) => delete novo[p]);
    D.versoes = D.versoes.slice(0, D.atual + 1); D.versoes.push({ arquivos: novo, mudou: Object.keys(x.arq), pedido: (soArq ? '[' + soArq + '] ' : '') + texto, nota: x.nota, quando: Date.now() }); D.atual = D.versoes.length - 1; D.erros = [];
    if (D.versoes.length > 30) { D.versoes.shift(); D.atual--; }
    salvar(); return x;
  }
  function planoDe(at) { const sal = M.S; M.S = { nome: 'x', arquivos: at, notas: [], rascunhos: {}, resumos: {}, chat: [], log: [] }; try { M.mapa.analisar(); return M.mapa.planoTexto(false); } finally { M.S = sal; M.mapa.analisar(); } }
  function entrada() { const at = arquivos(); if (!at) return ''; return Object.keys(at).filter((p) => /\.html?$/i.test(p)).sort((a, b) => (/(^|\/)index\.html$/i.test(b) ? 1 : 0) - (/(^|\/)index\.html$/i.test(a) ? 1 : 0) || a.length - b.length)[0] || ''; }
  function editarArq(p, t) { const at = arquivos(); if (!at) return; at[p] = t; salvar(); }
  function salvar() { try { M.db.put('criacao', JSON.parse(JSON.stringify(D))); } catch (e) {} }
  async function carregar() { try { const x = await M.db.get('criacao'); if (x) Object.assign(D, x); } catch (e) {} }
  const html = () => D.versoes[D.atual] ? D.versoes[D.atual].html : '';
  function extrair(r) {
    const bl = [...String(r).matchAll(/```(?:html|HTML)?\s*\n([\s\S]*?)```/g)].map((m) => m[1]).sort((a, b) => b.length - a.length);
    let h = bl[0] || ''; if (!h) { const i = r.search(/<!doctype html|<html/i); if (i >= 0) h = r.slice(i); }
    if (!/<(html|body|div|script|!doctype)/i.test(h)) return null;
    const fim = r.replace(/```[\s\S]*?```/g, '').trim();
    return { html: h.trim() + '\n', nota: fim.slice(0, 600) };
  }
  async function pedir(texto) {
    const atual = html();
    const msg = atual ? 'Este é o meu app atual:\n```html\n' + atual + '\n```\n\nMUDE assim (mantenha tudo o que já funciona): ' + texto : 'CRIE: ' + texto;
    const sis = M.cfg.prompt; M.cfg.prompt = (sis ? sis + '\n\n' : '') + REGRAS; // o seu prompt + as regras do HTML único (aparecem no 👁 último pedido)
    let r; try { r = await M.ia.chamar([{ role: 'user', content: msg }], { max: 16000 }); } finally { M.cfg.prompt = sis; }
    const x = extrair(r); if (!x) throw new Error('A IA não devolveu um HTML. Resposta: ' + r.slice(0, 200));
    D.versoes = D.versoes.slice(0, D.atual + 1); D.versoes.push({ html: x.html, pedido: texto, nota: x.nota, quando: Date.now() }); D.atual = D.versoes.length - 1; D.erros = [];
    if (D.versoes.length > 30) { D.versoes.shift(); D.atual--; }
    salvar(); return x;
  }
  function voltar() { if (D.atual > 0) { D.atual--; D.erros = []; salvar(); return true; } return false; }
  function avancar() { if (D.atual < D.versoes.length - 1) { D.atual++; D.erros = []; salvar(); return true; } return false; }
  function comecarDeNovo(modo) { D.versoes = []; D.atual = -1; D.erros = []; if (modo) D.modo = modo; salvar(); }
  function usarArquivo(nome, texto) { D.versoes.push({ html: texto, pedido: '(arquivo ' + nome + ')', nota: '', quando: Date.now() }); D.atual = D.versoes.length - 1; D.nome = nome.replace(/\.html?$/i, '').split('/').pop(); D.erros = []; salvar(); }
  // prévia: pega os erros e manda para cá
  const PEGA = '<script>(function(){function m(t){try{parent.postMessage({skCriar:String(t).slice(0,400)},"*")}catch(e){}}window.addEventListener("error",function(e){m((e.message||"erro")+(e.lineno?" (linha "+e.lineno+")":""))});window.addEventListener("unhandledrejection",function(e){m("Promessa: "+(e.reason&&e.reason.message||e.reason))});var ce=console.error;console.error=function(){m([].join.call(arguments," "));ce.apply(console,arguments)}})()<\/script>';
  function previa() { if (arquivos()) { const e = entrada(); if (!e) return ''; return M.previa.montar(e, arquivos()).html.replace(/parent\.postMessage\(\{skLog:/g, 'parent.postMessage({skCriar:0,skLog:'); } const h = html(); if (!h) return ''; return /<head[^>]*>/i.test(h) ? h.replace(/<head[^>]*>/i, (x) => x + PEGA) : PEGA + h; }
  window.addEventListener('message', (e) => { if (e.data && e.data.skCriar === 0 && e.data.skLog && aba0()) { D.erros.push(e.data.skLog.texto); D.erros = D.erros.slice(-30); M.emitir('criarErro'); return; } if (e.data && e.data.skCriar) { D.erros.push(e.data.skCriar); D.erros = D.erros.slice(-30); M.emitir('criarErro'); } });
  const aba0 = () => { const f = document.getElementById('crPrev'); return f && !f.closest('[hidden]'); };
  M.criar = { pedirVarios, arquivos, entrada, editarArq, D, carregar, pedir, voltar, avancar, comecarDeNovo, usarArquivo, html, previa, salvar };
})(window.M);
