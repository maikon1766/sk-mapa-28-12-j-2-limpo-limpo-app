/* SK Mapa — 38-backup.js · 💾 BACKUP COMPLETO e RESTAURAR
   • Arquivo .zip com TUDO: conversas, notas gerais, criações, projetos, receitas, ajustes (e as chaves, se você marcar).
   • ☁️ Backup automático no SEU GitHub (repositório PRIVADO sk-mapa-backup) — sem as chaves e sem o token.
   Restaurar JUNTA com o que já tem (não apaga nada). */
(function (M) {
  'use strict';
  const REPO = 'sk-mapa-backup', ARQ = 'backup-sk-mapa.json';
  // sem chaves = também tira chaves/senhas que estejam DENTRO dos arquivos e das conversas
  const SEG = /(postgres(?:ql)?|mysql|mongodb(?:\+srv)?):\/\/[^\s'"`]+:[^\s'"`@]+@[^\s'"`]+|-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----|\bgsk_[A-Za-z0-9]{20,}|\bgh[pousr]_[A-Za-z0-9]{20,}|\bgithub_pat_[A-Za-z0-9_]{20,}|\bAIza[0-9A-Za-z_-]{30,}|\bAQ\.[0-9A-Za-z_-]{30,}|\bsk-(?:ant-|or-|proj-)?[A-Za-z0-9_-]{20,}|\bxox[abp]-[A-Za-z0-9-]{10,}|\beyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{10,}/g;
  const limpa = (t) => (typeof t === 'string' ? t.replace(SEG, '[SEGREDO REMOVIDO]') : t);
  const ehSecreto = (p) => /(^|\/)\.env(\.|$)|\.(pem|key|p12|pfx|keystore|jks)$/i.test(p);
  function limparTudo(o) {
    if (o.projetos) for (const p of Object.values(o.projetos)) { if (!p || !p.arquivos) continue; for (const k of Object.keys(p.arquivos)) { if (ehSecreto(k)) delete p.arquivos[k]; else p.arquivos[k] = limpa(p.arquivos[k]); } }
    if (o.conversas) { for (const c of o.conversas.lista || []) { for (const m of c.msgs || []) m.content = limpa(m.content); c.resumo = limpa(c.resumo); } for (const n of o.conversas.notas || []) n.texto = limpa(n.texto); }
    if (o.criacao) for (const v of o.criacao.versoes || []) { v.html = limpa(v.html); if (v.arquivos) for (const k of Object.keys(v.arquivos)) { if (ehSecreto(k)) delete v.arquivos[k]; else v.arquivos[k] = limpa(v.arquivos[k]); } }
    return o;
  }
  async function montar(comChaves) {
    const cfg = JSON.parse(JSON.stringify(M.cfg));
    if (!comChaves) { cfg.chaves = {}; cfg.ghTok = ''; }
    const projetos = {};
    for (const n of await M.projetos()) { try { projetos[n] = await M.db.get('proj:' + n); } catch (e) {} }
    let conversas = null, criacao = null;
    try { conversas = await M.db.get('conversas'); } catch (e) {}
    try { criacao = await M.db.get('criacao'); } catch (e) {}
    const o = { app: 'SK Mapa', versao: M.versao, quando: new Date().toISOString(), comChaves: !!comChaves, cfg, conversas, criacao, projetos };
    return comChaves ? o : limparTudo(JSON.parse(JSON.stringify(o)));
  }
  async function arquivo(comChaves) {
    const b = await montar(comChaves), z = new JSZip();
    z.file('backup-sk-mapa.json', JSON.stringify(b));
    z.file('LEIA-ME.txt', 'Backup do SK Mapa de ' + b.quando + '\nPara voltar: SK Mapa → ⚙️ → 💾 Backup → ♻️ Restaurar e escolha este .zip.\n' + (comChaves ? 'ATENÇÃO: tem as suas CHAVES dentro. Não mande para ninguém.\n' : 'Sem chaves.\n'));
    const blob = await z.generateAsync({ type: 'blob', compression: 'DEFLATE' });
    const d = new Date(), dd = (n) => String(n).padStart(2, '0');
    return { blob, nome: 'backup-sk-mapa-' + d.getFullYear() + dd(d.getMonth() + 1) + dd(d.getDate()) + '-' + dd(d.getHours()) + dd(d.getMinutes()) + (comChaves ? '-COM-CHAVES' : '') + '.zip', resumo: contar(b) };
  }
  function contar(b) { const c = (b.conversas && b.conversas.lista) || []; return c.length + ' conversas (' + c.reduce((a, x) => a + x.msgs.length, 0) + ' mensagens) · ' + ((b.conversas && b.conversas.notas) || []).length + ' notas · ' + Object.keys(b.projetos || {}).length + ' projetos'; }
  // junta o backup com o que já tem
  async function aplicar(b) {
    if (!b || b.app !== 'SK Mapa') throw new Error('Este arquivo não é um backup do SK Mapa.');
    // ajustes: chaves só entram se vieram e você não tem
    if (b.cfg) { const ch = Object.assign({}, b.cfg.chaves || {}, M.cfg.chaves || {}); const tok = M.cfg.ghTok || b.cfg.ghTok || ''; const rec = M.cfg.receitas || []; for (const r of b.cfg.receitas || []) if (!rec.some((x) => x.nome === r.nome && x.cmd === r.cmd)) rec.push(r); Object.assign(M.cfg, b.cfg, { chaves: ch, ghTok: tok, receitas: rec }); M.salvarCfg(); }
    // conversas e notas: junta pelo id (fica a que tiver mais mensagens)
    let atual = null; try { atual = await M.db.get('conversas'); } catch (e) {}
    atual = atual || { lista: [], atual: '', notas: [] };
    if (b.conversas) {
      for (const c of b.conversas.lista || []) { const i = atual.lista.findIndex((x) => x.id === c.id); if (i < 0) atual.lista.push(c); else if ((c.msgs || []).length > atual.lista[i].msgs.length) atual.lista[i] = c; }
      for (const n of b.conversas.notas || []) if (!atual.notas.some((x) => x.id === n.id)) atual.notas.push(n);
      atual.lista.sort((a, z) => (z.quando || 0) - (a.quando || 0));
      // abre a conversa do backup (a que estava aberta nele, ou a mais recente com mensagens) — senão parecia que nada tinha voltado
      const daqui = atual.lista.find((x) => x.id === atual.atual);
      const doBk = (b.conversas.lista || []).find((x) => x.id === b.conversas.atual && (x.msgs || []).length) || (b.conversas.lista || []).filter((x) => (x.msgs || []).length).sort((a, z) => (z.quando || 0) - (a.quando || 0))[0];
      if (doBk && (!daqui || !(daqui.msgs || []).length)) atual.atual = doBk.id;
      atual.lista = atual.lista.filter((x) => (x.msgs || []).length || x.id === atual.atual || x.resumo);
      await M.db.put('conversas', atual); try { localStorage.setItem('skmapa:conversas', JSON.stringify(atual)); } catch (e) {}
    }
    if (b.criacao) { let c = null; try { c = await M.db.get('criacao'); } catch (e) {} if (!c || !(c.versoes || []).length) await M.db.put('criacao', b.criacao); }
    let np = 0; for (const [n, p] of Object.entries(b.projetos || {})) { if (!p) continue; let e = null; try { e = await M.db.get('proj:' + n); } catch (x) {} await M.db.put('proj:' + (e ? n + ' (backup)' : n), Object.assign({}, p, { nome: e ? n + ' (backup)' : n })); np++; }
    await M.conv.carregar(); if (M.criar) await M.criar.carregar();
    return contar(b);
  }
  async function restaurarArquivo(f) {
    let txt;
    if (/\.zip$/i.test(f.name)) { const z = await JSZip.loadAsync(f); const e = z.file('backup-sk-mapa.json') || Object.values(z.files).find((x) => /\.json$/.test(x.name)); if (!e) throw new Error('Não achei o backup dentro do zip.'); txt = await e.async('string'); }
    else txt = await f.text();
    return aplicar(JSON.parse(txt));
  }
  // ---------- ☁️ GitHub (privado, sem chaves) ----------
  async function gh(cam, op) { op = op || {}; const r = await fetch('https://api.github.com' + cam, Object.assign({}, op, { headers: Object.assign({ Authorization: 'Bearer ' + M.cfg.ghTok, Accept: 'application/vnd.github+json' }, op.headers || {}) })); const j = await r.json().catch(() => ({})); if (!r.ok) { const e = new Error((j && j.message) || 'GitHub ' + r.status); e.status = r.status; throw e; } return j; }
  let dono = '';
  async function garantirRepo() {
    if (!M.cfg.ghTok) throw new Error('Ponha o token do GitHub em ⚙️ primeiro.');
    if (!dono) dono = (await gh('/user')).login;
    try { await gh('/repos/' + dono + '/' + REPO); } catch (e) { if (e.status !== 404) throw e; await gh('/user/repos', { method: 'POST', body: JSON.stringify({ name: REPO, private: true, auto_init: true, description: 'Backup automático do SK Mapa (sem chaves)' }) }); await new Promise((r) => setTimeout(r, 1500)); }
    return dono + '/' + REPO;
  }
  const b64 = (t) => { const u = new TextEncoder().encode(t); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
  const deB64 = (b) => new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\n/g, '')), (c) => c.charCodeAt(0)));
  async function subir() {
    const rep = await garantirRepo(), b = await montar(false), txt = JSON.stringify(b);
    let sha; try { sha = (await gh('/repos/' + rep + '/contents/' + ARQ)).sha; } catch (e) { if (e.status !== 404) throw e; }
    await gh('/repos/' + rep + '/contents/' + ARQ, { method: 'PUT', body: JSON.stringify({ message: 'backup ' + b.quando, content: b64(txt), sha }) });
    M.cfg.ghUltimo = Date.now(); M.salvarCfg(); return contar(b);
  }
  async function descer() {
    const rep = await garantirRepo(); const meta = await gh('/repos/' + rep + '/contents/' + ARQ);
    const blob = await gh('/repos/' + rep + '/git/blobs/' + meta.sha);
    return aplicar(JSON.parse(deB64(blob.content)));
  }
  // automático: se ligado, sobe quando algo mudou (no máximo a cada 3 min) e quando o app vai para o fundo
  let ultimaMarca = '', subindo = false;
  async function marca() { let c = null; try { c = await M.db.get('conversas'); } catch (e) {} const l = (c && c.lista) || []; return l.length + ':' + l.reduce((a, x) => a + x.msgs.length + (x.quando || 0), 0) + ':' + ((c && c.notas) || []).length + ':' + (M.S.nome || '') + ':' + Object.keys(M.S.arquivos || {}).length; }
  async function auto(forcar) {
    if (!M.cfg.autoGh || !M.cfg.ghTok || subindo || !navigator.onLine) return;
    const m = await marca(); if (!forcar && m === ultimaMarca) return;
    subindo = true; try { await subir(); ultimaMarca = m; M.emitir('backup', { ok: true }); } catch (e) { M.emitir('backup', { ok: false, erro: e.message }); } finally { subindo = false; }
  }
  setInterval(() => auto(false), 180000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) auto(false); });
  M.backup = { montar, arquivo, restaurarArquivo, aplicar, subir, descer, auto, REPO };
})(window.M);
