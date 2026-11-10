import { CepError } from "./validation"

export async function fetchCep(cep: string, cityName: string, signal: AbortSignal){
	const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`, {
		headers: { Accept: "application/json" },
		referrerPolicy: "no-referrer",
		credentials: "omit",
		cache: "force-cache",
		signal
	})

	if(!response.ok) throw new Error(`ViaCEP responded with status ${response.status}`)

	const { erro, localidade, logradouro, bairro, uf } = await response.json()

	if(erro) throw new CepError("CEP não encontrado")
	if(uf !== "MG") throw new CepError("O CEP inserido pertence a outro estado")
	if(cityName !== localidade) throw new CepError("O CEP não pertence à cidade selecionada")

	return { street: logradouro as string, district: bairro as string }
}
