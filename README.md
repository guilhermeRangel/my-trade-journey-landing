# Além do gráfico

Landing page criada para apresentar o projeto **Além do gráfico**, uma futura mentoria de day trade conduzida por Guilherme Rangel.

A página é voltada a pessoas que chegam pelos vídeos do canal no YouTube e querem conhecer o método, entender os temas que serão trabalhados e deixar seus dados na lista de interesse. O cadastro é gratuito e não cria compromisso de participação.

## O que o projeto oferece

- Apresentação da proposta da futura mentoria;
- Explicação dos próximos temas de estudo: leitura de mercado, gestão de risco e rotina de execução;
- Vídeo de apresentação em arquivo local e suporte a vídeos ou playlists do YouTube;
- Formulário acessível para nome, telefone e e-mail;
- Consentimento explícito para receber informações por e-mail ou telefone;
- Validação dos dados no navegador e estados claros de envio, demonstração, sucesso e erro;
- Integração opcional com um provedor de formulários via variável de ambiente;
- Captura opcional de parâmetros UTM para identificar a origem dos cadastros;
- Layout responsivo e estrutura preparada para acessibilidade por teclado.

> Este repositório contém uma landing page voltada à lista de interesse. Atualmente, não é um curso, plataforma de operações nem sistema de corretores. O envio real só acontece depois que o endpoint é configurado.

## Como funciona o cadastro

Sem um endpoint configurado, o projeto opera em modo de demonstração: o formulário pode ser testado, mas nenhum dado pessoal é enviado.

Com `VITE_LEAD_FORM_ENDPOINT` preenchido, o formulário envia um `POST` JSON para o provedor configurado. Por padrão, o exemplo usa o formato compatível com o Formspree. A variável é pública e deve conter apenas o endereço do formulário — nunca senhas, SMTP ou chaves privadas.

```dotenv
VITE_LEAD_FORM_ENDPOINT=https://formspree.io/f/SEU_FORM_ID
```

Os dados coletados são nome, telefone, e-mail, consentimento e data de cadastro. UTMs presentes na URL também podem acompanhar o envio. O projeto não possui banco de dados próprio nem armazenamento local dessas informações.

## Tecnologias

- React 19
- TypeScript
- Vite 8
- CSS nativo
- HTML
- Testes nativos do Node.js
- ESLint

Não são utilizados frameworks de interface ou componentes prontos além das tecnologias acima.

## Estrutura

```text
react-ts/
├── public/                 Arquivos públicos: símbolo e vídeo de apresentação
├── src/
│   ├── app/                Composição da página, conteúdo e design system
│   ├── features/
│   │   ├── lead-capture/   Formulário, validação e integração de cadastro
│   │   └── video-gallery/  Vídeo de apresentação e componentes de vídeos
│   ├── lib/                UTMs e ponto de integração de métricas
│   └── main.tsx            Entrada da aplicação React
└── tests/                  Testes de validação, integração e comportamento
```

Os textos podem ser alterados principalmente em:

- `react-ts/src/app/content.ts` — identidade, títulos e temas;
- `react-ts/src/features/lead-capture/content.ts` — campos, mensagens e consentimento;
- `react-ts/src/features/video-gallery/content.ts` — vídeo e playlist;
- `react-ts/index.html` — título da aba e metadados de SEO.

## Executar localmente

Pré-requisitos:

- Node.js 24.11 ou superior;
- npm;
- navegador moderno.

```bash
cd react-ts
npm ci
npm run dev
```

Acesse a URL exibida pelo Vite, normalmente `http://localhost:5173`.

## Verificações

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run preview
```

- `typecheck` valida os tipos TypeScript;
- `lint` executa as regras do ESLint;
- `test` executa os testes nativos do Node.js;
- `build` gera os arquivos estáticos em `react-ts/dist/`;
- `preview` permite conferir o build localmente.

## Publicação

O resultado de `npm run build` pode ser publicado em um serviço de hospedagem estática. Na integração direta com GitHub, a raiz do projeto publicada deve ser `react-ts` e o diretório de saída deve ser `dist`.

Antes da publicação, revise a identidade, os textos, o consentimento, o responsável pelos dados e configure um endpoint real para recebimento dos contatos.

## Status do projeto

O projeto já possui interface, validação, estados de envio e testes. Algumas informações ainda são provisórias e o endpoint de cadastro depende de configuração externa.

Não há analytics instalado por padrão, banco de dados, exportação automática para planilhas, sincronização com CRM ou envio automático de e-mails implementados.
