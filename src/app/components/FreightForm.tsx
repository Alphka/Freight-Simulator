"use client"

import type { FactoryOpts, InputMask } from "imask"
import type { ChangeEvent } from "react"
import type { ICity } from "../types"
import {
	isValidIgnoringCustomError,
	wireCustomValidityReset,
	registerDeferredError,
	requiredFieldMessage,
	autofillSelector,
	displayErrorNow,
	clearValidity,
	setValidity,
	CepError
} from "../helpers/validation"
import { useEffect, useId, useRef, useState } from "react"
import { getCepMaskOptions } from "../helpers/cepMask"
import { fetchCep } from "../helpers/fetchCep"
import ProductRow from "./ProductRow"
import Image from "next/image"
import IMask from "imask"
import Data from "../data"

function getCity(id: number): ICity{
	return Data.cities.find((city) => city.id === id) ?? Data.cities[0]
}

function changeCepPattern(cep: HTMLInputElement, cepMask: InputMask<FactoryOpts>, ceps: ICity["cep"]){
	if(Array.isArray(ceps)){
		if(ceps.length === 1){
			const [uniqueCep] = ceps

			cep.pattern = uniqueCep
			cepMask.value = uniqueCep
			cep.dispatchEvent(new Event("change"))
		}else cep.pattern = ceps.join("|")
	}else cep.pattern = ceps.replace(/x/gi, "\\d")
}

function FreightForm(){
	const houseNumberId = useId()
	const complementId = useId()
	const districtId = useId()
	const streetId = useId()
	const emailId = useId()
	const termsId = useId()
	const cityId = useId()
	const nameId = useId()
	const cepId = useId()

	const [selectedCityId, setSelectedCityId] = useState(Data.cities[0].id)
	const [productKeys, setProductKeys] = useState<number[]>([0])
	const nextProductKey = useRef(1)

	const houseNumberRef = useRef<HTMLInputElement>(null)
	const complementRef = useRef<HTMLInputElement>(null)
	const districtRef = useRef<HTMLInputElement>(null)
	const streetRef = useRef<HTMLInputElement>(null)
	const emailRef = useRef<HTMLInputElement>(null)
	const cityRef = useRef<HTMLSelectElement>(null)
	const nameRef = useRef<HTMLInputElement>(null)
	const cepRef = useRef<HTMLInputElement>(null)

	const showEmailErrorRef = useRef(false)
	const showCepErrorRef = useRef(false)
	const cepRequestRef = useRef<AbortController | null>(null)
	const cepMaskRef = useRef<InputMask<FactoryOpts> | null>(null)

	// Name: a full name has at least two words
	useEffect(() => {
		const name = nameRef.current!

		registerDeferredError(name, "Insira um nome válido")

		const onChange = () => {
			const { validity } = name
			const value = name.value.trim()

			if(validity.valid){
				if(value.includes(" ")) setValidity(name, true)
				else name.dispatchEvent(new Event("invalid"))
			}else setValidity(name, false)
		}

		name.addEventListener("change", onChange)

		return () => name.removeEventListener("change", onChange)
	}, [])

	// Email: progressively validate once the user starts typing an "@"
	useEffect(() => {
		const email = emailRef.current!

		registerDeferredError(email, "Insira um email válido")

		const onInput = () => {
			if(!showEmailErrorRef.current && email.value.includes("@")) showEmailErrorRef.current = true
			if(showEmailErrorRef.current) setValidity(email, email.validity.valid)
		}

		const onChange = () => {
			showEmailErrorRef.current = true
			setValidity(email, email.validity.valid)
		}

		email.addEventListener("input", onInput)
		email.addEventListener("change", onChange)

		return () => {
			email.removeEventListener("input", onInput)
			email.removeEventListener("change", onChange)
		}
	}, [])

	// Street: split the autofilled "name, number complement" value into its own fields
	useEffect(() => {
		const street = streetRef.current!
		const houseNumber = houseNumberRef.current!
		const complement = complementRef.current!
		const houseNumberMask = IMask(houseNumber, { mask: "000000" })

		const onChange = () => {
			const { value } = street

			if(!street.matches(autofillSelector) || !value.includes(",")) return

			const [streetName, data] = value.split(",", 2)
			const number = data.match(/(?<number>\d+)[ -]?(?<complement>\w)?/)?.groups

			if(!number?.number) return

			street.value = streetName.trim()
			houseNumberMask.value = number.number.trim()

			if(number.complement) complement.value = number.complement
		}

		street.addEventListener("change", onChange)

		return () => {
			street.removeEventListener("change", onChange)
			houseNumberMask.destroy()
		}
	}, [])

	// CEP: mask setup and ViaCEP lookup, tied to the selected city
	useEffect(() => {
		const cep = cepRef.current!
		const street = streetRef.current!
		const city = cityRef.current!

		const cleanupCustomValidity = wireCustomValidityReset(cep)

		cepMaskRef.current = IMask(cep, getCepMaskOptions(getCity(selectedCityId)))

		cepMaskRef.current.on("accept", () => {
			const value = cep.value.trim()

			if(!value) return clearValidity(cep)

			if(showCepErrorRef.current) setValidity(cep, isValidIgnoringCustomError(cep.validity))
			else if(value.includes("-")) showCepErrorRef.current = true
			else clearValidity(cep)
		})

		changeCepPattern(cep, cepMaskRef.current, getCity(selectedCityId).cep)

		async function validateCep(){
			const value = cep.value.trim()

			cepRequestRef.current?.abort()

			if(!value) return clearValidity(cep)
			if(!cep.validity.valid) return displayErrorNow(cep, "Insira um CEP válido")

			const selectedCity = getCity(selectedCityId)
			const { cep: cityCep, name } = selectedCity

			// Cities with a list of CEPs are already validated by the input pattern
			if(typeof cityCep !== "string") return

			const controller = new AbortController
			cepRequestRef.current = controller

			try{
				const address = await fetchCep(value, name, controller.signal)

				// * Do not overwrite what the browser autofilled
				if(!street.matches(autofillSelector) && !city.matches(autofillSelector)){
					districtRef.current!.value = address.district
					street.value = address.street
				}

				setValidity(cep, true)
			}catch(error){
				if(controller.signal.aborted) return

				if(error instanceof CepError) return displayErrorNow(cep, error.message)

				console.error(error)
				displayErrorNow(cep, "Houve um erro na pesquisa do CEP")
			}
		}

		const onChange = () => void validateCep()
		const onInvalid = () => {
			if(!cep.value.trim()) displayErrorNow(cep, requiredFieldMessage)
			showCepErrorRef.current = true
		}

		cep.addEventListener("change", onChange)
		cep.addEventListener("invalid", onInvalid)

		return () => {
			cep.removeEventListener("change", onChange)
			cep.removeEventListener("invalid", onInvalid)
			cleanupCustomValidity()
			cepMaskRef.current?.destroy()
		}
	}, [selectedCityId])

	function handleCityChange(event: ChangeEvent<HTMLSelectElement>){
		cepRequestRef.current?.abort()

		const cep = cepRef.current!

		cep.value = ""
		cep.setCustomValidity("")
		clearValidity(cep)
		showCepErrorRef.current = false

		setSelectedCityId(Number(event.target.value))
	}

	function handleAddProduct(){
		setProductKeys((keys) => [...keys, nextProductKey.current++])
	}

	return (
		<main className="min-h-screen px-4 py-8 md:py-12">
			<div className="max-w-3xl w-full mx-auto">
				<section className="bg-white p-6 rounded-xl ring-1 ring-slate-200 shadow-sm md:p-10">
					<header className="flex items-center justify-center mb-8 gap-3">
						<Image
							src="/images/truck_logo_squared.png"
							alt=""
							width={56}
							height={56}
						/>
						<h1 className="text-slate-900 text-xl font-semibold">Simulação de Frete</h1>
					</header>

					<form method="get" action="/fulfilled" className="flex flex-col gap-6">
						<input type="hidden" name="country" value="Brasil" />
						<input type="hidden" name="state" value="Minas Gerais" />

						<fieldset>
							<legend className="text-slate-900 text-lg font-medium mb-3">Dados do cliente</legend>
							<div className="grid grid-cols-12 gap-3">
								<div className="col-span-12 md:col-span-6">
									<label className="form-label" htmlFor={nameId}>Nome completo</label>
									<input
										className="form-input"
										type="text"
										id={nameId}
										autoComplete="name"
										required
										ref={nameRef}
									/>
								</div>
								<div className="col-span-12 md:col-span-6">
									<label className="form-label" htmlFor={emailId}>Email para contato</label>
									<input
										className="form-input"
										type="email"
										id={emailId}
										autoComplete="email"
										required
										ref={emailRef}
									/>
								</div>
							</div>
						</fieldset>

						<fieldset>
							<legend className="text-slate-900 text-lg font-medium mb-3">Destino da entrega</legend>
							<div className="grid grid-cols-12 gap-3">
								<div className="col-span-12 md:col-span-8">
									<label className="form-label" htmlFor={cityId}>Cidade</label>
									<select
										className="form-input"
										id={cityId}
										name="city"
										autoComplete="address-level2"
										required
										onChange={handleCityChange}
										ref={cityRef}
									>
										{Data.cities.map(({ id, name }) => (
											<option key={id} value={id}>{name}</option>
										))}
									</select>
								</div>
								<div className="col-span-12 md:col-span-4">
									<label className="form-label" htmlFor={cepId}>CEP</label>
									<input
										className="form-input"
										type="text"
										id={cepId}
										name="zip"
										inputMode="numeric"
										autoComplete="postal-code"
										required
										ref={cepRef}
									/>
								</div>
								<div className="col-span-12 md:col-span-6">
									<label className="form-label" htmlFor={districtId}>Bairro</label>
									<input
										className="form-input"
										type="text"
										id={districtId}
										name="district"
										autoComplete="address-level3"
										required
										ref={districtRef}
									/>
								</div>
								<div className="col-span-12 md:col-span-6">
									<label className="form-label" htmlFor={streetId}>Rua</label>
									<input
										className="form-input"
										type="text"
										id={streetId}
										name="street"
										autoComplete="address-line1"
										required
										ref={streetRef}
									/>
								</div>
								<div className="col-span-5 md:col-span-4">
									<label className="form-label" htmlFor={houseNumberId}>Número</label>
									<input
										className="form-input"
										type="text"
										id={houseNumberId}
										name="houseNumber"
										inputMode="numeric"
										autoComplete="address-line2"
										required
										ref={houseNumberRef}
									/>
								</div>
								<div className="col-span-7 md:col-span-8">
									<label className="form-label" htmlFor={complementId}>Complemento</label>
									<input
										className="form-input"
										type="text"
										id={complementId}
										name="complement"
										autoComplete="address-line3"
										ref={complementRef}
									/>
								</div>
							</div>
						</fieldset>

						<fieldset>
							<legend className="text-slate-900 text-lg font-medium mb-3">Dados dos produtos</legend>

							<div className="flex flex-col gap-3">
								{productKeys.map((key) => <ProductRow key={key} />)}
							</div>

							<button type="button" className="btn btn-outline-primary mt-3" onClick={handleAddProduct}>Adicionar produto</button>
						</fieldset>

						<div className="flex items-center gap-2">
							<input
								className="size-4 text-primary border-slate-300 rounded-sm focus:ring-primary"
								type="checkbox"
								id={termsId}
								required
							/>
							<label className="text-slate-700 text-sm" htmlFor={termsId}>Eu aceito os termos e condições.</label>
						</div>

						<div className="text-center">
							<button type="submit" className="btn btn-primary btn-lg px-5">Enviar</button>
						</div>
					</form>
				</section>
			</div>
		</main>
	)
}

export default FreightForm
