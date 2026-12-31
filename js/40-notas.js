/* SK Mapa — 40-notas.js · 📒 notas (cada resposta da IA fica guardada) e ✏️ rascunhos (código refatorado):
   ver a diferença, ✅ aplicar no projeto (guarda o original), ↩ desfazer, ⬇ baixar notas e a versão funcional (.zip). */
(function (M) {
  'use strict';
  function diff(a, b) { // diferença simples por linha (para ver o que muda)
    const A = a.split('\n'), B = b.split('\n'), n = A.length, m = B.length;
    if (n * m > 4e6) return '<p class="m">Arquivo grande demais para mostrar a diferença linha por linha.</p>';
    const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const out = []; let i = 0, j = 0, ig = 0;
    while (i < n || j < m) {
      if (i < n && j < m && A[i] === B[j]) { ig++; if (ig <= 2) out.push('<div class="d0">  ' + M.esc(A[i]) + '</div>'); else if (ig === 3) out.push('<div class="d0">  …</div>'); i++; j++; continue; }
      ig = 0;
      if (j < m && (i >= n || L[i][j + 1] >= L[i + 1][j])) out.push('<div class="d1">+ ' + M.esc(B[j++]) + '</div>'); else out.push('<div class="d2">- ' + M.esc(A[i++]) + '</div>');
    }
    return '<div class="diff">' + out.join('') + '</div>';
  }
  function aplicar(p) { const r = M.S.rascunhos[p]; if (!r) return; r.original = M.S.arquivos[p]; M.S.arquivos[p] = r.texto; r.aplicado = new Date().toISOString(); M.mapa.analisar(); M.salvar(); M.emitir('notas'); M.emitir('arquivos'); }
  function desfazer(p) { const r = M.S.rascunhos[p]; if (!r || r.original == null) return; M.S.arquivos[p] = r.original; delete r.aplicado; delete r.original; M.mapa.analisar(); M.salvar(); M.emitir('notas'); M.emitir('arquivos'); }
  function jogarFora(p) { delete M.S.rascunhos[p]; M.salvar(); M.emitir('notas'); }
  function notasMD() { return '# 📒 Notas — ' + M.S.nome + '\n\n' + M.S.notas.map((n) => '## ' + n.titulo + '\n_' + new Date(n.quando).toLocaleString('pt-BR') + (n.pergunta ? ' · pedido: ' + n.pergunta : '') + '_\n\n' + n.texto + '\n').join('\n---\n\n'); }
  async function zipProjeto() {
    const z = new JSZip(), raiz = (M.S.nome || 'projeto').replace(/[^\w.-]+/g, '-') + '/';
    for (const [p, t] of Object.entries(M.S.arquivos)) z.file(raiz + p, t);
    z.file(raiz + 'NOTAS-SK-MAPA.md', notasMD());
    return z.generateAsync({ type: 'blob', compression: 'DEFLATE' });
  }
  M.notas = { diff, aplicar, desfazer, jogarFora, notasMD, zipProjeto };
})(window.M);
