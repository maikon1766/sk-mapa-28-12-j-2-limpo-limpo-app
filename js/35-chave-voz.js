/* SK Mapa — 35-chave-voz.js
   🔑 Cole a chave: descobre sozinho de qual IA ela é e busca os modelos que ELA libera (igual ao AI Studio).
   🎤 Falar em vez de digitar (em todo campo) · 🔊 voz natural (Francisco / pt-br-x-pte) lendo as respostas
   🎙 Conversa por voz: você fala, ela responde falando e volta a escutar ("pode parar" encerra). */
(function (M) {
  'use strict';
  // ======================= 🔑 CHAVE =======================
  function detectar(k) {
    k = (k || '').trim();
    if (/^ollama$/i.test(k)) return 'ollama';
    if (/^(AIza|AQ\.)/.test(k)) return 'gemini';
    if (/^gsk_/.test(k)) return 'groq';
    if (/^sk-or-/.test(k)) return 'openrouter';
    if (/^sk-ant-/.test(k)) return 'anthropic';
    if (/^sk-/.test(k)) return 'openai?'; // OpenAI ou DeepSeek: testa as duas
    return '';
  }
  async function listar(prov, k) {
    let r, j;
    if (prov === 'gemini') {
      r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers: { 'x-goog-api-key': k } }); j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error((j.error && j.error.message) || 'erro ' + r.status);
      return (j.models || []).filter((m) => (m.supportedGenerationMethods || []).includes('generateContent')).map((m) => m.name.replace('models/', '')).filter((n) => !/embedding|aqa|imagen|tts|image-generation|veo/i.test(n));
    }
    if (prov === 'anthropic') {
      r = await fetch('https://api.anthropic.com/v1/models?limit=100', { headers: { 'x-api-key': k, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' } }); j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error((j.error && j.error.message) || 'erro ' + r.status);
      return (j.data || []).map((m) => m.id);
    }
    const base = { groq: 'https://api.groq.com/openai/v1', openrouter: 'https://openrouter.ai/api/v1', openai: 'https://api.openai.com/v1', deepseek: 'https://api.deepseek.com', ollama: (M.cfg.ollama || 'http://127.0.0.1:11434').replace(/\/+$/, '') + '/v1' }[prov];
    r = await fetch(base + '/models', { headers: k && prov !== 'ollama' ? { Authorization: 'Bearer ' + k } : {} }); j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error((j.error && (j.error.message || j.error)) || 'erro ' + r.status);
    let l = (j.data || []).map((m) => m.id);
    if (prov === 'groq') l = l.filter((n) => !/whisper|tts|guard|playai/i.test(n));
    if (prov === 'openai') l = l.filter((n) => /^(gpt|o\d|chatgpt)/.test(n) && !/audio|realtime|image|tts|transcribe|search/.test(n));
    return l;
  }
  const PREF = { gemini: ['gemini-2.5-flash', 'gemini-flash-latest', 'gemini-2.0-flash', 'flash'], groq: ['llama-3.3-70b-versatile', 'openai/gpt-oss-120b', '70b', 'llama'], openrouter: [':free', 'auto'], openai: ['gpt-4.1-mini', 'gpt-4o-mini', 'mini'], deepseek: ['deepseek-chat'], anthropic: ['haiku'], ollama: [''] };
  function melhor(prov, l) { for (const p of PREF[prov] || []) { const a = l.find((n) => n === p) || l.find((n) => n.includes(p)); if (a) return a; } return l[0] || ''; }
  // cola a chave → descobre, guarda, busca os modelos, escolhe um bom
  async function usar(k) {
    k = (k || '').trim(); if (!k) throw new Error('Cole a chave primeiro.');
    let prov = detectar(k); let l = null, erro = '';
    const tenta = async (p) => { try { l = await listar(p, k); prov = p; return true; } catch (e) { erro = e.message; return false; } };
    if (prov === 'openai?') { if (!(await tenta('openai'))) await tenta('deepseek'); }
    else if (prov) await tenta(prov);
    else { for (const p of ['gemini', 'groq', 'openrouter', 'openai', 'deepseek', 'anthropic']) if (await tenta(p)) break; }
    if (!l) throw new Error('Não reconheci esta chave' + (erro ? ' (' + erro + ')' : '') + '. Confira se copiou inteira.');
    M.cfg.chaves[prov] = /^ollama$/i.test(k) ? '' : k; M.cfg.prov = prov; M.cfg.modelos = M.cfg.modelos || {}; M.cfg.modelos[prov] = l;
    M.cfg.modelo = melhor(prov, l); M.salvarCfg();
    return { prov, modelos: l, modelo: M.cfg.modelo };
  }
  async function trocarPara(prov) {
    M.cfg.prov = prov; M.cfg.modelos = M.cfg.modelos || {};
    const l = M.cfg.modelos[prov] || (await listar(prov, M.cfg.chaves[prov] || '').catch(() => []));
    M.cfg.modelos[prov] = l; M.cfg.modelo = melhor(prov, l) || (M.PROV[prov] || {}).modelo || ''; M.salvarCfg();
  }
  M.chave = { detectar, listar, usar, trocarPara, melhor, salvas: () => Object.keys(M.PROV).filter((p) => M.cfg.chaves[p] || (p === 'ollama' && M.cfg.prov === 'ollama')) };

  // ======================= 🔊 VOZ =======================
  const ss = window.speechSynthesis; let vozes = [];
  const ANDROID = /Android/i.test(navigator.userAgent);
  const SISTEMA = '__sistema__'; // voz do sistema do Android (a escolhida nas configurações do celular)
  const carregar = () => { try { vozes = (ss && ss.getVoices()) || []; } catch (e) { vozes = []; } return vozes; };
  if (ss) { carregar(); try { ss.onvoiceschanged = () => { carregar(); M.emitir('vozes'); }; } catch (e) {} let n = 0; const iv = setInterval(() => { if (carregar().length || ++n > 20) { clearInterval(iv); M.emitir('vozes'); } }, 300); }
  const pt = () => vozes.filter((v) => /^pt[-_]BR/i.test(v.lang) || /portugu.*bra/i.test(v.name));
  const BOAS = [/Francisco/i, /pt-br-x-pte/i, /Thalita|Antonio|Donato|Fabio|Humberto|Julio|Nicolau|Valerio/i, /Natural|Online|Neural/i, /Google portugu/i];
  // devolve {voz (ou null = voz do sistema), nome}. null = não tem como falar.
  function vozBoa() {
    if (!ss) return null;
    const l = pt();
    if (M.cfg.voz && M.cfg.voz !== SISTEMA) { const v = vozes.find((x) => x.name === M.cfg.voz || x.voiceURI === M.cfg.voz); if (v) return { voz: v, name: v.name }; }
    if (M.cfg.voz === SISTEMA) return { voz: null, name: 'voz do sistema do Android' };
    for (const re of BOAS) { const v = l.find((x) => re.test(x.name) || re.test(x.voiceURI)); if (v) return { voz: v, name: v.name }; }
    // Android: o Chrome mostra só "português (Brasil)" — é a voz que você escolheu no celular (ex.: pt-br-x-pte)
    if (ANDROID) { const v = l.find((x) => x.localService) || l[0]; return v ? { voz: v, name: v.name + ' (a do sistema)' } : { voz: null, name: 'voz do sistema do Android' }; }
    return null; // PC sem Francisco/voz natural → não lê com voz robótica
  }
  function limparFala(t) {
    return String(t || '').replace(/```[\s\S]*?```/g, ' (aqui tem um código, veja na tela) ').replace(/`([^`]+)`/g, '$1').replace(/\*\*|__|^#+\s*|^\s*[-*]\s+/gm, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/https?:\/\/\S+/g, 'um link').replace(/[│├└─•✅❌⚠️🗺📝💡🛠🔍📒]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  let falando = false, tok = 0, audio = null, avisouFr = false, frDesligadoAte = 0;
  // 🗣 FRANCISCO de verdade: o voz-francisco.py (edge-tts) ligado no Termux ou no PC, porta 7790 — igual aos outros apps
  const FR = 'http://127.0.0.1:7790';
  async function audioFr(t) {
    const off = () => { const x = new Error('desligado'); x.desligado = true; return x; };
    if (Date.now() < frDesligadoAte) throw off();
    let r; try { r = await fetch(FR + '/falar', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ texto: t, voz: M.cfg.vozFr || 'pt-BR-FranciscoNeural' }) }); }
    catch (e) { frDesligadoAte = Date.now() + 20000; throw off(); }
    if (!r.ok) { let m = ''; try { m = (await r.json()).erro; } catch (e) {} throw new Error('a voz Francisco falhou' + (m ? ': ' + m : '')); }
    return r.blob();
  }
  const tocar = (blob, meu) => new Promise((ok) => { if (meu !== tok) return ok(); audio = new Audio(URL.createObjectURL(blob)); audio.playbackRate = M.cfg.vozVel || 1; audio.onended = audio.onerror = () => ok(); audio.play().catch(() => ok()); });
  function pedacos(t, n) { return (t.match(/[^.!?;:]+[.!?;:]*\s*/g) || []).reduce((a, s) => { if (a.length && (a[a.length - 1] + s).length < n) a[a.length - 1] += s; else a.push(s); return a; }, []); }
  function falarAparelho(t, aoAcabar, meu) {
    const vb = vozBoa(); const v = vb && vb.voz;
    if (!ss) { M.aviso('🔊 Este navegador não tem voz. Ligue a 🗣 Francisco (⚙️) ou abra no Chrome.', '', 6000); return fimFala(aoAcabar, meu); }
    if (!vb) { M.aviso('🔊 Ligue a 🗣 Francisco (⚙️ → Voz) — neste computador só tem voz robótica.', '', 6000); return fimFala(aoAcabar, meu); }
    const partes = pedacos(t, 220); let i = 0;
    const prox = () => {
      if (meu !== tok || i >= partes.length) return fimFala(aoAcabar, meu);
      const u = new SpeechSynthesisUtterance(partes[i++]); if (v) u.voice = v; u.lang = (v && v.lang) || 'pt-BR'; u.rate = M.cfg.vozVel || 1;
      u.onend = prox; u.onerror = () => fimFala(aoAcabar, meu); ss.speak(u);
    };
    prox();
  }
  function fimFala(aoAcabar, meu) { if (meu !== tok) return; falando = false; M.emitir('voz', false); aoAcabar && aoAcabar(); }
  // falar: 1º a Francisco (se o voz-francisco.py estiver ligado); se não, a voz do aparelho
  function falar(texto, aoAcabar) {
    parar(); const meu = ++tok; const t = limparFala(texto);
    if (!t) { aoAcabar && aoAcabar(); return false; }
    falando = true; M.emitir('voz', true);
    if (M.cfg.motorVoz === 'aparelho') { falarAparelho(t, aoAcabar, meu); return true; }
    (async () => {
      const partes = pedacos(t, 700); let prox = null;
      try {
        for (let i = 0; i < partes.length && meu === tok; i++) {
          const atual = prox ? await prox : await audioFr(partes[i]);
          prox = i + 1 < partes.length ? audioFr(partes[i + 1]) : null; if (prox) prox.catch(() => {});
          await tocar(atual, meu);
        }
        fimFala(aoAcabar, meu);
      } catch (e) {
        if (meu !== tok) return;
        if (e.desligado) {
          if (!avisouFr) { avisouFr = true; M.aviso('🗣 A Francisco não está ligada (Termux: python voz-francisco.py — veja ⚙️). Li com a voz do aparelho.', '', 7000); }
          falarAparelho(t, aoAcabar, meu);
        } else { M.aviso('🔊 ' + e.message, 'ruim', 6000); falarAparelho(t, aoAcabar, meu); }
      }
    })();
    return true;
  }
  function parar() { tok++; falando = false; try { ss && ss.cancel(); } catch (e) {} try { audio && audio.pause(); } catch (e) {} }
  async function testarFr() { frDesligadoAte = 0; try { await audioFr('ok'); return true; } catch (e) { return false; } }

  // ======================= 🎤 OUVIR =======================
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null, gravando = null;
  async function transcrever(blob) {
    const g = M.cfg.chaves.groq, ge = M.cfg.chaves.gemini;
    if (g) { const fd = new FormData(); fd.append('file', blob, 'fala.webm'); fd.append('model', 'whisper-large-v3-turbo'); fd.append('language', 'pt'); const r = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: 'Bearer ' + g }, body: fd }); if (r.ok) return ((await r.json()).text || '').trim(); }
    if (ge) { const b64 = await new Promise((ok) => { const fr = new FileReader(); fr.onload = () => ok(String(fr.result).split(',')[1]); fr.readAsDataURL(blob); }); const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': ge }, body: JSON.stringify({ contents: [{ parts: [{ text: 'Transcreva exatamente, em português do Brasil, só o que foi falado.' }, { inline_data: { mime_type: (blob.type || 'audio/webm').split(';')[0], data: b64 } }] }] }) }); if (r.ok) { const d = await r.json(); return (((d.candidates || [])[0] || {}).content?.parts || []).map((p) => p.text || '').join('').trim(); } }
    throw new Error('Este navegador não tem ditado. Ponha a chave do Groq ou do Gemini que eu transformo a fala em texto.');
  }
  // ouvir uma frase → aoTexto(texto). Devolve false se não deu para ouvir.
  function ouvir(aoTexto, aoEstado) {
    pararOuvir(); parar();
    if (SR) {
      rec = new SR(); rec.lang = 'pt-BR'; rec.interimResults = true; rec.continuous = false; let fim = '';
      rec.onresult = (e) => { let t = ''; for (const r of e.results) t += r[0].transcript; fim = t; aoEstado && aoEstado('🎤 ' + t); };
      rec.onerror = (e) => { aoEstado && aoEstado(e.error === 'not-allowed' ? '❌ O microfone foi negado: libere nas permissões do navegador.' : e.error === 'no-speech' ? '' : '❌ ' + e.error); };
      rec.onend = () => { rec = null; aoEstado && aoEstado(''); if (fim.trim()) aoTexto(fim.trim()); else aoTexto(''); };
      try { rec.start(); aoEstado && aoEstado('🎤 Pode falar…'); return true; } catch (e) { aoEstado && aoEstado('❌ ' + e.message); return false; }
    }
    if (!navigator.mediaDevices || !window.MediaRecorder) { aoEstado && aoEstado('❌ Este navegador não deixa usar o microfone.'); return false; }
    (async () => {
      try {
        const st = await navigator.mediaDevices.getUserMedia({ audio: true }); const gr = new MediaRecorder(st), p = [];
        gravando = { gr, st }; gr.ondataavailable = (e) => e.data.size && p.push(e.data);
        gr.onstop = async () => { st.getTracks().forEach((t) => t.stop()); gravando = null; aoEstado && aoEstado('⏳ transformando a fala em texto…'); try { aoTexto(await transcrever(new Blob(p, { type: gr.mimeType }))); aoEstado && aoEstado(''); } catch (e) { aoEstado && aoEstado('❌ ' + e.message); aoTexto(''); } };
        gr.start(); aoEstado && aoEstado('🎤 Gravando… toque 🎤 de novo quando terminar.');
      } catch (e) { aoEstado && aoEstado('❌ Microfone: ' + e.message); }
    })();
    return true;
  }
  function pararOuvir() { try { rec && rec.stop(); } catch (e) {} if (gravando) try { gravando.gr.stop(); } catch (e) {} }
  const ouvindo = () => !!(rec || gravando);

  // 🎤 ao lado de todo campo de texto
  function enfeitar(raiz) {
    (raiz || document).querySelectorAll('textarea, input[type=text]').forEach((c) => {
      if (c.dataset.mic || c.closest('#modal')) return; c.dataset.mic = '1';
      const b = document.createElement('button'); b.type = 'button'; b.className = 'bt p mic'; b.textContent = '🎤'; b.title = 'Falar em vez de digitar';
      b.onclick = () => {
        if (ouvindo()) return pararOuvir();
        b.classList.add('on');
        ouvir((t) => { b.classList.remove('on'); if (!t) return; c.value = (c.value ? c.value.replace(/\s*$/, ' ') : '') + t; c.dispatchEvent(new Event('input', { bubbles: true })); }, (s) => { if (s) M.aviso(s, '', 8000); else b.classList.remove('on'); });
      };
      c.insertAdjacentElement('afterend', b);
    });
  }

  // 🎙 conversa por voz (no chat livre)
  let conversa = false;
  const PARAR = /\b(pode parar|para de falar|chega|encerrar|encerra|tchau|desliga|acabou)\b/i;
  function conversar(aoMudar) {
    if (conversa) { conversa = false; pararOuvir(); parar(); aoMudar && aoMudar(); return; }
    conversa = true; aoMudar && aoMudar();
    const volta = () => {
      if (!conversa) return;
      ouvir(async (t) => {
        if (!conversa) return;
        if (!t) return setTimeout(volta, 300);
        if (PARAR.test(t)) { conversa = false; aoMudar && aoMudar(); falar('Tá bom, parei.'); return; }
        try { M.aviso('⏳ pensando…', '', 60000); const r = await M.ia.chat(t, ''); M.aviso('🔊', '', 800); aoMudar && aoMudar(); if (!falar(r, volta)) volta(); }
        catch (e) { M.aviso('❌ ' + e.message, 'ruim', 7000); conversa = false; aoMudar && aoMudar(); }
      }, (s) => { if (s) M.aviso(s, '', 60000); });
    };
    volta();
  }
  M.voz = { falar, parar, falando: () => falando, vozBoa, vozesPt: () => (carregar(), pt()), testarFr, todas: () => carregar(), SISTEMA, ANDROID, temVoz: !!ss, ouvir, pararOuvir, enfeitar, conversar, emConversa: () => conversa, temDitado: !!SR };
})(window.M);
