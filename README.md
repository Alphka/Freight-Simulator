# Freight Simulator

**English** | [Português (Brasil)](README.pt-BR.md)

<div align="center">
	<a href="https://github.com/Alphka/Freight-Simulator">
		<img src="public/images/truck_logo_squared.png" alt="Alphka company logo" height="140">
	</a>
	<h5>
		Website prototype that calculates freight prices, requested by SENAI
		<br>
		Created for the fictitious company Alphka
	</h5>
</div>

<br>

<p align="center">
	<a href="https://github.com/Alphka/Freight-Simulator/actions/workflows/ci.yml">
		<img alt="Build" src="https://img.shields.io/github/actions/workflow/status/Alphka/Freight-Simulator/ci.yml?branch=main&style=for-the-badge&label=Build">
	</a>
	<a href="LICENSE.md">
		<img alt="License: ISC" src="https://img.shields.io/badge/License-ISC-5271FF?style=for-the-badge">
	</a>
	<img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white">
	<img alt="Next.js" src="https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white">
	<img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white">
</p>

## Description

A Next.js (App Router) website that simulates the freight price of an order for the fictitious company Alphka. It was built as a prototype requested by SENAI (a course assignment). The interface is in Brazilian Portuguese.

## How it works

![Screenshot of the order form](.github/screenshot-form.png)

On the home page, the user provides some personal data for identification, the data of the desired products and the destination address of the delivery.

![Screenshot of the freight result page](.github/screenshot-result.png)

After the form is submitted, the site calculates the freight price using the product information, the distance between the origin and the delivery destination, among other data. The form is sent with the `GET` method to `/fulfilled`, a server component that reads the values from the URL's search params; there is no backend or database.

## Features

- Order form with several products (shirt, pants, dress and jacket), each with its size and quantity.
- Selection of the destination city among the ones registered in the project (Montes Claros, Mirabela, Bocaiúva and São Francisco).
- Form validation, including the postal code (CEP) of the chosen city. For Montes Claros, the CEP is looked up in the [ViaCEP](https://viacep.com.br) API.
- Result page with the address, the products, the freight breakdown and the total price.

## Freight calculation

- Distance cost: `Cost per kilometer × Distance`
- Insurance cost: `30% × Products price`
- Toll cost (if any): `Toll price × Number of trucks`
- Cubage cost: `Volume / Cubage factor × Price per ton`

The final freight price is the sum of all the previous costs and the minimum service price. When the cubic space of the order exceeds the truck's, the number of trucks is increased and the service price and the toll are multiplied by it. The total shown is the products price plus the freight.

## Tech stack

- [Next.js](https://nextjs.org/) (App Router, with Cache Components and Partial Prerendering)
- [React](https://react.dev/) 19
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/) v4 (CSS-first config)
- [IMask](https://imask.js.org/) for input masks
- [pnpm](https://pnpm.io/) as the package manager

## Requirements

- [Node.js](https://nodejs.org/) `22.18.0` or later. The CI workflow builds the project on the latest release of Node.js 22, 24 and 26.
- [pnpm](https://pnpm.io/) `12`
- Internet access when using the CEP lookup, since it calls the ViaCEP API.

## Installation

Install the project dependencies:

```sh
pnpm install
```

## Usage

Start the development server (with hot reload):

```sh
pnpm dev
```

Build the site and start it in production mode:

```sh
pnpm build
pnpm start
```

### Scripts

| Script | Description |
| --- | --- |
| `pnpm dev` | Starts the Next.js development server |
| `pnpm build` | Builds the app for production |
| `pnpm start` | Starts the production server from the build output |
| `pnpm lint` | Runs ESLint and cspell over the whole repo |
| `pnpm lint:fix` | Runs ESLint with `--fix` (does not run cspell) |
| `pnpm tsc` | Generates the route types and type-checks the project without emitting files |

## Browser support

The supported browsers are listed in the `browserslist` field of `package.json` (Chrome and Edge 111+, Firefox 114+, Safari and iOS 16.4+).

## Deployment

The site is deployed on [Vercel](https://vercel.com/), which auto-detects the Next.js framework and installs the dependencies with pnpm because of `pnpm-lock.yaml`. Security headers, including a Content Security Policy that only allows the site itself and the ViaCEP API, are set in [`next.config.ts`](next.config.ts). If the site starts to use another external service, add its origin to the matching directive (for example `connect-src`).

## Project structure

```text
src/app/
├── components/         FreightForm (the order form) and ProductRow (one product fieldset)
├── fulfilled/          The result route: page.tsx, the FulfilledResult server component and the freight calculation
├── helpers/            CEP mask configuration, the ViaCEP client and form validation helpers
├── data.ts             Cities, products, prices and truck/box dimensions
├── types.ts            Type declarations
├── layout.tsx          Root layout, global styles and metadata
├── page.tsx            The order form page
└── globals.css         Tailwind CSS (CSS-first config, component classes for the form)
public/                 Images and the web manifest, served as-is
.github/                Screenshots used in this README
next.config.ts          Next.js configuration, including the security headers
```

## License

[ISC](LICENSE.md) © 2022 Kayo Souza
