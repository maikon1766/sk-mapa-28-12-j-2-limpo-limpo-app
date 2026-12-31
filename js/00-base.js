/* SK Mapa — 00-base.js · estado, salvar sozinho (IndexedDB), avisos, baixar/compartilhar */
window.M = (function () {
  'use strict';
  const M = { versao: '28/12-J' };
  M.$ = (s, r) => (r || document).querySelector(s);
  M.$$ = (s, r) => [...(r || document).querySelectorAll(s)];
  M.esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  M.kb = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : n >= 1024 ? (n / 1024).toFixed(1) + ' KB' : n + ' B');
  M.tok = (t) => Math.ceil(String(t || '').length / 4);
  M.hash = (t) => { let h = 5381; t = String(t || ''); for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
  M.uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  // ---------- estado (tudo do projeto aberto) ----------
  M.S = { nome: '', arquivos: {}, notas: [], rascunhos: {}, resumos: {}, chat: [], log: [] };
  M.cfg = { prov: 'groq', modelo: '', chaves: {}, prompt: '', ollama: 'http://127.0.0.1:11434', ghTok: '', msgs: 6, maxArq: 12000, termUrl: 'ws://127.0.0.1:7681/ws', receitas: [], modelos: {}, lerSozinho: true, fio: false, guia: false, autoGh: false, termModo: 'sk', voz: '', vozVel: 1 };
  try { Object.assign(M.cfg, JSON.parse(localStorage.getItem('skmapa:cfg') || '{}')); } catch (e) {}
  M.salvarCfg = () => { try { localStorage.setItem('skmapa:cfg', JSON.stringify(M.cfg)); } catch (e) {} };
  // ---------- salvar sozinho ----------
  let db = null;
  function abrirDB() { return db ? Promise.resolve(db) : new Promise((ok, no) => { const r = indexedDB.open('skmapa', 1); r.onupgradeneeded = () => r.result.createObjectStore('p'); r.onsuccess = () => { db = r.result; ok(db); }; r.onerror = () => no(r.error); }); }
  async function put(k, v) { const d = await abrirDB(); return new Promise((ok, no) => { const t = d.transaction('p', 'readwrite'); t.objectStore('p').put(v, k); t.oncomplete = ok; t.onerror = () => no(t.error); }); }
  async function get(k) { const d = await abrirDB(); return new Promise((ok, no) => { const t = d.transaction('p').objectStore('p').get(k); t.onsuccess = () => ok(t.result); t.onerror = () => no(t.error); }); }
  async function keys() { const d = await abrirDB(); return new Promise((ok) => { const t = d.transaction('p').objectStore('p').getAllKeys(); t.onsuccess = () => ok(t.result || []); t.onerror = () => ok([]); }); }
  async function del(k) { const d = await abrirDB(); return new Promise((ok) => { const t = d.transaction('p', 'readwrite'); t.objectStore('p').delete(k); t.oncomplete = ok; }); }
  let timer = null;
  M.salvar = () => { clearTimeout(timer); timer = setTimeout(M.salvarJa, 700); };
  M.salvarJa = async () => { if (!M.S.nome) return; try { await put('proj:' + M.S.nome, M.S); localStorage.setItem('skmapa:ultimo', M.S.nome); const el = M.$('#salvo'); if (el) el.textContent = '💾 salvo ' + new Date().toLocaleTimeString('pt-BR').slice(0, 5); } catch (e) { M.aviso('Não consegui salvar: ' + e.message, 'ruim'); } };
  M.db = { get, put };
  M.projetos = async () => (await keys()).filter((k) => String(k).startsWith('proj:')).map((k) => k.slice(5));
  M.abrirProjeto = async (nome) => { const p = await get('proj:' + nome); if (!p) return false; M.S = Object.assign({ notas: [], rascunhos: {}, resumos: {}, chat: [], log: [] }, p); localStorage.setItem('skmapa:ultimo', nome); M.emitir('projeto'); return true; };
  M.apagarProjeto = (nome) => del('proj:' + nome);
  M.novoProjeto = (nome, arquivos) => { M.S = { nome, arquivos, notas: [], rascunhos: {}, resumos: {}, chat: [], log: [] }; M.salvarJa(); M.emitir('projeto'); };
  // ---------- eventos ----------
  const ouv = {};
  M.on = (e, f) => { (ouv[e] = ouv[e] || []).push(f); };
  M.emitir = (e, d) => (ouv[e] || []).forEach((f) => { try { f(d); } catch (x) { console.error(x); } });
  // ---------- avisos ----------
  M.aviso = (t, tipo, ms) => { const a = M.$('#aviso'); if (!a) return; a.textContent = t; a.style.background = tipo === 'ruim' ? '#991b1b' : '#111827'; a.style.display = 'block'; clearTimeout(M.aviso.t); M.aviso.t = setTimeout(() => (a.style.display = 'none'), ms || 3500); };
  // ---------- baixar (compartilhar no celular) ----------
  // ⬇ baixar = salva o arquivo direto · 📤 compartilhar = abre o compartilhar do celular (WhatsApp, Drive…)
  M.soBaixar = (nome, blob) => { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 8000); };
  M.compartilhar = async (nome, blob) => {
    let f = null; try { f = new File([blob], nome, { type: blob.type || 'application/octet-stream' }); } catch (e) {}
    if (f && navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: nome }); return true; } catch (e) { if (e.name === 'AbortError') return true; } }
    M.aviso('Este aparelho não compartilha arquivo daqui — baixei em vez disso.'); M.soBaixar(nome, blob); return false;
  };
  M.baixar = async (nome, blob) => M.soBaixar(nome, blob);
  M.copiar = async (t) => { try { await navigator.clipboard.writeText(t); M.aviso('📋 Copiado'); } catch (e) { const x = document.createElement('textarea'); x.value = t; document.body.appendChild(x); x.select(); document.execCommand('copy'); x.remove(); M.aviso('📋 Copiado'); } };
  M.ehTexto = (p) => /\.(html?|css|scss|js|mjs|cjs|jsx|ts|tsx|json|md|txt|py|sh|yml|yaml|toml|xml|svg|vue|svelte|sql|env\.example|gitignore)$/i.test(p) || /(^|\/)(Dockerfile|Procfile|\.replit)$/.test(p);
  M.pula = (p) => /(^|\/)(node_modules|\.git|dist|build|\.cache|\.next|__pycache__|\.upm|\.local)\//.test(p) || /(^|\/)(package-lock\.json|yarn\.lock|pnpm-lock\.yaml)$/.test(p);
  M.texto = (p) => M.S.arquivos[p] || '';
  return M;
})();
