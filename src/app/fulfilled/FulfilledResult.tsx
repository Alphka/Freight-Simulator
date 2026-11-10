import { formatCurrency, getFreightResult } from "./calculateFreight"
import { notFound } from "next/navigation"

export interface IFulfilledResultProps {
	searchParams: Promise<Record<string, string | string[] | undefined>>
}

async function FulfilledResult({ searchParams }: IFulfilledResultProps){
	let result: ReturnType<typeof getFreightResult>

	try{
		result = getFreightResult(await searchParams)
	}catch(error){
		console.error(error)
		notFound()
	}

	const { address, products, productsPrice, distancePrice, insurancePrice, tollPrice, cubagePrice, freightPrice } = result

	const freightRows = [
		["Custo por distância", distancePrice],
		["Custo pelo seguro", insurancePrice],
		["Custo pelo pedágio", tollPrice],
		["Cubagem", cubagePrice],
		["Total", freightPrice]
	] as const

	return (
		<div className="flex flex-col gap-6">
			<div className="table-responsive">
				<table className="data-table">
					<thead>
						<tr>
							<th scope="col" colSpan={2} className="font-semibold">Endereço</th>
						</tr>
					</thead>
					<tbody>
						<tr>
							<th scope="row" className="text-slate-500 font-normal">País</th>
							<td>{address.country}</td>
						</tr>
						<tr>
							<th scope="row" className="text-slate-500 font-normal">Estado</th>
							<td>{address.state}</td>
						</tr>
						<tr>
							<th scope="row" className="text-slate-500 font-normal">Cidade</th>
							<td>{address.city}</td>
						</tr>
						<tr>
							<th scope="row" className="text-slate-500 font-normal">CEP</th>
							<td>{address.zip}</td>
						</tr>
						<tr>
							<th scope="row" className="text-slate-500 font-normal">Bairro</th>
							<td>{address.district}</td>
						</tr>
						<tr>
							<th scope="row" className="text-slate-500 font-normal">Rua</th>
							<td>{address.street}</td>
						</tr>
						<tr>
							<th scope="row" className="text-slate-500 font-normal">Número</th>
							<td>{address.houseNumber}</td>
						</tr>
						<tr>
							<th scope="row" className="text-slate-500 font-normal">Complemento</th>
							<td>{address.complement}</td>
						</tr>
					</tbody>
				</table>
			</div>

			<div className="table-responsive">
				<table className="data-table">
					<thead>
						<tr>
							<th scope="col" colSpan={5} className="font-semibold">Produtos</th>
						</tr>
						<tr>
							<th scope="col" />
							<th scope="col">Nome</th>
							<th scope="col">Tamanho</th>
							<th scope="col">Quantidade</th>
							<th scope="col">Preço</th>
						</tr>
					</thead>
					<tbody>
						{products.map((product, index) => (
							<tr key={index}>
								<th scope="row" className="text-slate-500 font-normal">{index + 1}</th>
								<td>{product.name}</td>
								<td>{product.productSize}</td>
								<td>{product.quantity}</td>
								<td>{formatCurrency(product.price)}</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>

			<div className="mx-auto table-responsive md:w-2/3">
				<table className="data-table">
					<thead>
						<tr>
							<th scope="col" colSpan={3} className="font-semibold">Tabela de preços</th>
						</tr>
					</thead>
					<tbody>
						<tr>
							<th scope="row" className="text-slate-500 font-normal">Preço dos produtos:</th>
							<td className="text-right" colSpan={2}>{formatCurrency(productsPrice)}</td>
						</tr>
						{freightRows.map(([label, price], index) => (
							<tr key={label}>
								{index === 0 && <th scope="row" rowSpan={freightRows.length} className="text-slate-500 font-normal">Frete</th>}
								<th className="text-slate-500 font-normal text-right" scope="row">{label}: </th>
								<td className="text-right">{formatCurrency(price)}</td>
							</tr>
						))}
						<tr>
							<th scope="row" className="text-slate-500 font-normal">Preço total:</th>
							<td className="text-right" colSpan={2}>{formatCurrency(productsPrice + freightPrice)}</td>
						</tr>
					</tbody>
				</table>
			</div>
		</div>
	)
}

export default FulfilledResult
