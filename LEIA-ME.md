# 🗺 SK Mapa (28/12-J)

Projeto + mapa + IA econômica, num app só (modular, do jeito do Caça-Bug: não estica, não trava).

- **💾 Backup completo** (⚙️): conversas, notas, criações, projetos, receitas e ajustes (com as chaves, se marcar) → ⬇ ou 📤; ♻️ Restaurar junta com o que tem. **☁️ Automático no seu GitHub** (repositório privado, sem chaves e sem senhas de dentro dos arquivos).
- **🧭 Guia do SK Mapa** (liga/desliga): a IA recebe um resumo curtinho do app para te ensinar a usar. ❓ Me ensina a usar.
- **🗺 Mapa em lista (cabe no celular):** pasta → arquivos, cada um com o que faz; toque e aparece ➡ o que usa, ⬅ quem usa ele, as funções e 👁 Abrir / 💡 Explicar / 💬 Levar ao chat. O 🖼 desenho com setas fica em cima, aberto: 📱 caber na tela ou 🔍 tamanho real; tocar numa caixa abre o arquivo na lista.
- **♻️ Restaurar abre a conversa** que voltou do backup (antes ela ficava escondida na lista).
- **📖 Explicar o ambiente** (🗺 Mapa): resumo curto do projeto — o que é, como abrir, telas e botões, o que cada módulo diz que faz e o que está escondido nos arquivos grandes. É o que se leva para outra IA. Também é o que vai no "Perguntar sobre o projeto" (📖 Explicação curta).
- **💾 Salvar os códigos do chat**: cada código que a IA escreve tem 💾 Salvar (vai para o projeto aberto, ou para o projeto "meus-codigos"), ▶ rodar (HTML/JS/CSS), ✨ levar ao Criar e ⬇.
- **💻/📱 Terminal de verdade:** dentro do Caça-Bug PC liga SOZINHO no terminal do computador; no celular, no Termux (ttyd). Com os pacotes do Um por Um: ⚡ comandos prontos, 🧰 verificar e instalar (Python, Node, Git, Ollama), 📤 levar o projeto, 🤖 mostrar à IA, 👁 ver o que o terminal ligou.
- **⌨ Terminal SK** (sem Termux): ajuda, ls, tree, cat, grep, find, wc, funcs, quem, plano, novo, mv, cp, rm, trocar, md, previa, zip, backup, receitas.
- **📄 Página** de um .md ou de uma resposta da IA (cada código com 📋 ⬇ ▶ Rodar).
- **🖼 Mapa em PNG** (⬇ baixar ou 📤 compartilhar).
- **✨ Criar do zero:** 📄 um HTML só ou 🌳 vários arquivos em qualquer formato (árvore, 🔁 mudar só um arquivo); diga o que quer → a IA faz que já aparece funcionando; 🔁 peça mudanças, ↩ volte versão, 🛠 conserte os erros, ⬇ baixe ou 📁 vire projeto.
- **💬 Conversa:** salva sozinha a cada mensagem, sem depender de projeto. ➕ Nova, lista, 📌 notas gerais. **🧵 Fio da meada** (liga/desliga): resumo curtinho para a IA não perder o fio.
- **📁 Projeto:** importe .zip, pasta ou 🐙 repositório do GitHub (token uma vez, lista dos seus repositórios). Árvore, ver o código com número de linha, ✏️ editar. **Salva sozinho** no aparelho.
- **🗺 Mapa:** desenho automático (quem usa quem) e o **plano de funções** (cada arquivo, as funções com a linha e o que fazem: 🌐 rede, 💾 salva, 👆 botões, 🖥 tela, 🗄 banco, 🤖 IA). Procurar por "salvar", "login", "fetch"…
- **🤖 IA econômica, qualquer modelo** (Groq, Gemini, OpenRouter, DeepSeek, OpenAI, Claude, Ollama). Vai **só o seu prompt + o que o botão manda** (👁 mostra o tamanho):
  - 🗺 **Perguntar com o plano** — a IA diz ONDE ir (sem ler o código todo);
  - 📝 **Resumo curtinho de cada arquivo** (uma vez; só refaz o que mudou);
  - por arquivo: 🔍 Analisar · 📝 Resumir · 💡 Explicar · 🛠 Refatorar;
  - 💬 chat livre (só as últimas mensagens; 📎 leva um arquivo junto quando você quiser).
- **📒 Notas:** cada resposta fica guardada. O 🛠 Refatorar vira **rascunho**: 👁 diferença → ✅ aplicar (guarda o original) → ↩ desfazer. **⬇ Versão funcional (.zip)**.
- **👁 Prévia** com 🐞 erros (e "mandar os erros para o chat").
- **⌨ Terminal** (ttyd do Termux/PC), com ⚡ prontos e 📒 minhas receitas.

Abra o **index.html** (ou publique a pasta). Chaves e token ficam só no aparelho e nunca vão no zip.

# 📚 Inventário dos códigos
Gerado em 31/12/2026, 19:12:00 pelo Mini SK — 21 código(s), 21 grupo(s).

## Quem faz o quê
- **💾 Salva no aparelho**: hub.html, index.html, js/00-base.js, js/20-mapa.js, js/36-conversas.js, js/37-criar.js, js/38-backup.js, js/60-terminal.js, js/99-app.js
- **📲 Instalável (PWA)**: hub.html, index.html, js/99-app.js, service-worker.js, sw.js
- **🗜 ZIP**: index.html, js/10-importar.js, js/38-backup.js, js/40-notas.js, js/65-term-sk.js, js/66-pacotes.js, js/99-app.js, lib/jszip.min.js, service-worker.js, sw.js
- **🐙 GitHub**: js/10-importar.js, js/38-backup.js
- **☁️ Banco online**: js/20-mapa.js, js/38-backup.js
- **🤖 IA**: js/30-ia.js, js/35-chave-voz.js
- **🔊 Fala (TTS)**: js/35-chave-voz.js, js/99-app.js
- **🎤 Ditado**: js/35-chave-voz.js
- **📂 Abre arquivos**: js/35-chave-voz.js, js/99-app.js, lib/jszip.min.js
- **📷 Câmera**: js/35-chave-voz.js

## Cada código

### e titulo

**js/39-guia.js** — 6.5 KB, 46 linhas, 8 funções
- O que faz: "' + E(titulo) + '"
- Algumas funções: E, inline, mdHtml, pagina, t, cp, bx, rd

### jszip min

**lib/jszip.min.js** — 95.3 KB, 13 linhas, 96 funções
- O que faz: (sem títulos nem botões: provavelmente é só lógica, um módulo .js)
- Usa: 🗜 ZIP, 📂 Abre arquivos
- Bibliotecas: JSZip
- Fala com: stuartk.com, raw.github.com, github.com, stuk.github.io
- Algumas funções: s, u, o, h, A, n, s, n, f, s, n, s, h, i, i

### service worker js gerado pelo mini sk em

**service-worker.js** — 2.4 KB, 77 linhas, 0 funções
- O que faz: "service-worker.js — gerado pelo Mini SK em 31/12/2026, 19:11:08"
- Usa: 🗜 ZIP, 📲 Instalável (PWA)
- Bibliotecas: JSZip
- 🔑 Tem chave ou senha ESCRITA no código — troque a chave e tire do arquivo antes de publicar.
- 🚨 Tem marca da Replit (pode parar fora de lá).

### sk mapa

**index.html** — 12.5 KB, 142 linhas, 13 funções
- O que faz: "🗺 SK Mapa" — botões: Guardar · Fechar · 📁 Projeto · ✨ Criar · 🗺 Mapa · 🤖 IA · 📒 Notas · 👁 Prévia · ⌨ Terminal · ⚙️
- Usa: 🗜 ZIP, 💾 Salva no aparelho, 📲 Instalável (PWA)
- Bibliotecas: JSZip
- Algumas funções: cfg, gravar, encurtar, sistema, textoDe, velhaOpenAI, isolar, pintar, kb, esc, painel, desligar, rol
- 📎 Depende de arquivos .js separados (precisa deles junto).

### sk mapa app js as abas e os botões

**js/99-app.js** — 77.2 KB, 433 linhas, 47 funções
- O que faz: "SK Mapa — 99-app.js · as abas e os botões */"
- Usa: 🔊 Fala (TTS), 🗜 ZIP, 💾 Salva no aparelho, 📂 Abre arquivos, 📲 Instalável (PWA)
- Bibliotecas: JSZip
- Algumas funções: md, infoBloco, paginaDe, modal, trabalho, irPara, cabecalho, pintarProj, arvore, botoesIA, verArq, pintarGh, pinta, pintarCriar, errosUI

### sk mapa backup js backup completo e restaurar

**js/38-backup.js** — 9.4 KB, 102 linhas, 16 funções
- O que faz: "SK Mapa — 38-backup.js · 💾 BACKUP COMPLETO e RESTAURAR"
- Usa: 🗜 ZIP, 🐙 GitHub, ☁️ Banco online, 💾 Salva no aparelho
- Bibliotecas: JSZip
- Fala com: api.github.com
- Algumas funções: limpa, ehSecreto, limparTudo, montar, arquivo, contar, aplicar, restaurarArquivo, gh, garantirRepo, b64, deB64, subir, descer, marca

### sk mapa base js estado salvar sozinho indexeddb avisos baixar compar

**js/00-base.js** — 5.8 KB, 53 linhas, 5 funções
- O que faz: "SK Mapa — 00-base.js · estado, salvar sozinho (IndexedDB), avisos, baixar/compar"
- Usa: 💾 Salva no aparelho
- Algumas funções: abrirDB, put, get, keys, del
- 🚨 Tem marca da Replit (pode parar fora de lá).

### sk mapa chave voz js

**js/35-chave-voz.js** — 15.4 KB, 203 linhas, 27 funções
- O que faz: "SK Mapa — 35-chave-voz.js"
- Usa: 🤖 IA, 🔊 Fala (TTS), 🎤 Ditado, 📂 Abre arquivos, 📷 Câmera
- Fala com: generativelanguage.googleapis.com, api.anthropic.com, api.groq.com, openrouter.ai, api.openai.com, api.deepseek.com
- Algumas funções: detectar, listar, melhor, usar, tenta, trocarPara, carregar, pt, vozBoa, limparFala, audioFr, off, tocar, pedacos, falarAparelho

### sk mapa conversas js

**js/36-conversas.js** — 3.4 KB, 45 linhas, 11 funções
- O que faz: "SK Mapa — 36-conversas.js"
- Usa: 💾 Salva no aparelho
- Algumas funções: nova0, salvarJa, atual, nova, abrir, apagar, guardarNota, apagarNota, texto, trazerDosProjetos, carregar

### sk mapa criar js criar do zero

**js/37-criar.js** — 8.0 KB, 74 linhas, 18 funções
- O que faz: "SK Mapa — 37-criar.js · ✨ CRIAR DO ZERO"
- Usa: 💾 Salva no aparelho
- Algumas funções: extrairVarios, arquivos, pedirVarios, planoDe, entrada, editarArq, salvar, carregar, html, extrair, pedir, voltar, avancar, comecarDeNovo, usarArquivo

### sk mapa hub js recebe o projeto quando está dentro do caça bug ou de out

**js/98-hub.js** — 614 B, 13 linhas, 1 funções
- O que faz: "SK Mapa — 98-hub.js · recebe o projeto quando está dentro do Caça-Bug (ou de out"
- Algumas funções: abrir

### sk mapa ia js ia econômica qualquer modelo

**js/30-ia.js** — 10.3 KB, 112 linhas, 10 funções
- O que faz: "SK Mapa — 30-ia.js · IA econômica, qualquer modelo."
- Usa: 🤖 IA
- Fala com: api.groq.com, openrouter.ai, api.deepseek.com, api.openai.com, generativelanguage.googleapis.com, api.anthropic.com
- Algumas funções: chamar, nota, corta, lang, resumirTodos, perguntarPlano, acaoArquivo, atualizarFio, chat, fioAgora

### sk mapa importar js zip pasta repositório do github token f

**js/10-importar.js** — 2.9 KB, 35 linhas, 6 funções
- O que faz: "SK Mapa — 10-importar.js · 📦 zip · 📁 pasta · 🐙 repositório do GitHub (token f"
- Usa: 🗜 ZIP, 🐙 GitHub
- Bibliotecas: JSZip
- Fala com: api.github.com
- Algumas funções: deZip, dePasta, gh, repos, b64, deRepo

### sk mapa j limpo limpo

**hub.html** — 6.2 KB, 81 linhas, 4 funções
- O que faz: "SK-Mapa-28-12-J (2)-limpo-limpo" — telas/seções: SK-Mapa-28-12-J (2)-limpo-limpo — botões: 📥 Instalar app
- Usa: 💾 Salva no aparelho, 📲 Instalável (PWA)
- Algumas funções: rec, esc, card, show

### sk mapa mapa js lê o projeto funções com a linha quem importa quem r

**js/20-mapa.js** — 15.1 KB, 142 linhas, 13 funções
- O que faz: "SK Mapa — 20-mapa.js · lê o projeto: funções (com a linha), quem importa quem, r"
- Usa: ☁️ Banco online, 💾 Salva no aparelho
- Bibliotecas: Tailwind
- Algumas funções: tipoDe, funcoesJS, funcoesPy, normal, resolver, analisar, desenho, dirDe, pasta, planoTexto, descricaoDe, explicar, limpa

### sk mapa notas js notas cada resposta da ia fica guardada e rascun

**js/40-notas.js** — 2.5 KB, 30 linhas, 6 funções
- O que faz: "SK Mapa — 40-notas.js · 📒 notas (cada resposta da IA fica guardada) e ✏️ rascun"
- Usa: 🗜 ZIP
- Bibliotecas: JSZip
- Algumas funções: diff, aplicar, desfazer, jogarFora, notasMD, zipProjeto

### sk mapa pacotes js os pacotes do um por um no terminal de verdade

**js/66-pacotes.js** — 6.3 KB, 48 linhas, 1 funções
- O que faz: "SK Mapa — 66-pacotes.js · ⚡ os "pacotes" do Um por Um no terminal de verdade"
- Usa: 🗜 ZIP
- Algumas funções: levarProjeto

### sk mapa previa js prévia que roda a página com o css e o js do projeto

**js/50-previa.js** — 2.4 KB, 22 linhas, 4 funções
- O que faz: "SK Mapa — 50-previa.js · 👁 prévia que roda a página com o CSS e o JS do projeto"
- Algumas funções: normal, externo, m, montar

### sk mapa term sk js terminal sk aqui dentro sem termux sem gastar ia

**js/65-term-sk.js** — 8.9 KB, 56 linhas, 7 funções
- O que faz: "SK Mapa — 65-term-sk.js · ⌨ TERMINAL SK (aqui dentro, sem Termux, sem gastar IA)"
- Usa: 🗜 ZIP
- Algumas funções: A, precisa, acha, args, arvore, um, rodar

### sk mapa terminal js terminal de verdade o mesmo jeito do um por um

**js/60-terminal.js** — 3.1 KB, 39 linhas, 10 funções
- O que faz: "SK Mapa — 60-terminal.js · ⌨ terminal de verdade (o mesmo jeito do Um por Um)"
- Usa: 💾 Salva no aparelho
- Algumas funções: PC, url, tok, ligar, mandar, bruto, desligar, ligado, portas, guardarCodigo

### sw

**sw.js** — 966 B, 2 linhas, 0 funções
- O que faz: (sem títulos nem botões: provavelmente é só lógica, um módulo .js)
- Usa: 🗜 ZIP, 📲 Instalável (PWA)
- Bibliotecas: JSZip
