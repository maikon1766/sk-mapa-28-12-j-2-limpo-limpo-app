/* SK Mapa — 10-importar.js · 📦 zip · 📁 pasta · 🐙 repositório do GitHub (token fica só no aparelho) */
(function (M) {
  'use strict';
  async function deZip(f) {
    const z = await JSZip.loadAsync(f); const ents = Object.entries(z.files).filter(([p, e]) => !e.dir);
    const tops = new Set(ents.map(([p]) => p.split('/')[0])); const corta = tops.size === 1 && ents.every(([p]) => p.includes('/'));
    const arqs = {}; let pulados = 0;
    for (const [p, e] of ents) { const c = corta ? p.slice(p.indexOf('/') + 1) : p; if (!c || M.pula(c)) continue; if (!M.ehTexto(c)) { pulados++; continue; } arqs[c] = await e.async('string'); }
    M.novoProjeto(f.name.replace(/\.zip$/i, ''), arqs); return { n: Object.keys(arqs).length, pulados };
  }
  async function dePasta(fs) {
    const arqs = {}; let pulados = 0;
    for (const f of fs) { const p = (f.webkitRelativePath || f.name).split('/').slice(1).join('/') || f.name; if (M.pula(p)) continue; if (!M.ehTexto(p)) { pulados++; continue; } arqs[p] = await f.text(); }
    M.novoProjeto(fs[0] ? (fs[0].webkitRelativePath || 'projeto').split('/')[0] : 'projeto', arqs); return { n: Object.keys(arqs).length, pulados };
  }
  // ---------- GitHub ----------
  async function gh(caminho, opt) {
    const r = await fetch('https://api.github.com' + caminho, Object.assign({ headers: { Authorization: 'Bearer ' + M.cfg.ghTok, Accept: 'application/vnd.github+json' } }, opt || {}));
    if (!r.ok) { let m = r.status + ''; try { m = (await r.json()).message || m; } catch (e) {} throw new Error('GitHub: ' + m); }
    return r.json();
  }
  async function repos() { const out = []; for (let pg = 1; pg <= 5; pg++) { const l = await gh('/user/repos?per_page=100&sort=pushed&page=' + pg); out.push(...l); if (l.length < 100) break; } return out; }
  const b64 = (s) => { const bin = atob(s.replace(/\n/g, '')); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new TextDecoder().decode(u); };
  async function deRepo(nomeCompleto, ramo, aoAndar) {
    const info = await gh('/repos/' + nomeCompleto); const br = ramo || info.default_branch;
    const arv = await gh('/repos/' + nomeCompleto + '/git/trees/' + encodeURIComponent(br) + '?recursive=1');
    const lista = arv.tree.filter((t) => t.type === 'blob' && !M.pula(t.path) && M.ehTexto(t.path) && (t.size || 0) < 1500000);
    const arqs = {}; let i = 0;
    for (const t of lista) { i++; if (aoAndar) aoAndar(i, lista.length, t.path); const b = await gh('/repos/' + nomeCompleto + '/git/blobs/' + t.sha); arqs[t.path] = b.encoding === 'base64' ? b64(b.content) : b.content; }
    M.novoProjeto(nomeCompleto.split('/')[1], arqs); M.S.repo = { nome: nomeCompleto, ramo: br }; M.salvar();
    return { n: lista.length, pulados: arv.tree.filter((t) => t.type === 'blob').length - lista.length };
  }
  M.importar = { deZip, dePasta, repos, deRepo, gh };
})(window.M);
