# Freight Simulator

[English](README.md) | **Português (Brasil)**

<div align="center">
	<a href="https://github.com/Alphka/Freight-Simulator">
		<img src="public/images/truck_logo_squared.png" alt="Logotipo da empresa Alphka" height="140">
	</a>
	<h5>
		Protótipo de site para calcular fretes requisitado pelo Senai
		<br>
		Criado para a empresa fictícia Alphka
	</h5>
</div>

<br>

<p align="center">
	<a href="https://github.com/Alphka/Freight-Simulator/actions/workflows/ci.yml">
		<img alt="Build" src="https://img.shields.io/github/actions/workflow/status/Alphka/Freight-Simulator/ci.yml?branch=main&style=for-the-badge&label=Build">
	</a>
	<a href="LICENSE.md">
		<img alt="Licença: ISC" src="https://img.shields.io/badge/Licen%C3%A7a-ISC-5271FF?style=for-the-badge">
	</a>
	<img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white">
	<img alt="Next.js" src="https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white">
	<img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white">
</p>

## Descrição

Um site em Next.js (App Router) que simula o preço do frete de um pedido para a empresa fictícia Alphka. Foi criado como protótipo requisitado pelo Senai (trabalho de curso). A interface é em português do Brasil.

## Como funciona

![Captura de tela do formulário do pedido](.github/screenshot-form.png)

Na página inicial, é requisitado ao usuário alguns dados pessoais para identificação, os dados dos produtos desejados e o endereço de destino da entrega.

![Captura de tela da página de resultado do frete](.github/screenshot-result.png)

Após os dados serem enviados, o site calcula o preço do frete usando as informações dos produtos, a distância entre a origem e o destino da entrega, entre outras informações. O formulário é enviado com o método `GET` para `/fulfilled`, um server component que lê os valores pelos parâmetros da URL; não há backend nem banco de dados.

## Funcionalidades

- Formulário de pedido com vários produtos (camisa, calça, vestido e jaqueta), cada um com tamanho e quantidade.
- Seleção da cidade de destino entre as cadastradas no projeto (Montes Claros, Mirabela, Bocaiúva e São Francisco).
- Validação do formulário, incluindo o CEP da cidade escolhida. Para Montes Claros, o CEP é consultado na API do [ViaCEP](https://viacep.com.br).
- Página de resultado com o endereço, os produtos, o detalhamento do frete e o preço total.

## Cálculo do frete

- Custo da distância: `Custo por Quilômetro × Distância`
- Custo do seguro: `30% × Preço dos produtos`
- Custo do pedágio (se houver): `Preço do pedágio × Quantidade de caminhões`
- Custo da cubagem: `Volume / Fator de cubagem × Preço por tonelada`

O preço final do frete é a soma de todos os custos anteriores com o preço mínimo do serviço. Quando o espaço cúbico do pedido excede o do caminhão, a quantidade de caminhões é aumentada e o preço do serviço e o pedágio são multiplicados por ela. O total exibido é o preço dos produtos somado ao frete.

## Tecnologias

- [Next.js](https://nextjs.org/) (App Router, com Cache Components e Partial Prerendering)
- [React](https://react.dev/) 19
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/) v4 (configuração CSS-first)
- [IMask](https://imask.js.org/) para máscaras de campos
- [pnpm](https://pnpm.io/) como gerenciador de pacotes

## Requisitos

- [Node.js](https://nodejs.org/) `22.18.0` ou superior. O workflow de CI compila o projeto com a versão mais recente do Node.js 22, 24 e 26.
- [pnpm](https://pnpm.io/) `12`
- Acesso à internet ao usar a consulta de CEP, pois ela chama a API do ViaCEP.

## Instalação

Instale as dependências do projeto:

```sh
pnpm install
```

## Uso

Inicie o servidor de desenvolvimento (com recarregamento automático):

```sh
pnpm dev
```

Compile o site e inicie-o em modo de produção:

```sh
pnpm build
pnpm start
```

### Scripts

| Script | Descrição |
| --- | --- |
| `pnpm dev` | Inicia o servidor de desenvolvimento do Next.js |
| `pnpm build` | Compila a aplicação para produção |
| `pnpm start` | Inicia o servidor de produção a partir do build |
| `pnpm lint` | Executa o ESLint e o cspell em todo o repositório |
| `pnpm lint:fix` | Executa o ESLint com `--fix` (não executa o cspell) |
| `pnpm tsc` | Gera os tipos das rotas e verifica os tipos do projeto sem gerar arquivos |

## Navegadores suportados

Os navegadores suportados estão listados no campo `browserslist` do `package.json` (Chrome e Edge 111+, Firefox 114+, Safari e iOS 16.4+).

## Deploy

O site é publicado na [Vercel](https://vercel.com/), que detecta automaticamente o framework Next.js e instala as dependências com pnpm por causa do `pnpm-lock.yaml`. Os cabeçalhos de segurança, incluindo uma Content Security Policy que só permite o próprio site e a API do ViaCEP, estão definidos em [`next.config.ts`](next.config.ts). Se o site passar a usar outro serviço externo, adicione a origem dele na diretiva correspondente (por exemplo `connect-src`).

## Estrutura do projeto

```text
src/app/
├── components/         FreightForm (o formulário do pedido) e ProductRow (um grupo de campos de produto)
├── fulfilled/          A rota de resultado: page.tsx, o server component FulfilledResult e o cálculo do frete
├── helpers/            Configuração da máscara de CEP, o cliente do ViaCEP e os validadores do formulário
├── data.ts             Cidades, produtos, preços e dimensões do caminhão/caixa
├── types.ts            Declarações de tipos
├── layout.tsx          Layout raiz, estilos globais e metadados
├── page.tsx            Página do formulário do pedido
└── globals.css         Tailwind CSS (configuração CSS-first, classes de componente para o formulário)
public/                 Imagens e o web manifest, servidos como estão
.github/                Capturas de tela usadas neste README
next.config.ts          Configuração do Next.js, incluindo os cabeçalhos de segurança
```

## Licença

[ISC](LICENSE.md) © 2022 Kayo Souza
