# Rota Parnamirim para Android

**[Baixar o APK 1.3.0 para Android](https://github.com/marxb50/concursos/releases/download/android-v1.3.0/Rota-Parnamirim.apk)** · [Ver versão e SHA-256](https://github.com/marxb50/concursos/releases/tag/android-v1.3.0) · [Auditoria](AUDITORIA.md)

Se já usa uma versão anterior, instale a atualização por cima. Desinstalar ou limpar os dados pode apagar seu progresso. O histórico do site fica separado.

<img src="previa/instalar.png" alt="QR Code para baixar o APK 1.3.0 no GitHub" width="196">

Veja as telas no emulador Android 16 em [Início](previa/inicio.png), [Revisar agora](previa/revisar.png), [Jogo de pares](previa/pares.png), [Resultado](previa/resultado.png) e [Modo noturno](previa/noturno.png).

## Instalar no Galaxy S22

1. No telefone, abra o link acima ou leia o QR Code na tela do computador. Confira se o download é da versão `android-v1.3.0` do repositório `marxb50/concursos` no GitHub.
2. No Galaxy, abra **Meus Arquivos → Downloads**, toque em **Rota-Parnamirim.apk** e escolha **Instalar** ou **Atualizar**.
3. Se o Android solicitar autorização para instalar a partir de Meus Arquivos, confira o nome do arquivo e a origem antes de autorizar. Depois da instalação, você pode retirar essa autorização.
4. Abra **Rota Parnamirim**. O aplicativo dispensa login. A primeira sessão já funciona offline.

[Ajuda da Samsung sobre arquivos no Galaxy](https://www.samsung.com/br/support/mobile-devices/how-to-find-and-manage-files-on-your-samsung-galaxy-device/)

## Fichas novas

[Ver uma ficha no Android](previa/ficha.png) · [Ver a pegadinha e a videoaula](previa/ficha-video.png)

As 1.500 questões levam a uma das 571 fichas de apoio. Abra a **lupa** na tela inicial e pesquise por uma ficha ou atividade. Experimente **2001** para pontuação, **2060** para temperatura ou **2069** para formatação condicional.

Nas [71 fichas de aplicação](../auditoria-parnamirim/fichas.md), pense na resposta ao exemplo e toque em **Conferir explicação**. O quadro vermelho mostra a pegadinha. A faixa amarela resume o ponto principal. O link da videoaula abre o YouTube, e a seção de atividades leva à questão correspondente.

## Começar a estudar

Para estudar uma matéria, toque nela em **Sua trilha** e escolha **Treinar só Português**, **Treinar só Matemática** ou **Treinar só Informática**. A lupa pesquisa nessa disciplina. Para ver as três, toque em **Buscar em todas as matérias**. A revisão dentro da disciplina também respeita a escolha. Consulte os [gabaritos comentados](../auditoria-parnamirim/README.md).

- **Início → Jogar agora** inicia seis questões. Dois exercícios de cada matéria dão preferência aos erros e às revisões do dia.
- **Início → Sua trilha** abre Português, Matemática ou Informática. Toque no assunto. Abaixo da ficha ficam a prática e as videoaulas. Em **Buscar**, experimente `ficha 10`, `atividade 301` ou `juros compostos`.
- **Lido** guarda a ficha para reler. **Finalizado** indica que você já entendeu. A meta fica completa com a ficha principal finalizada e todas as atividades da meta corretas.
- **Treinos → Jogo de pares** tem doze temas. Toque em uma carta de cada coluna. Cada combinação nova vale 2 XP. Se errar, uma pista ajuda a tentar novamente.
- **Treinos → Simulado** permite mudar respostas e voltar às marcadas com dúvida. O gabarito aparece depois da entrega. Você pode pausar sem perder as escolhas.
- **Treinos → Meus simulados** mostra até dez provas concluídas, da mais recente à mais antiga. Abra uma nota para consultar os acertos por matéria, filtrar o gabarito ou refazer só os erros e dúvidas. O atalho também aparece em **Progresso** após a primeira prova.
- **Início → Revisar agora** abre um bloco de até seis questões. Ao terminar, avance para o próximo bloco se ainda houver outras pendências.
- **Revisão** reúne os erros, as fichas marcadas para reler, os favoritos e as próximas revisões. O primeiro acerto volta em um dia. Os próximos intervalos são de 3, 7 e 15 dias. Acertar com dúvida reinicia o intervalo de um dia.
- **Progresso** mostra seu desempenho por matéria, as metas concluídas e as conquistas. No ícone de ajustes, configure modo noturno, tamanho de texto, sons, vibração e animações.

Ao atualizar, o app recupera o último simulado concluído que a versão 1.0 ainda tiver guardado. Os resultados anteriores que ela já substituiu não podem ser recuperados.

A teoria e as atividades estão no APK. Os 96 links de vídeo e a prova de referência abrem em aplicativos externos e exigem conexão.

## Conteúdo e decisões de projeto

O recorte é Agente Administrativo da Prefeitura Municipal de Parnamirim, RN. O [caderno de 2015 da Comperve](https://www.comperve.ufrn.br/conteudo/concursos/prefeitura_parnamirim_201501/provas/101.pdf) fundamenta o simulado de 15 questões de Português, 10 de Matemática e 10 de Informática. As 1.500 questões são autorais. Materiais e versões de programas refletem o contexto histórico. Confira o [portal de editais](https://editais.parnamirim.rn.gov.br/) para a seleção de seu interesse. Este aplicativo é independente.

A consulta à skill [Mobile Android Design](https://github.com/wshobson/agents/blob/main/plugins/ui-design/skills/mobile-android-design/SKILL.md) e às orientações de [navegação do Android](https://developer.android.com/design/ui/mobile/guides/layout-and-content/layout-and-nav-patterns) guiou os quatro destinos na barra inferior e os botões de toque. As skills [Digital Gamification](https://github.com/mulosbron/gamification-skills/blob/main/skills/digital-gamification/SKILL.md) e [Interactive Explainers](https://github.com/obahareth/skills-public/blob/main/interactive-explainers/SKILL.md) ajudaram na escolha de atividades curtas, pistas e recompensas por aprendizagem. As recomendações foram adaptadas localmente. Nenhuma dessas skills é executada pelo app. A fonte Nunito acompanha sua [licença OFL](www/OFL.txt).

## Reconstrução no computador de desenvolvimento

O projeto usa uma Activity Android, WebView e arquivos locais. O identificador é `br.com.memoriaviva.parnamirim`. O APK é assinado para instalação direta. O aplicativo usa API mínima 26 e alvo 36. Os testes Android usaram um emulador com Android 16 em 1080 × 2340, densidade 480. O S22 físico não foi usado.

No Windows, use PowerShell 7, Node.js, Android SDK com plataforma 36 e Build Tools 36.0.0, e um JDK com `javac`, `jar` e `keytool`. Configure `ANDROID_HOME` e `JAVA_HOME` ou passe `-AndroidSdk` e `-JavaHome` ao [script de compilação](build.ps1). Execute a partir de `src/` no repositório.

```powershell
node android/conteudo.cjs
./android/build.ps1
```

O script gera `Rota-Parnamirim.apk` e `Rota-Parnamirim.sha256`. A chave e sua senha ficam fora do repositório em `~/.android/rota-parnamirim`. Uma cópia local compilada com outra chave não atualiza o APK publicado. Preserve a chave original em local privado e aumente o código de versão nas atualizações. Veja os testes em [AUDITORIA.md](AUDITORIA.md).
