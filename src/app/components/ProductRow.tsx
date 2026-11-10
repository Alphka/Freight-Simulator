"use client"

import type { ChangeEvent } from "react"
import { clearValidity, displayErrorNow, requiredFieldMessage, setValidity, wireCustomValidityReset } from "../helpers/validation"
import { useEffect, useId, useRef, useState } from "react"
import Data from "../data"

function ProductRow(){
	const sizeRef = useRef<HTMLInputElement>(null)
	const id = useId()

	const [productId, setProductId] = useState(Data.products[0].id)

	const product = Data.products.find((candidate) => candidate.id === productId)!
	const { sizeType } = product
	const { letters, numbers } = Data.productsSizes
	const sizes = Object.keys(sizeType === "letter" ? letters : numbers)

	useEffect(() => wireCustomValidityReset(sizeRef.current!), [])

	function validateSize(currentSizeType: typeof sizeType){
		const sizeElement = sizeRef.current!

		sizeElement.value = sizeElement.value.trim()

		const { value } = sizeElement

		if(!value) return displayErrorNow(sizeElement, requiredFieldMessage)

		if(!Object.keys(letters).includes(value.toUpperCase()) && !Object.keys(numbers).includes(value)){
			displayErrorNow(sizeElement, "Insira um tamanho válido")
			return setValidity(sizeElement, false)
		}

		const valid = currentSizeType === "number" ? /^\d+$/.test(value) : /^[a-z]+$/i.test(value)

		setValidity(sizeElement, valid)

		if(!valid) displayErrorNow(sizeElement, "Tamanho inválido para o produto")
	}

	function handleProductChange(event: ChangeEvent<HTMLSelectElement>){
		const newProduct = Data.products.find((candidate) => candidate.id === Number(event.target.value))!
		const sizeElement = sizeRef.current!

		setProductId(newProduct.id)
		sizeElement.setCustomValidity("")

		if(sizeElement.value.trim()) validateSize(newProduct.sizeType)
		else clearValidity(sizeElement)
	}

	function handleSizeChange(){
		validateSize(sizeType)
	}

	return (
		<div className="grid grid-cols-12 gap-3">
			<div className="col-span-12 md:col-span-6">
				<label className="form-label" htmlFor={`${id}-product`}>Produto</label>
				<select
					className="form-input"
					id={`${id}-product`}
					name="product"
					required
					onChange={handleProductChange}
				>
					{Data.products.map(({ id: productOptionId, name }) => (
						<option key={productOptionId} value={productOptionId}>{name}</option>
					))}
				</select>
			</div>
			<div className="col-span-7 md:col-span-3">
				<label className="form-label" htmlFor={`${id}-size`}>Tamanho</label>
				<input
					type="text"
					className="form-input"
					id={`${id}-size`}
					name="productSize"
					list={`${id}-sizes`}
					pattern={sizes.join("|")}
					autoComplete="off"
					required
					onChange={handleSizeChange}
					ref={sizeRef}
				/>
				<datalist id={`${id}-sizes`}>
					{sizes.map((size) => <option key={size} value={size} />)}
				</datalist>
			</div>
			<div className="col-span-5 md:col-span-3">
				<label className="form-label" htmlFor={`${id}-quantity`}>Quantidade</label>
				<input
					type="number"
					className="form-input"
					id={`${id}-quantity`}
					name="quantity"
					min={1}
					autoComplete="off"
					required
				/>
			</div>
		</div>
	)
}

export default ProductRow
