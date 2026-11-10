export type LetterSizes = "PP" | "P" | "M" | "G" | "GG" | "XGG"
export type CepStructure = `${string}-${string}`

export interface ICity {
	id: number
	cep: CepStructure | CepStructure[]
	name: string
	toll?: {
		price: number
	}
	distance: number
	/** Mask to use in imaskjs */
	imaskConfig?: {
		mask: string
		blocks?: {
			[block: string]: {
				to?: number
				mask?: any
				enum?: any[]
				from?: number
			}
		}
	}
}

export interface IProduct {
	id: number
	name: string
	price: number
	sizeType: "letter" | "number"
}

export type ExtendedProduct = IProduct & {
	quantity: number
	productSize: string
}

type BasicDimensions = {
	/** Width in centimeters */
	width: number
	/** Height in centimeters */
	height: number
}

export type Dimensions<T extends boolean = false> = T extends true ? BasicDimensions & {
	/** Length in centimeters */
	length: number
	/** Cubic space (cm³) */
	readonly cubicSpace: number
} : BasicDimensions

export interface IData {
	/** Truck information */
	truck: {
		/** Truck capacity in kilograms */
		capacity: number
		/** Truck dimensions in centimeters */
		dimensions: Dimensions<true>
		/** Price in cents per ton */
		pricePerTon: number
	}
	/** Data of the available cities */
	cities: ICity[]
	/** Data of the available products for sale */
	products: IProduct[]
	/** Box default configuration for custom sizes */
	boxDefault: {
		/** Max quantity a box can fit */
		quantity: number
		/** Box dimensions in centimeters */
		dimensions: Dimensions<true>
	}
	cubageFactor: number
	/** Price in cents per kilometer */
	freightPrice: number
	productsSizes: {
		letters: {
			[size in LetterSizes]: Dimensions
		}
		numbers: {
			[size: number]: Dimensions
		}
		customSizePrice: number
	}
	freightMinimumPrice: number
}
