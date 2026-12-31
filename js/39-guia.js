/* SK Mapa — 39-guia.js
   🧭 Guia curtinho (liga/desliga, ~900 letras, aparece na tela): a IA fica sabendo o que o SK Mapa tem, para te ensinar a usar.
   📄 MD → página: transforma um .md (ou uma resposta da IA) numa página tipo playground — cada código com 📋 ⬇ ▶ Rodar. */
(function (M) {
  'use strict';
  M.GUIA = 'Você está dentro do app SK Mapa (celular). Abas: 📁 Projeto (importar zip/pasta/GitHub, árvore, ver/editar arquivo, botões 🔍Analisar 📝Resumir 💡Explicar 🛠Refatorar); ✨ Criar (a IA cria um HTML único ou vários arquivos em árvore, prévia, 🔁 mudar, ↩ versão, ⬇, 📁 virar projeto); 🗺 Mapa (📖 explicar o ambiente, desenho de quem usa quem, plano de funções, PNG); no chat, cada código tem 💾 Salvar (vai para o projeto, ou para "meus-codigos"), ▶ rodar, ✨ levar ao Criar; 🤖 IA (chave reconhecida sozinha, conversa salva sozinha, ➕ Nova, 🧵 fio da meada, 🎤 falar, 🎙 conversa por voz, 🗣 Francisco); 📒 Notas (rascunhos ✅aplicar ↩desfazer, ⬇ versão funcional .zip, 📌 notas gerais); 👁 Prévia (roda o HTML e mostra erros); ⌨ Terminal (modo SK sem Termux: ajuda, ls, tree, cat, grep, find, funcs, md, zip, backup, receitas; ou modo Termux via ttyd); ⚙️ (chaves, voz, 💾 backup completo/restaurar, ☁️ backup automático no GitHub). O usuário fala por voz e não consegue digitar muito: responda curto, em português simples, dizendo qual aba e qual botão tocar.';
  // ---------- 📄 MD → página playground ----------
  const E = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function inline(t) { return E(t).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>'); }
  function mdHtml(md) {
    const L = String(md || '').replace(/\r/g, '').split('\n'); let h = '', i = 0, n = 0;
    while (i < L.length) {
      const l = L[i];
      const cerca = /^```\s*([\w+-]*)\s*(.*)$/.exec(l);
      if (cerca) { const lang = (cerca[1] || 'txt').toLowerCase(), nome = cerca[2] || ''; const c = []; i++; while (i < L.length && !/^```/.test(L[i])) c.push(L[i++]); i++; n++;
        const roda = /^(html|htm|svg|js|javascript|css)$/.test(lang);
        h += '<div class="bloco"><div class="bar"><span>' + E(nome || lang) + '</span><button onclick="cp(' + n + ')">📋</button><button onclick="bx(' + n + ',\'' + lang + '\')">⬇</button>' + (roda ? '<button onclick="rd(' + n + ',\'' + lang + '\')">▶ Rodar</button>' : '') + '</div><pre id="c' + n + '">' + E(c.join('\n')) + '</pre><iframe id="f' + n + '" hidden sandbox="allow-scripts allow-forms allow-modals"></iframe></div>'; continue; }
      let m;
      if ((m = /^(#{1,6})\s+(.*)$/.exec(l))) { h += '<h' + m[1].length + '>' + inline(m[2]) + '</h' + m[1].length + '>'; i++; continue; }
      if (/^\s*([-*+]|\d+[.)])\s+/.test(l)) { const ord = /^\s*\d/.test(l); h += ord ? '<ol>' : '<ul>'; while (i < L.length && /^\s*([-*+]|\d+[.)])\s+/.test(L[i])) h += '<li>' + inline(L[i++].replace(/^\s*([-*+]|\d+[.)])\s+/, '').replace(/^\[ \]/, '☐').replace(/^\[x\]/i, '☑')) + '</li>'; h += ord ? '</ol>' : '</ul>'; continue; }
      if (/^\|.*\|\s*$/.test(l)) { const rows = []; while (i < L.length && /^\|.*\|\s*$/.test(L[i])) rows.push(L[i++]); h += '<table>' + rows.filter((r) => !/^\|[\s:|-]+\|\s*$/.test(r)).map((r, k) => '<tr>' + r.slice(1, -1).split('|').map((c) => (k ? '<td>' : '<th>') + inline(c.trim()) + (k ? '</td>' : '</th>')).join('') + '</tr>').join('') + '</table>'; continue; }
      if (/^>\s?/.test(l)) { h += '<blockquote>' + inline(l.replace(/^>\s?/, '')) + '</blockquote>'; i++; continue; }
      if (/^(-{3,}|\*{3,})\s*$/.test(l)) { h += '<hr>'; i++; continue; }
      if (!l.trim()) { i++; continue; }
      const p = []; while (i < L.length && L[i].trim() && !/^(#{1,6}\s|```|\s*([-*+]|\d+[.)])\s|\||>)/.test(L[i])) p.push(L[i++]); h += '<p>' + inline(p.join('\n')).replace(/\n/g, '<br>') + '</p>';
    }
    return h;
  }
  function pagina(md, titulo) {
    titulo = titulo || ((/^#\s+(.*)$/m.exec(md) || [])[1]) || 'Página';
    return '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + E(titulo) + '</title><style>' +
      'body{font:16px/1.55 system-ui,sans-serif;background:#f8fafc;color:#111827;margin:0;padding:14px;max-width:900px;margin:auto}h1,h2,h3{line-height:1.25}code{background:#eef2ff;padding:1px 4px;border-radius:4px}' +
      '.bloco{border:1px solid #e5e7eb;border-radius:10px;background:#fff;margin:12px 0;overflow:hidden}.bar{display:flex;gap:6px;align-items:center;padding:6px 8px;background:#f1f5f9;border-bottom:1px solid #e5e7eb}.bar span{flex:1;font:600 13px ui-monospace,monospace;color:#475569}' +
      '.bar button{font:inherit;font-size:14px;border:1px solid #cbd5e1;background:#fff;border-radius:8px;padding:6px 10px}pre{margin:0;padding:10px;overflow-x:auto;font:13px/1.45 ui-monospace,monospace;white-space:pre}iframe{width:100%;height:60vh;border:0;border-top:1px solid #e5e7eb;background:#fff}' +
      'table{border-collapse:collapse;width:100%;display:block;overflow-x:auto}td,th{border:1px solid #e5e7eb;padding:6px}blockquote{border-left:4px solid #93c5fd;margin:8px 0;padding:4px 10px;color:#374151;background:#eff6ff}html,body{overscroll-behavior:none}' +
      '</style></head><body>' + mdHtml(md) +
      '<script>function t(n){return document.getElementById("c"+n).textContent}' +
      'function cp(n){navigator.clipboard.writeText(t(n)).then(function(){alert("Copiado")},function(){})}' +
      'var EXT={javascript:"js",js:"js",html:"html",htm:"html",css:"css",python:"py",py:"py",json:"json",bash:"sh",sh:"sh",md:"md",ts:"ts",tsx:"tsx",svg:"svg"};' +
      'function bx(n,l){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t(n)],{type:"text/plain"}));a.download="codigo-"+n+"."+(EXT[l]||"txt");document.body.appendChild(a);a.click();a.remove()}' +
      'function rd(n,l){var f=document.getElementById("f"+n),c=t(n);f.hidden=false;f.srcdoc=(l==="js"||l==="javascript")?"<pre id=o></pre><script>var o=document.getElementById(\\"o\\");console.log=function(){o.textContent+=[].join.call(arguments,\\" \\")+\\"\\\\n\\"};window.onerror=function(m){o.textContent+=\\"ERRO: \\"+m+\\"\\\\n\\"};<\\/script><script>"+c.replace(/<\\/script/gi,"<\\\\/script")+"<\\/script>":l==="css"?"<style>"+c+"</style><h1>Título</h1><p>Texto <a href=#>link</a></p><button>Botão</button>":c}' +
      '<\/script></body></html>';
  }
  M.md = { html: mdHtml, pagina };
})(window.M);
