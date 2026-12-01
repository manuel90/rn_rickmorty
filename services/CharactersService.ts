import { ApiResponse, Character, CharacterFilter, Info } from "rickmortyapi"
import { baseUrlEndpoint } from "@/constants"

export default class CharactersService {
	
	/**
	 * Request the characters to the API
	 * @param filter 
	 * @returns 
	 */
	async getCharacters(filter: CharacterFilter = {}): Promise<ApiResponse<Info<Character[]>>> {
		const params = new URLSearchParams()
		Object.entries(filter).forEach(([key, value]) => {
			if (value !== undefined && value !== null && value !== '') {
				params.append(key, String(value))
			}
		})
		const query = params.toString()
		const url = `${baseUrlEndpoint}/api/character/${query ? `?${query}` : ''}`
		const response = await fetch(url)
		if (response.ok) {
			return {
				data: await response.json(),
				status: response.status,
				statusMessage: response.statusText,
			}
		}
		return {
			data: {},
			status: response.status,
			statusMessage: response.statusText,
		}
	}
	
}
