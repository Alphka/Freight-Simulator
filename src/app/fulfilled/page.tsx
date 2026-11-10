import type { Metadata } from "next"
import { Suspense } from "react"
import FulfilledResult from "./FulfilledResult"
import Link from "next/link"

export const metadata: Metadata = {
	title: "Simulação concluída » Alphka",
	description: "Simulação concluída!",
	openGraph: {
		title: "Simulação concluída - Alphka",
		description: "Simulação concluída!",
		images: [{ url: "/images/truck_logo_squared.png", alt: "Uma imagem com um caminhão representando a logo da empresa" }],
		type: "website",
		locale: "pt_BR"
	}
}

export interface IFulfilledPageProps {
	searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default function FulfilledPage({ searchParams }: IFulfilledPageProps){
	return (
		<main className="min-h-screen px-4 py-8 md:py-12">
			<div className="max-w-3xl w-full mx-auto">
				<section className="bg-white p-6 rounded-xl ring-1 ring-slate-200 shadow-sm md:p-10">
					<header className="text-center mb-6">
						<h1 className="text-slate-900 text-xl font-semibold">Simulação finalizada!</h1>
						<h2 className="text-slate-500 text-base">Dados recebidos</h2>
					</header>

					<Suspense fallback={null}>
						<FulfilledResult searchParams={searchParams} />
					</Suspense>

					<div className="text-center mt-6">
						<Link className="btn btn-outline-primary" href="/">Nova simulação</Link>
					</div>
				</section>
			</div>
		</main>
	)
}
