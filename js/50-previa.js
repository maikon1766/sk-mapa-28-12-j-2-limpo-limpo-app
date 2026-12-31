/* SK Mapa — 50-previa.js · 👁 prévia que roda a página com o CSS e o JS do projeto dentro, e 🐞 registro de erros. */
(function (M) {
  'use strict';
  function normal(p) { const o = []; p.split('/').forEach((s) => { if (!s || s === '.') return; if (s === '..') o.pop(); else o.push(s); }); return o.join('/'); }
  const externo = (u) => !u || /^(?:[a-z][\w+.-]*:|\/\/|data:|#)/i.test(u.trim());
  const PEGA = '<script>(function(){function m(t,x){try{parent.postMessage({skLog:{tipo:t,texto:String(x).slice(0,2000)}},"*")}catch(e){}}' +
    'window.addEventListener("error",function(e){m("erro",(e.message||"erro")+(e.lineno?" (linha "+e.lineno+")":"")+(e.filename&&e.filename.indexOf("srcdoc")<0?" "+e.filename:""))});' +
    'window.addEventListener("unhandledrejection",function(e){m("erro","Promise: "+(e.reason&&e.reason.message||e.reason))});' +
    '["error","warn"].forEach(function(k){var o=console[k];console[k]=function(){m(k==="error"?"erro":"aviso",[].map.call(arguments,function(a){try{return typeof a==="object"?JSON.stringify(a):a}catch(e){return a}}).join(" "));return o.apply(console,arguments)}})})();<\/script>';
  function montar(p, outros) {
    const A = outros || M.S.arquivos, d = p.includes('/') ? p.slice(0, p.lastIndexOf('/') + 1) : '', faltam = [];
    let t = A[p] || '';
    t = t.replace(/<link\b[^>]*>/gi, (m) => { if (!/stylesheet/i.test(m)) return m; const h = (/href\s*=\s*["']([^"']+)/i.exec(m) || [])[1]; if (externo(h)) return m; const c = A[normal(d + h.split('?')[0])]; if (c == null) { faltam.push(h); return m; } return '<style>\n' + c + '\n</style>'; });
    t = t.replace(/<script([^>]*?)\s+src\s*=\s*["']([^"']+)["']([^>]*)>\s*<\/script>/gi, (m, a, s, z) => { if (externo(s)) return m; const c = A[normal(d + s.split('?')[0])]; if (c == null) { faltam.push(s); return m; } return '<script' + a + z + '>\n' + c.replace(/<\/script/gi, '<\\/script') + '\n</script>'; });
    t = /<head[^>]*>/i.test(t) ? t.replace(/<head[^>]*>/i, (m) => m + PEGA) : PEGA + t;
    const tsx = /<script[^>]+type=["']module["'][^>]+src=["'][^"']+\.(tsx|ts|jsx)["']/i.test(A[p] || '');
    return { html: t, faltam, tsx };
  }
  window.addEventListener('message', (e) => { const l = e.data && e.data.skLog; if (!l || e.data.skCriar === 0) return; M.S.log.push({ tipo: l.tipo, texto: l.texto, quando: Date.now() }); if (M.S.log.length > 300) M.S.log.splice(0, M.S.log.length - 300); M.emitir('log'); });
  M.previa = { montar };
})(window.M);
