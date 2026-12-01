import { createContext } from "react";


const initialValue = {
	filterCharacters: 'all',
	setFilterCharacters: (_filterValue: string) => {},

	filterSpecie: 'all',
	setFilterSpecie: (_filterValue: string) => {},

	isFavorite: (_characterId: number): boolean => false,
	addFavorite: (_characterId: number) => {},
	removeFavorite: (_characterId: number) => {},

	textSearch: '',
	setTextSearch: (_text: string) => {},
}

export default createContext(initialValue)
