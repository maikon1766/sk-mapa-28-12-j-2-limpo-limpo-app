/* SK Mapa — 60-terminal.js · ⌨ terminal de verdade (o mesmo jeito do Um por Um)
   • 💻 Dentro do Caça-Bug PC / Mini SK PC: liga SOZINHO no terminal do computador (miniskPC).
   • 📱 No celular: ttyd do Termux  →  pkg install ttyd  →  ttyd -W -i 127.0.0.1 -p 7681 bash
   Se o terminal pedir o CÓDIGO (janela preta do PC), ele aparece para você colar. */
(function (M) {
  'use strict';
  let ws = null, ehWin = false;
  const ANSI = /\x1b\[[0-9;?]*[ -/]*[@-~]|\x1b\][^\x07]*\x07|\x1b[()][A-Z0-9]|\r/g;
  const PC = (() => { try { return window.miniskPC || (window.parent !== window && window.parent.miniskPC) || (window.opener && window.opener.miniskPC) || null; } catch (e) { return null; } })();
  if (PC && PC.so) ehWin = /win/i.test(PC.so);
  const url = () => (PC && PC.portas && PC.portas.terminal ? 'ws://127.0.0.1:' + PC.portas.terminal + '/ws' : M.cfg.termUrl || 'ws://127.0.0.1:7681/ws');
  const tok = () => { try { return localStorage.getItem('sk_term_token') || ''; } catch (e) { return ''; } };
  function ligar(aoTexto, aoEstado) {
    desligar();
    try { ws = new WebSocket(url(), ['tty']); } catch (e) { aoEstado('❌ ' + e.message); return; }
    ws.binaryType = 'arraybuffer';
    ws.onopen = () => { ws.send(JSON.stringify({ AuthToken: tok(), columns: 110, rows: 30 })); aoEstado(PC ? '🟢 ligado no PC' : '🟢 ligado'); };
    ws.onmessage = (e) => {
      const u8 = new Uint8Array(e.data instanceof ArrayBuffer ? e.data : new TextEncoder().encode(e.data)); if (u8[0] !== 48) return;
      let t = new TextDecoder('utf-8', { fatal: false }).decode(u8.subarray(1));
      if (t.includes('SK-TOKEN-ERRADO')) { aoEstado('🔑 o terminal pediu o CÓDIGO'); M.emitir('termCodigo'); return; }
      if (t.includes('SK-PC-TERMINAL')) { ehWin = /os=win32/.test(t); aoEstado('🟢 ligado no PC'); t = t.replace(/ ?SK-PC-TERMINAL os=\w+/, ''); }
      t = t.replace(ANSI, ''); let s = ''; for (const ch of t) { if (ch === '\b') s = s.slice(0, -1); else s += ch; }
      portas(s); aoTexto(s);
    };
    ws.onclose = () => { aoEstado('⚪ desligado'); ws = null; };
    ws.onerror = () => aoEstado(PC ? '❌ o terminal do PC não respondeu' : '❌ não conectou — o ttyd está ligado no Termux?');
  }
  function mandar(cmd) { if (!ligado()) return false; ws.send('0' + String(cmd).replace(/\r?\n/g, '\r') + '\r'); return true; }
  function bruto(t) { if (!ligado()) return false; ws.send('0' + t); return true; }
  function desligar() { try { if (ws) ws.close(); } catch (e) {} ws = null; }
  const ligado = () => !!(ws && ws.readyState === 1);
  // 👁 endereços que o terminal mostrou (Local: http://localhost:5173 …)
  const vistas = new Set();
  function portas(t) { const re = /https?:\/\/(?:localhost|127\.0\.0\.1|0\.0\.0\.0|\[::\]):(\d{2,5})/g; let m, novo = false; while ((m = re.exec(t))) if (!vistas.has(m[1])) { vistas.add(m[1]); novo = true; } if (novo) M.emitir('termPorta', [...vistas].pop()); }
  function guardarCodigo(c) { try { localStorage.setItem('sk_term_token', String(c).trim().toUpperCase()); } catch (e) {} }
  M.terminal = { ligar, mandar, bruto, desligar, ligado, pc: PC, win: () => ehWin, vistas, guardarCodigo };
})(window.M);
