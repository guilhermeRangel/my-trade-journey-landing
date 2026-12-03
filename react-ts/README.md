# Além do gráfico — lista de interesse

Landing page “Além do gráfico”, em React + TypeScript + Vite, para quem chega dos vídeos de day trade no YouTube e quer entrar na lista de interesse de uma futura mentoria. O cadastro é gratuito e sem compromisso; a pessoa poderá receber contato quando houver detalhes. O formato da mentoria ainda pode mudar. O aplicativo fica na pasta **`react-ts/`** do repositório.

O visitante lê o convite, informa nome, telefone e e-mail e marca o consentimento. A interface valida os dados e chama um serviço isolado. Quando houver um endpoint configurado, esse serviço encaminhará o formulário para um provedor como Formspree; o responsável receberá os contatos por e-mail e poderá organizá-los manualmente no Excel. Não há banco de dados, servidor próprio, autenticação ou painel administrativo.

## Como rodar, passo a passo

Requisitos: **Node.js 24.11 ou superior**, npm e um navegador. O Node 24 permite rodar os testes de TypeScript com o executor nativo, sem instalar um framework.

1. Abra o terminal na pasta correta:

   ```powershell
   cd .\react-ts
   ```

2. Instale as versões registradas no lockfile:

   ```powershell
   npm.cmd ci
   ```

3. Inicie o projeto:

   ```powershell
   npm.cmd run dev
   ```

4. Abra a URL `Local` exibida no terminal, normalmente `http://localhost:5173`. Com o endpoint efetivo ausente ou vazio, a página começa em demonstração. Preencha os campos, marque o aceite e use **Testar meu cadastro**. Nesse modo, o teste não adiciona ninguém a uma lista real nem envia e-mail.
5. Para parar, pressione `Ctrl+C` no terminal.

No Windows, `npm.cmd` evita o bloqueio de execução de `npm.ps1` pelo PowerShell sem alterar a política de segurança do computador. Em outros terminais, use `npm` nos mesmos comandos.

## Verificações e build

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
npm.cmd run build
npm.cmd run preview
```

- `typecheck`: verificação estrita de tipos do aplicativo e da configuração do Vite.
- `lint`: regras do ESLint e dos hooks de React.
- `test`: testes nativos do Node para validação, payload, UTMs, demonstração, confirmação, falhas HTTP, rede, timeout, privacidade das métricas, seleção de vídeos e apresentação com nenhum, um ou ambos os IDs. A renderização da apresentação usa o Vite já instalado, sem framework extra. As requisições são simuladas; nenhum contato real é enviado.
- `build`: verifica tipos e gera o site estático em `dist/`.
- `preview`: serve o build para conferência local. Não é hospedagem de produção.

Para revisão manual, confira larguras de 320, 390, 768 e 1440 px, zoom de 200%, navegação por Tab, link de consentimento, campos vazios, e-mail inválido, telefone colado com `+55`, erros que somem ao editar, foco no primeiro erro e conclusão de demonstração. No celular, o cabeçalho coloca a marca e o CTA em linhas distintas; a legenda usa `--text-sm` (12 px na configuração padrão), e o CTA ocupa a largura disponível e leva direto ao formulário. Confirme que não há rolagem horizontal. Com um endpoint de teste, confira também conexão offline, preservação dos campos, duplo clique e confirmação real. O bloqueio por `ref` impede duas requisições simultâneas mesmo antes de o botão ser desabilitado pelo React.

## Organização

```text
src/
  app/
    App.tsx                 composição, navegação e aviso sobre dados
    TopicCollection.tsx     coleção visual de temas, com ilustrações SVG
    content.ts              identidade e textos da landing page
    design-tokens.css       mini DS: cores, espaços, tipografia e medidas comuns
    styles.css              estilos globais e composição responsiva da página
    topic-collection.css    estilos e ilustrações exclusivos da coleção de temas
  features/lead-capture/
    LeadForm.tsx            campos e estados acessíveis do formulário
    lead-capture.css        estilos do formulário e dos seus estados
    content.ts              textos do formulário e consentimento versionado
    constraints.ts          limites compartilhados pelos campos e validação
    types.ts                contratos de valores, payload e resultado
    validation.ts           validação e normalização dos campos
    service.ts              configuração e integração HTTP
  features/video-gallery/
    PresentationSection.tsx apresentação com vídeo local ou YouTube e playlist
    VideoPlayer.tsx         botão acessível que carrega o player só após ação
    VideoSection.tsx        estrutura da galeria preservada, fora da landing atual
    VideoGrid.tsx           grade preservada, reutilizando o player sob demanda
    content.ts              IDs e textos da apresentação; dados da galeria antiga
    types.ts                contrato dos dados dos vídeos
    videos.ts               seleção e normalização dos IDs válidos do YouTube
    video-gallery.css       layout responsivo e medidas da seção
  lib/
    attribution.ts          captura e filtragem das UTMs
    metrics.ts              ponto de integração de métricas, desligado
  main.tsx                  entrada do React
  vite-env.d.ts             tipagem da variável pública de ambiente
tests/                      testes sem dependências adicionais
public/mark.svg              símbolo da página
```

A interface apresenta os estados; a validação define as regras; o serviço cuida do transporte. Essa separação permite trocar o provedor sem reescrever o formulário, sem adicionar camadas genéricas. Não existe uma pasta `components` vazia: a coleção pertence à página e o formulário pertence à funcionalidade de captação.

Para alterar título, convite e temas, edite `src/app/content.ts`. Para labels, mensagens e consentimento, edite `src/features/lead-capture/content.ts`. Título da aba, idioma e descrição de busca ficam em `index.html`. A coleção ilustrada ocupa o lugar de uma foto nesta primeira versão. Não há fontes remotas, bibliotecas visuais, analytics ou assets do template Vite.

## Mini design system (DS)

O mini DS usa somente variáveis CSS nativas em **`src/app/design-tokens.css`**, importadas por `main.tsx`. Não há biblioteca de estilos, componentes genéricos extras ou uma cópia dos tokens em JavaScript.

| Família | Exemplos | Uso |
| --- | --- | --- |
| Cores semânticas | `--color-accent`, `--color-surface`, `--color-text-muted` | Marca, fundos, texto e estados de erro/informação |
| Espaçamentos | `--space-2`, `--space-4`, `--space-6` | 8, 16 e 24 px em padding, margin e gap |
| Tipografia | `--text-sm`, `--text-base`, `--font-weight-semibold` | Tamanhos em rem e pesos compartilhados |
| Bordas e foco | `--radius-card`, `--border-width`, `--focus-ring` | Cantos, contornos e navegação por teclado |
| Controles e movimento | `--control-height`, `--duration-fast`, `--opacity-disabled` | Alturas, transições e estados desabilitados |
| Layout | `--page-max-width`, `--page-gutter`, `--aspect-ratio-video` | Largura da página, margens laterais e proporção dos vídeos |

Uma unidade de espaço equivale a 4 px. Assim, `--space-3` vale 12 px; meios passos explícitos, como `--space-1-5` (6 px), servem aos detalhes menores. Alguns intervalos antigos muito próximos foram unificados na escala, preservando a organização e a identidade visual da página.

Exemplo de uso em qualquer CSS do projeto:

```css
.meu-bloco {
  padding: var(--space-6);
  gap: var(--space-3);
  color: var(--color-text);
  background: var(--color-surface);
  border: var(--border-width) solid var(--color-border);
  border-radius: var(--radius-card);
}
```

Para mudar o âmbar do site, edite `--color-accent` e seus estados relacionados no arquivo de tokens. Para ajustar um detalhe exclusivo, use o CSS da própria funcionalidade: `--form-padding` em `lead-capture.css` ou `--video-grid-gap` em `video-gallery.css`. O recuo do link de consentimento é calculado a partir do checkbox e do gap, evitando duas medidas independentes. A largura do vídeo continua em `100%` do cartão para impedir o desalinhamento corrigido anteriormente.

Os breakpoints continuam literais e comentados: **380 px** (celular estreito), **600 px** (grade de vídeos em duas colunas), **780 px** (página em uma coluna), **1050 px** (desktop compacto/grade em três colunas) e **1440 px** (desktop amplo). CSS nativo não permite usar `var()` nas condições de `@media`; não foi adicionado um processador só para renomear esses limites.

Números estruturais (`0`, `100%`, `1fr`), proporções, ângulos e coordenadas dos SVGs continuam junto do código que explicam. Cores exclusivas das ilustrações têm tokens locais em `topic-collection.css`. O favicon é um arquivo SVG independente e a cor de navegador está no `index.html`; ambos podem precisar de ajuste manual se você trocar a identidade visual. Limites dos campos, tempos de envio, tamanho das UTMs e ID do YouTube ficam nomeados perto de suas regras, separados dos tokens visuais. Os valores literais nos testes são exemplos independentes dessas constantes.

## Vídeo de apresentação e playlist

A apresentação aparece depois dos cards de temas e antes de “E depois do cadastro?”. No desktop, um vídeo compacto (até 480 px, em 16:9) fica à esquerda de uma divisória; o título, texto e link ficam centralizados à direita. No celular, a divisória desaparece e a ordem é título, vídeo, texto e link. O link da playlist tem aparência secundária; o botão âmbar continua reservado ao cadastro.

Configure a mídia em **`src/features/video-gallery/content.ts`**, no objeto **`presentationContent`**. O MP4 já está incluído em `public/apresentacao.mp4`, e a apresentação usa esse arquivo junto com a playlist:

```ts
export const presentationContent: PresentationContent = {
  videoSrc: 'apresentacao.mp4',
  videoId: '',
  playlistId: 'PLLqNbtKqK51w',
  // Os textos da seção continuam logo abaixo no mesmo objeto.
}
```

Para substituir o vídeo, troque **`public/apresentacao.mp4`** e mantenha **`videoSrc` como `'apresentacao.mp4'`**. Não inclua `public/` no caminho. O endereço respeita a base configurada no Vite. Depois, rode o projeto e confira a reprodução. O vídeo usa controles nativos, permite reprodução dentro da página no celular e usa `preload="none"`, sem autoplay. O arquivo fará parte do site estático e ficará publicamente acessível; confirme que você tem os direitos para distribuir o vídeo e todo o conteúdo incluído nele. Não existe upload pela interface nem servidor para receber arquivos. Se remover ou deixar vazio o caminho, a área à esquerda informa que o vídeo será disponibilizado ali, sem controles que não funcionam. Para disponibilizar legendas, será necessário fornecer também o arquivo de legendas.

`videoId` permanece como alternativa para um vídeo do YouTube. Quando `videoSrc` estiver preenchido, o arquivo local tem prioridade.

Como extrair os IDs (exemplos fictícios, não são mídia configurada):

- `https://www.youtube.com/watch?v=ABCDEFGHIJK`: o ID do vídeo é `ABCDEFGHIJK`, o valor de `v`.
- `https://youtu.be/ABCDEFGHIJK?t=30`: o ID também é `ABCDEFGHIJK`; ignore a parte depois de `?`.
- `https://www.youtube.com/playlist?list=PL_SEU_ID`: o ID da playlist é `PL_SEU_ID`, o valor de `list`.
- Em `https://www.youtube.com/watch?v=ABCDEFGHIJK&list=PL_SEU_ID&index=2`, extraia `ABCDEFGHIJK` para `videoId` e `PL_SEU_ID` para `playlistId`; pare no próximo `&`.

| Configuração | O que aparece |
| --- | --- |
| Nenhum vídeo e nenhuma playlist | Seção inteira oculta, sem título ou espaços reservados |
| Somente vídeo | Título, botão para assistir e texto de apresentação; sem menção à playlist |
| Somente playlist | Título, texto e link à direita; área identificada para o futuro vídeo à esquerda |
| Vídeo e playlist | Vídeo sob demanda, texto completo e link para a playlist |

Os IDs são opcionais; vazio, ausente ou inválido equivale a conteúdo indisponível. O vídeo aceita 11 caracteres entre letras, números, hífen e sublinhado; a playlist aceita esses caracteres com comprimento de até 100. Espaços externos são removidos. Cole somente o ID, não a URL inteira. Essa checagem de formato não confirma existência, acesso ou permissão de incorporação.

Na alternativa do YouTube, o player **não existe antes de clicar no botão**, nem carrega uma capa remota. O botão funciona por mouse, toque, Enter ou Espaço. Depois da ação, o iframe recebe foco e um título descritivo e mantém a proporção 16:9. O player usa o [modo de privacidade aprimorada do YouTube](https://support.google.com/youtube/answer/171780?hl=pt-BR), com pedido de reprodução iniciado pela ação do visitante; políticas do navegador ainda podem exigir interação dentro do player. A playlist abre por um link comum em outra aba, sem um segundo player. O YouTube pode fazer suas próprias requisições após iniciar o vídeo ou abrir a playlist; os campos do formulário não são repassados.

A antiga `videoSectionContent`, `VideoSection` e `VideoGrid` foram preservadas para uso futuro, mas **não estão montadas na landing**. Alterar a lista antiga não ativa a apresentação. Não há grade “Em breve”. A navegação do cabeçalho continua apontando para temas e formulário. Textos e IDs da apresentação ficam em `presentationContent`; estilos em `video-gallery.css` usam os tokens de `src/app/design-tokens.css`.

## Configurar o envio real

1. Crie um formulário no provedor escolhido, configure o e-mail destinatário e conclua as verificações exigidas por ele.
2. Copie o exemplo para um arquivo local (não sobrescreva um `.env.local` que já tenha configurado):

   ```powershell
   Copy-Item .env.example .env.local
   ```

3. Edite `.env.local` com o endpoint público do seu formulário:

   ```dotenv
   VITE_LEAD_FORM_ENDPOINT=https://formspree.io/f/SEU_ID_REAL
   ```

4. Reinicie o Vite. Na hospedagem, defina a mesma variável antes de gerar um novo build: valores `VITE_*` são incorporados ao JavaScript durante o build.
5. Faça um envio de teste autorizado e confira tanto a confirmação do provedor quanto a chegada na caixa de e-mail e no spam. Um HTTP `2xx` significa que o endpoint aceitou os dados, não comprova entrega de e-mail.

O serviço faz `POST` JSON, com `Accept: application/json`, compatível com o [fluxo AJAX documentado pelo Formspree](https://help.formspree.io/pt-br/articles/building-your-form/submit-forms-with-javascript-ajax). Para outro provedor, ele deve aceitar JSON via CORS, responder `2xx` apenas quando aceitar o cadastro e responder com erro em caso de falha; caso o contrato seja diferente, ajuste somente `service.ts`. O endpoint precisa usar HTTPS, sem credenciais na URL nem redirecionamento. Respostas de erro do provedor não são exibidas como HTML.

**Variáveis `VITE_*` são públicas**, conforme a [documentação do Vite](https://vite.dev/guide/env-and-mode). Nunca coloque senha de e-mail, credenciais SMTP ou chave privada nelas. O ID público do formulário não é uma credencial secreta. `.env` e variantes locais estão no `.gitignore`; `.env.example` pode ser versionado.

### Demonstração e falhas

- Endpoint ausente ou vazio: aviso visível de demonstração, botão de teste e resposta explícita de que nada foi enviado. A espera de 650 ms serve apenas para visualizar o estado de envio. Não há `fetch`, cookies nem persistência local de contatos.
- Endpoint preenchido com URL inválida: erro de configuração e formulário bloqueado; não cai silenciosamente em demonstração.
- Envio real em andamento: campos e botão desabilitados e trava imediata para duplicações.
- Falha HTTP, rede ou timeout de 15 segundos: mensagem acessível e dados preservados. Não há repetição automática. Em timeout/falha de rede, o provedor pode já ter recebido os dados; a mensagem informa que não foi possível confirmar.
- Sucesso real: formulário substituído por confirmação, dados pessoais removidos do estado e evento de confirmação emitido. Demonstração nunca gera evento de cadastro confirmado.

## Dados e regras

- **Nome:** letras Unicode, acentos e espaços, com 2 a 80 caracteres. Números e pontuação são removidos durante a edição.
- **Telefone:** o campo mantém somente dígitos, aceita colagem com parênteses, espaços e hífen e recebe DDD com número fixo ou celular, com `55` opcional. O payload usa formato internacional, por exemplo `+5511999998888`. A validação verifica formato, não existência da linha.
- **E-mail:** formato convencional com domínio completo; é enviado sem espaços externos e em minúsculas, como referência para identificar o contato na planilha. Não há verificação da caixa de e-mail ou garantia de unicidade nesta etapa.
- **Consentimento:** começa desmarcado, é obrigatório e autoriza contato por e-mail ou telefone sobre os detalhes da futura mentoria de day trade. Inclui hyperlink para uma explicação expansível na página. O payload contém `consent`, `consentVersion` (`contact-v2`) e `consentText`. Ao alterar o propósito, revise o texto e sua versão.
- **Cadastro:** `registeredAt` é uma data ISO em UTC, obtida no navegador no momento do envio; o relógio do cliente não é uma fonte confiável para auditoria.
- **Origem:** `utm_source`, `utm_medium`, `utm_campaign` e `utm_content` são lidos uma vez da URL de entrada. Ausentes ou inválidos viram `null`.

As UTMs aceitam identificadores de até 100 caracteres, começando com letra ou número, e contendo somente letras ASCII, números, ponto, hífen, sublinhado ou `~`. Valores duplicados usam a primeira ocorrência. HTML, controles, fórmulas e URLs arbitrárias são rejeitados, não renderizados nem executados. Não use dados pessoais nos seus links. A validação do navegador é uma ajuda de interface: o provedor também precisa validar e tratar todo payload como não confiável.

### Um link por vídeo

Use a mesma campanha e mude `utm_content` para identificar cada vídeo:

```text
https://seu-site.example/?utm_source=youtube&utm_medium=video&utm_campaign=mentoria&utm_content=video-01-leitura
https://seu-site.example/?utm_source=youtube&utm_medium=video&utm_campaign=mentoria&utm_content=video-02-risco
```

Para testar localmente, substitua o domínio por `http://localhost:5173`. Esses valores acompanham o formulário e podem virar colunas da planilha junto de e-mail, nome, telefone, data e consentimento. Armazene telefone como texto para preservar o `+55` e não interprete dados recebidos como fórmulas no Excel.

## Métricas preparadas, sem analytics instalado

`src/lib/metrics.ts` expõe `setMetricsAdapter`. Um futuro adaptador deverá ser registrado antes do render em `main.tsx`. Ele receberá somente `name`, `mode` e `occurredAt`:

- `page_view`: uma visita na montagem da página; protegido contra repetição do efeito de desenvolvimento do React.
- `lead_submit_attempt`: tentativa de enviar o formulário, inclusive quando a validação impede o envio.
- `lead_submit_confirmed`: somente depois de resposta HTTP de sucesso, exclusivamente em modo real.

Sem adaptador, nada é enviado nem registrado no console. Nome, telefone, e-mail, URL completa e UTMs não entram nas métricas. O adaptador não deve buscar esses dados no DOM nem ativar captura automática de formulários. Falhas de métricas não interrompem o fluxo de cadastro.

## Limitações e próximos passos

1. Revisar os textos provisórios, identidade, imagem e explicação do consentimento; acrescentar a identificação e um canal de contato do responsável e a política definitiva antes da divulgação.
2. Configurar o provedor, verificar destinatário, antispam, limites do plano e confirmação em um envio real. Não foi criado um formulário na conta de nenhum serviço. A aplicação não garante deduplicação entre recargas ou dispositivos; use o e-mail para conferência manual na planilha.
3. Se quiser medir conversões, escolher um serviço e implementar o adaptador descrito acima. Cliques e testes de demonstração não são cadastros concluídos.
4. Publicar `dist/` em hospedagem estática. Uma opção com plano gratuito é [Cloudflare Pages](https://developers.cloudflare.com/pages/). Na integração com Git, use raiz `react-ts` se o repositório contiver `MyPage`, comando `npm run build` e saída `dist`. Configure Node 24 e a variável de endpoint no ambiente de build. Também é possível fazer upload da pasta `dist` já gerada, seguindo o [guia de Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/). Confira as condições atuais do plano antes de publicar.

Não há armazenamento local, exportação automática para Excel, verificação de propriedade do e-mail, sincronização de contatos ou entrega SMTP implementados. O fluxo continua simples: navegador → provedor de formulário → seu e-mail → sua planilha manual.
