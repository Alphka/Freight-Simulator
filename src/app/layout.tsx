import type { Metadata, Viewport } from "next"
import type { ReactNode } from "react"
import "./globals.css"

export const metadata: Metadata = {
	metadataBase: new URL("https://freight-simulator.vercel.app"),
	title: "Simulação de Frete » Alphka",
	description: "Um simulador de fretes da empresa Alphka, criada como requisito da disciplina Gestão de Documentos da Qualidade",
	authors: [{ name: "Alphka" }],
	keywords: ["frete", "entrega", "Alphka", "simulação", "senai", "qualidade"],
	manifest: "/site.webmanifest",
	icons: {
		icon: [
			{ url: "/images/favicon.ico" },
			{ url: "/images/favicon-16x16.png", sizes: "16x16", type: "image/png" },
			{ url: "/images/favicon-32x32.png", sizes: "32x32", type: "image/png" }
		],
		apple: "/images/apple-touch-icon.png"
	},
	openGraph: {
		title: "Simulação de Fretes - Alphka",
		description: "Simulador de fretes da empresa Alphka",
		images: [{ url: "/images/truck_logo_squared.png", alt: "Uma imagem com um caminhão representando a logo da empresa" }],
		type: "website",
		locale: "pt_BR"
	}
}

export const viewport: Viewport = {
	width: "device-width",
	initialScale: 1,
	themeColor: "#5271FF",
	colorScheme: "light"
}

export default function RootLayout({ children }: { children: ReactNode }){
	return (
		<html lang="pt-BR">
			<body>
				{children}
			</body>
		</html>
	)
}
