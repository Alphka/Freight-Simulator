import type { FactoryOpts } from "imask"
import type { ICity } from "../types"
import IMask from "imask"

export function getCepMaskOptions({ imaskConfig }: ICity){
	if(!imaskConfig) return { mask: "00000-000", lazy: true } as FactoryOpts

	const blocks = imaskConfig.blocks && Object.fromEntries(Object.entries(imaskConfig.blocks).map(([name, block]) => {
		if(block.mask) return [name, block]
		if(block.enum) return [name, { ...block, mask: IMask.MaskedEnum }]
		if(block.from !== undefined || block.to !== undefined) return [name, { ...block, mask: IMask.MaskedRange }]
		return [name, block]
	}))

	return { lazy: false, ...imaskConfig, blocks } as FactoryOpts
}
