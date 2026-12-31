/* SK Mapa — 98-hub.js · recebe o projeto quando está dentro do Caça-Bug (ou de outro app que use __hub/__receber) */
(function (M) {
  'use strict';
  async function abrir(arq) {
    if (!arq) return;
    if (/\.zip$/i.test(arq.name) || /zip/.test(arq.type || '')) { const r = await M.importar.deZip(arq); M.aviso('📦 Projeto recebido: ' + r.n + ' arquivos'); }
    else { const r = await M.importar.dePasta([arq]); M.aviso('📄 Arquivo recebido: ' + arq.name + (r && r.n ? '' : '')); }
    if (M.irPara) M.irPara('mapa');
  }
  window.__hub = { abrir, nome: 'SK Mapa' };
  window.__receber = abrir;
})(window.M);
