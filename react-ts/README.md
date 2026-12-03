# Além do gráfico — README técnico

Esta pasta contém o aplicativo React da landing page **Além do gráfico**.

## Visão geral

A aplicação apresenta uma futura mentoria de day trade e coleta contatos de visitantes interessados. O fluxo é:

1. A página apresenta a proposta e os temas da mentoria;
2. O visitante informa nome, telefone e e-mail;
3. O visitante aceita explicitamente o consentimento;
4. Em modo de demonstração, o envio é simulada sem transmitir dados;
5. Com endpoint configurado, os dados são enviados por `POST` JSON.

A aplicação usa React, TypeScript e Vite. O CSS é nativo e organizado em um pequeno conjunto de tokens de design.

## Executar

```bash
node --version
npm ci
npm run dev
```

Use Node.js 24.11 ou superior.

## Scripts

| Comando | Finalidade |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento do Vite |
| `npm run typecheck` | Verificação estrita dos tipos |
| `npm run lint` | Análise estática com ESLint |
| `npm test` | Testes com o executor nativo do Node.js |
| `npm run build` | Verificação de tipos e geração estática |
| `npm run preview` | Servir o build localmente |

## Configuração do formulário

Copie o exemplo de ambiente:

```bash
cp .env.example .env.local
```

No Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Configure:

```dotenv
VITE_LEAD_FORM_ENDPOINT=https://formspree.io/f/SEU_ID
```

Se estiver vazio ou ausente, o formulário permanece em demonstração e não transmite dados. Uma URL inválida gera um erro de configuração. Variáveis `VITE_*` são incorporadas ao bundle e são públicas.

## Organização do código

```text
src/
├── app/
│   ├── App.tsx                 Composição da página
│   ├── content.ts              Textos e identidade
│   ├── TopicCollection.tsx     Temas com ilustrações SVG
│   ├── design-tokens.css       Variáveis visuais compartilhadas
│   └── styles.css              Estilos da página
├── features/
│   ├── lead-capture/           Campos, validação e transporte do cadastro
│   └── video-gallery/          Vídeo de apresentação e player sob demanda
├── lib/
│   ├── attribution.ts          Captura filtrada de UTMs
│   └── metrics.ts              Contrato opcional de eventos
└── main.tsx                    Inicialização da aplicação
```

A separação do projeto é deliberada:

- a interface apresenta os campos e estados;
- `validation.ts` define as regras de dados;
- `service.ts` controla o transporte HTTP;
- `content.ts` concentra os textos editáveis.

## Conteúdo e mídia

Altere a identidade e os temas em `src/app/content.ts`.

Altere textos, labels e consentimento em `src/features/lead-capture/content.ts`.

Configure o vídeo em `src/features/video-gallery/content.ts`:

- `videoSrc` aceita um arquivo dentro de `public/`;
- `videoId` aceita o ID de um vídeo do YouTube;
- `playlistId` aceita o ID de uma playlist do YouTube;
- se `videoSrc` estiver preenchido, o arquivo local tem prioridade;
- nenhuma seção de mídia vazia é renderizada.

O vídeo local atual fica em `public/apresentacao.mp4`.

## Dados e validação

- **Nome:** letras Unicode, acentos e espaços, com 2 a 80 caracteres;
- **Telefone:** somente dígitos no envio, com DDD e até 13 dígitos internacionais;
- **E-mail:** formato convencional, sem espaços externos e em letras minúsculas;
- **Consentimento:** obrigatório;
- **Data:** `registeredAt` em formato ISO UTC no momento do envio;
- **Origem:** `utm_source`, `utm_medium`, `utm_campaign` e `utm_content`, quando válidos.

Os dados não são enviados em modo de demonstração. Em falha HTTP, rede ou timeout, a interface preserva os campos e informa o problema.

## Métricas

O projeto possui um adaptador opcional em `src/lib/metrics.ts`, mas nenhum serviço de analytics está conectado por padrão.

Os eventos disponíveis são `page_view`, `lead_submit_attempt` e `lead_submit_confirmed`. Eles recebem apenas nome do evento, modo de envio e data. Dados pessoais e URL completa não são enviados por esse contrato.

## Responsividade e revisão

Revise manualmente em larguras aproximadas de 320, 390, 768 e 1440 px. Confira navegação por teclado, estado de foco, zoom de 200%, campos vazios, e-mail inválido e telefone com `+55`.

## Limitações

- Não há banco de dados próprio;
- Não há persistência ou exportação automática para planilhas;
- Não há verificação real da propriedade do e-mail;
- Não há CRM ou sincronização de contatos;
- Não há entrega de e-mail SMTP implementada;
- A mentoria pode ser futura e seus detalhes ainda não estão divulgados;
- Antes da publicação, o responsável pelos dados e a política definitiva precisam ser revisados.
