import type { ExtendedProduct } from "../types"
import Data from "../data"

export interface IFreightResult {
	address: {
		country: string
		state: string
		city: string
		zip: string
		district: string
		street: string
		houseNumber: string
		complement: string
	}
	products: ExtendedProduct[]
	tollPrice: number
	cubagePrice: number
	freightPrice: number
	distancePrice: number
	productsPrice: number
	insurancePrice: number
}

type SearchParams = Record<string, string | string[] | undefined>

function getParam(searchParams: SearchParams, key: string){
	const value = searchParams[key]
	return Array.isArray(value) ? value[0] : value
}

function getAllParams(searchParams: SearchParams, key: string){
	const value = searchParams[key]
	if(value === undefined) return []
	return Array.isArray(value) ? value : [value]
}

/** @param price Price in cents */
export function formatCurrency(price: number){
	const currencyFormatter = new Intl.NumberFormat("pt-BR", {
		style: "currency",
		currency: "BRL"
	})

	// Remove the non-breaking space between the symbol and the value
	return currencyFormatter.format(price / 100).replace(" ", "")
}

function getProducts(searchParams: SearchParams): ExtendedProduct[]{
	const productParams = getAllParams(searchParams, "product")
	const sizeParams = getAllParams(searchParams, "productSize")
	const quantityParams = getAllParams(searchParams, "quantity")

	if(productParams.length !== sizeParams.length || productParams.length !== quantityParams.length){
		throw new Error("Invalid length sizes")
	}

	return productParams.map((productId, i) => {
		const productSize = sizeParams[i]
		const quantity = Number(quantityParams[i])
		const product = Data.products.find(({ id }) => id === Number(productId))

		if(!product) throw new Error(`Invalid product id: ${productId}`)

		return {
			...product,
			price: product.price * quantity,
			productSize,
			quantity
		}
	})
}

function calculateFreight(products: ExtendedProduct[], productsPrice: number, selectedCity: (typeof Data)["cities"][number]){
	const { freightPrice, freightMinimumPrice } = Data
	const { toll, distance } = selectedCity
	const distancePrice = freightPrice * distance / 1000
	const insurancePrice = 0.3 * productsPrice

	let tollPrice = toll?.price ?? 0
	let servicePrice = freightMinimumPrice

	const getCubicWeightTax = () => {
		const { pricePerTon, dimensions: { cubicSpace: truckCubicSpace } } = Data.truck

		let cubicSpace = 0; let cubicWeight = 0

		for(const { sizeType, quantity, productSize } of products){
			const { letters, numbers } = Data.productsSizes
			const size = sizeType === "letter" ? productSize : Number(productSize)

			let dimensions: { width: number; height: number }

			if(typeof size === "string" && size in letters) dimensions = letters[size as keyof typeof letters]
			else if(typeof size === "number" && size in numbers) dimensions = numbers[size]
			else throw new Error("Invalid size")

			const volume = dimensions.width * dimensions.height

			cubicSpace += volume
			cubicWeight += volume / Data.cubageFactor * quantity
		}

		// If it takes more than one truck
		if(cubicSpace > truckCubicSpace){
			const quantity = Math.ceil(cubicSpace / truckCubicSpace)
			servicePrice *= quantity
			tollPrice *= quantity
		}

		// (kg/m³) * (BRL/kg) = BRL
		return cubicWeight * pricePerTon / 1000
	}

	const cubagePrice = getCubicWeightTax()

	return {
		distancePrice,
		insurancePrice,
		tollPrice,
		cubagePrice,
		freightPrice: servicePrice + tollPrice + insurancePrice + distancePrice + cubagePrice
	}
}

export function getFreightResult(searchParams: SearchParams): IFreightResult{
	const cityId = getParam(searchParams, "city")
	const selectedCity = Data.cities.find(({ id }) => id === Number(cityId))

	if(!selectedCity) throw new Error(`Invalid city id: ${cityId}`)

	const products = getProducts(searchParams)
	const productsPrice = products.reduce((total, { price }) => total + price, 0)
	const freight = calculateFreight(products, productsPrice, selectedCity)

	return {
		address: {
			country: getParam(searchParams, "country") ?? "",
			state: getParam(searchParams, "state") ?? "",
			city: selectedCity.name,
			zip: getParam(searchParams, "zip") ?? "",
			district: getParam(searchParams, "district") ?? "",
			street: getParam(searchParams, "street") ?? "",
			houseNumber: getParam(searchParams, "houseNumber") ?? "",
			complement: getParam(searchParams, "complement") ?? ""
		},
		products,
		productsPrice,
		...freight
	}
}
