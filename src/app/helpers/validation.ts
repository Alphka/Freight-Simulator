export const requiredFieldMessage = "Este campo é obrigatório"
export const autofillSelector = ":autofill"

/** Validity states that make the field invalid, except `customError` (which is set by this script) */
const validityErrors = [
	"badInput",
	"patternMismatch",
	"rangeOverflow",
	"rangeUnderflow",
	"stepMismatch",
	"tooLong",
	"tooShort",
	"typeMismatch",
	"valueMissing"
] as const satisfies (keyof ValidityState)[]

/** Error with a message that can be shown to the user */
export class CepError extends Error {}

export function isValidIgnoringCustomError(validity: ValidityState){
	return validityErrors.every((key) => !validity[key])
}

export function setValidity(element: HTMLElement, valid: boolean){
	element.classList.toggle("is-valid", valid)
	element.classList.toggle("is-invalid", !valid)
}

export function clearValidity(element: HTMLElement){
	element.classList.remove("is-valid", "is-invalid")
}

export function clearErrorAttributes(element: HTMLElement){
	element.removeAttribute("aria-invalid")
}

function showFieldError(element: HTMLInputElement, message = requiredFieldMessage){
	const errorMessage = element.value.trim() ? message : requiredFieldMessage

	element.setAttribute("aria-invalid", "true")
	element.setCustomValidity(errorMessage)
	setValidity(element, false)
}

/** Shows `message` on the element immediately when it is invalid */
export function displayErrorNow(element: HTMLInputElement, message = requiredFieldMessage){
	showFieldError(element, message)
}

/** Shows `message` the next time the element fails validation (on submit), then clears itself on the next interaction */
export function registerDeferredError(element: HTMLInputElement, message = requiredFieldMessage){
	const events = ["input", "change"] as const

	const clearError = () => {
		element.setCustomValidity("")
		clearErrorAttributes(element)
		clearValidity(element)

		for(const event of events) element.removeEventListener(event, clearError)
	}

	element.setCustomValidity("")
	element.addEventListener("invalid", () => {
		showFieldError(element, message)

		for(const event of events) element.addEventListener(event, clearError)
	})
}

/** Clears a `customError` left by the browser's native validation as soon as the user edits the field again */
export function wireCustomValidityReset(input: HTMLInputElement){
	const onInput = () => {
		const { validity } = input
		let { valid } = validity

		// Has errors
		if(!valid){
			// Has only a customError
			if(isValidIgnoringCustomError(validity)) valid = true
			// Remove default error message
			else input.setCustomValidity(" ")
		}

		if(valid) clearErrorAttributes(input)

		setValidity(input, valid)
	}

	const onChange = () => {
		const { validity } = input

		if(validity.customError){
			input.setCustomValidity("")
			setValidity(input, validity.valid)
		}
	}

	input.addEventListener("input", onInput)
	input.addEventListener("change", onChange)

	return () => {
		input.removeEventListener("input", onInput)
		input.removeEventListener("change", onChange)
	}
}
