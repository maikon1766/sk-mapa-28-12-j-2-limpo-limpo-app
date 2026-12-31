/* SK Mapa — 66-pacotes.js · ⚡ os "pacotes" do Um por Um no terminal de verdade
   📱 Termux: comandos prontos (jurídico no celular, limpar a Download…) — aperta e roda.
   💻 PC: 🧰 Verificar e instalar (Python, PyInstaller, Node, Git, Ollama) com o winget.
   + 📤 Levar o projeto ao terminal · 🤖 Mostrar à IA · 👁 Ver o que o terminal ligou. */
(function (M) {
  'use strict';
const DL='/sdcard/Download';
const ZIP='Z=$(ls -t '+DL+'/SK-Juridico-*.zip 2>/dev/null | head -1)';
const P=[
 {g:'⚖️ Jurídico no celular (igual ao do computador)'},
 {n:'1️⃣ Dar acesso à pasta Download (só a 1ª vez)',d:'O Termux pede licença: toque PERMITIR.',c:'termux-setup-storage'},
 {n:'2️⃣ Instalar o jurídico (1ª vez — demora 10 a 20 min)',d:'Pega sozinho o SK-Juridico-*.zip mais novo da Download, instala e monta.',c:ZIP+'; if [ -z "$Z" ]; then echo "❌ Não achei SK-Juridico-*.zip na pasta Download. Abra o instalador do jurídico e baixe o .zip primeiro."; else echo "📦 Usando: $Z"; pkg install -y nodejs unzip && rm -rf ~/juridico && mkdir -p ~/juridico && unzip -q "$Z" -d ~/juridico && cd ~/juridico/*/ && ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm install && npm run build && echo "✅ Jurídico instalado. Agora toque 3️⃣ Ligar o jurídico."; fi'},
 {n:'3️⃣ Ligar o jurídico',d:'Liga o motor. Quando aparecer que ligou, toque 👁 8080 lá em cima (ou abra localhost:8080 no Chrome e ⋮ → Instalar app).',c:'cd ~/juridico/*/ 2>/dev/null || { echo "❌ Ainda não instalado: toque 2️⃣ primeiro."; false; } && mkdir -p ~/juridico-dados && { [ -f sk-juridico-local-data.json ] && [ ! -f ~/juridico-dados/sk-juridico-local-data.json ] && cp sk-juridico-local-data.json ~/juridico-dados/; true; } && termux-wake-lock; echo "⚖️ Ligando… depois abra http://localhost:8080"; LOCAL_DATA_FILE=$HOME/juridico-dados/sk-juridico-local-data.json PORT=8080 LOCAL_MODE=1 npm start'},
 {n:'⏹ Parar o que está rodando (Ctrl+C)',d:'Desliga o jurídico (ou qualquer coisa ligada).',bruto:'\x03'},
 {n:'🔄 Atualizar o jurídico (quando baixar um .zip novo)',d:'Troca pelo .zip mais novo da Download. O que o jurídico guardou fica em ~/juridico-dados e NÃO é apagado.',c:ZIP+'; if [ -z "$Z" ]; then echo "❌ Não achei SK-Juridico-*.zip na Download."; else echo "📦 Usando: $Z"; mkdir -p ~/juridico-dados; for d in ~/juridico/*/; do [ -f "$d/sk-juridico-local-data.json" ] && [ ! -f ~/juridico-dados/sk-juridico-local-data.json ] && cp "$d/sk-juridico-local-data.json" ~/juridico-dados/; done; rm -rf ~/juridico && mkdir -p ~/juridico && unzip -q "$Z" -d ~/juridico && cd ~/juridico/*/ && ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm install && npm run build && echo "✅ Atualizado. Toque 3️⃣ Ligar o jurídico."; fi'},
 {g:'🧹 Limpar a pasta Download (nunca apaga sem perguntar)'},
 {n:'🧹 Mover as cópias repetidas — "(1)", "(2)"…',d:'Só MOVE para Download/_PARA_APAGAR. Nada é apagado.',c:'mkdir -p '+DL+'/_PARA_APAGAR; n=0; for f in '+DL+'/*\\ \\([0-9]*\\).*; do [ -e "$f" ] || continue; mv -n "$f" '+DL+'/_PARA_APAGAR/ && n=$((n+1)); done; echo "✅ $n cópia(s) repetida(s) movida(s) para Download/_PARA_APAGAR (nada foi apagado)."'},
 {n:'🔎 Rodar o comando que o Comparador copiou',d:'No Comparador de Versões toque "📋 Copiar o comando do Termux" e depois aperte aqui: eu mostro o comando e rodo.',cola:true},
 {n:'📂 Ver o que está em _PARA_APAGAR',c:'ls -la '+DL+'/_PARA_APAGAR 2>/dev/null | head -80; du -sh '+DL+'/_PARA_APAGAR 2>/dev/null || echo "(a pasta _PARA_APAGAR está vazia ou não existe)"'},
 {n:'↩ Devolver tudo de _PARA_APAGAR para a Download',c:'mv -n '+DL+'/_PARA_APAGAR/* '+DL+'/ 2>/dev/null; echo "✅ Devolvido para a Download."'},
 {n:'🗑 Apagar DE VEZ a pasta _PARA_APAGAR',d:'Pergunta antes. Depois de apagar não tem volta.',perigo:'Apagar DE VEZ tudo o que está em Download/_PARA_APAGAR? Não tem volta.',c:'du -sh '+DL+'/_PARA_APAGAR 2>/dev/null; rm -rf '+DL+'/_PARA_APAGAR && echo "✅ Apagado. Espaço liberado."'},
 {n:'💾 Ver o espaço livre do celular',c:'df -h /sdcard | tail -1 | awk \'{print "💾 Livre: "$4" de "$2" (usado "$5")"}\''}
];

  // 🔎 a linha "cola": pega o comando copiado (do Comparador) e roda depois de confirmar
  const PC_PRONTOS = [
    { g: '💻 Projeto no computador' },
    { n: '📂 Ver a pasta (dir)', c: 'dir /o:gn' },
    { n: '📦 Instalar o que o projeto precisa (npm install)', c: 'npm install' },
    { n: '▶ Ligar o projeto (npm run dev)', d: 'Quando aparecer o endereço, toque 👁 nele aqui embaixo.', c: 'npm run dev' },
    { n: '🏗 Montar (npm run build)', c: 'npm run build' },
    { n: '⏹ Parar o que está rodando (Ctrl+C)', bruto: '\x03' },
    { n: '🐍 Rodar um montar.py da pasta', d: 'Se o projeto tiver o montar.py (receita), ele monta.', c: 'python montar.py || py montar.py' },
    { n: '💾 Espaço livre do disco C:', c: 'wmic logicaldisk where "DeviceID=\'C:\'" get FreeSpace,Size' },
  ];
  const INSTALAR = { 'Python': 'winget install -e --id Python.Python.3.12 --accept-source-agreements --accept-package-agreements', 'PyInstaller': 'set "SKPY=python" & (where py >nul 2>nul && set "SKPY=py") & call %SKPY% -m pip install --user pyinstaller', 'Node.js': 'winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements', 'Git': 'winget install -e --id Git.Git --accept-source-agreements --accept-package-agreements', 'Ollama': 'winget install -e --id Ollama.Ollama --accept-source-agreements --accept-package-agreements' };
  const VERIFICAR_PC = 'echo === INSTALADO === & (python --version || echo Python: NAO) & (node --version || echo Node: NAO) & (git --version || echo Git: NAO) & (ollama --version || echo Ollama: NAO)';
  const VERIFICAR_TERMUX = 'echo === INSTALADO ===; for p in node python git unzip ttyd; do printf "%s: " $p; command -v $p >/dev/null && echo ✅ || echo ❌ NAO; done';
  async function levarProjeto() {
    if (!M.S.nome) throw new Error('Abra um projeto primeiro (📁 Projeto).');
    const nome = M.S.nome.replace(/[^\w.-]+/g, '_'); M.baixar(nome + '.zip', await M.notas.zipProjeto());
    return M.terminal.win() || M.terminal.pc
      ? 'cd /d "%USERPROFILE%\\Downloads" && mkdir "%USERPROFILE%\\sk-projetos\\' + nome + '" 2>nul & tar -xf "' + nome + '.zip" -C "%USERPROFILE%\\sk-projetos\\' + nome + '" && cd /d "%USERPROFILE%\\sk-projetos\\' + nome + '" && dir'
      : 'mkdir -p ~/sk-projetos/' + nome + ' && cd ~/sk-projetos/' + nome + ' && unzip -o ~/storage/downloads/' + nome + '.zip && ls';
  }
  M.pacotes = { TERMUX: P, PC: PC_PRONTOS, INSTALAR, VERIFICAR_PC, VERIFICAR_TERMUX, levarProjeto };
})(window.M);
