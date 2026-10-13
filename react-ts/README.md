# Além do gráfico — lista de interesse

Landing page em React + TypeScript + Vite para quem chega dos vídeos de day trade no YouTube e quer receber contato sobre mentorias, futuras turmas e conteúdos. O nome e os textos são provisórios e fáceis de alterar. A raiz real do projeto é **`MyPage/react-ts`**.

O visitante lê o convite, informa nome, telefone e e-mail e marca o consentimento. A interface valida os dados e chama um serviço isolado. Quando houver um endpoint configurado, esse serviço encaminhará o formulário para um provedor como Formspree; o responsável receberá os contatos por e-mail e poderá organizá-los manualmente no Excel. Não há banco de dados, servidor próprio, autenticação ou painel administrativo.

## Como rodar, passo a passo

Requisitos: **Node.js 24.11 ou superior**, npm e um navegador. O Node 24 permite rodar os testes de TypeScript com o executor nativo, sem instalar um framework.

1. Abra o terminal na pasta correta:

   ```powershell
   cd C:\Users\Rangel\Documents\MyPage\react-ts
   ```

2. Instale as versões registradas no lockfile:

   ```powershell
   npm.cmd ci
   ```

3. Inicie o projeto:

   ```powershell
   npm.cmd run dev
   ```

4. Abra a URL `Local` exibida no terminal, normalmente `http://localhost:5173`. Sem `.env.local`, a página começa em demonstração. Preencha os campos, marque o aceite e use **Testar meu cadastro**.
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
- `test`: testes nativos do Node para validação, payload, UTMs, demonstração, confirmação, falhas HTTP, rede, timeout e privacidade das métricas. As requisições são simuladas; nenhum contato real é enviado.
- `build`: verifica tipos e gera o site estático em `dist/`.
- `preview`: serve o build para conferência local. Não é hospedagem de produção.

Para revisão manual, confira larguras de 320, 390, 768 e 1440 px, zoom de 200%, navegação por Tab, link de consentimento, campos vazios, e-mail inválido, telefone colado com `+55`, erros que somem ao editar, foco no primeiro erro e conclusão de demonstração. Com um endpoint de teste, confira também conexão offline, preservação dos campos, duplo clique e confirmação real. O bloqueio por `ref` impede duas requisições simultâneas mesmo antes de o botão ser desabilitado pelo React.

## Organização

```text
src/
  app/
    App.tsx                 composição, navegação e aviso sobre dados
    TopicCollection.tsx     coleção visual de temas, com ilustrações SVG
    content.ts              identidade e textos da landing page
    styles.css              estilos globais e responsivos
  features/lead-capture/
    LeadForm.tsx            campos e estados acessíveis do formulário
    content.ts              textos do formulário e consentimento versionado
    types.ts                contratos de valores, payload e resultado
    validation.ts           validação e normalização dos campos
    service.ts              configuração e integração HTTP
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
- **Consentimento:** começa desmarcado, é obrigatório e inclui hyperlink para uma explicação expansível na página. O payload contém `consent`, `consentVersion` e `consentText`. Ao alterar o propósito, revise o texto e sua versão.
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
