//React
import { useCallback, useContext, useEffect, useRef, useState } from "react"

//RN components
import { ScrollView, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"

//Components
import ThemedView from "@/components/ThemedView"
import ThemedOutlineButton from "@/components/ThemedOutlineButton"
import ListCharacters from "@/components/ListCharacters"

//Services
import { myCharactersService } from "@/services"

//RickMorty API
import { type Info, type Character, type CharacterFilter } from "rickmortyapi"

//Tailwind
import tw from "twrnc"

//Context
import AppContext from "@/contexts"


export default function AdvancedSearch() {
	const {
		textSearch,
		filterSpecie,
		filterCharacters,
		isFavorite,
	} = useContext(AppContext)

	const [isLoading, setIsLoading] = useState(false)
	const [page, setPage] = useState(1)
	const [totalPages, setTotalPages] = useState(2)
	const [characters, setCharacters] = useState<Character[]>([])
	const isLoadingRef = useRef(false)

	/**
	 * This function is used to apply the filter by specie and starred
	 * @param listCharacters
	 * @returns
	 */
	const applyFilter = useCallback((listCharacters: Character[]) => {
		const newResults = listCharacters.filter((itemCharacter: Character) => {
			let condition = true
			if (filterSpecie !== 'all') {
				if (filterSpecie === 'human') {
					condition = condition && itemCharacter.species === 'Human'
				} else {
					condition = condition && itemCharacter.species !== 'Human'
				}
			}

			if (filterCharacters !== 'all') {
				if (filterCharacters === 'starred') {
					condition = condition && isFavorite(itemCharacter.id)
				} else {
					condition = condition && !isFavorite(itemCharacter.id)
				}
			}
			return condition
		})

		const newPaginationData: Info<Character[]> = {
			info: {
				count: newResults.length,
				pages: 1,
				next: null,
				prev: null,
			},
			results: newResults,
		}
		return newPaginationData
	}, [filterSpecie, filterCharacters, isFavorite])

	/**
	 * This function loads the characters.
	 * @param paged
	 * @returns
	 */
	const loadCharacters = useCallback(async (paged = 1) => {
		try {
			if (isLoadingRef.current) {
				return
			}
			isLoadingRef.current = true
			setIsLoading(true)

			const filter: CharacterFilter = {
				page: paged,
			}

			if (textSearch) {
				filter.name = textSearch
			}

			if (filterSpecie === 'human') {
				filter.species = filterSpecie
			}

			const resultJson = await myCharactersService.getCharacters(filter)
			const resultData: Info<Character[]> = resultJson.data

			setTotalPages(resultData.info?.pages ? resultData.info.pages : 0)

			if ((filterSpecie === 'all' && filterCharacters === 'all') || (filterSpecie === 'human' && filterCharacters === 'all')) {
				setCharacters(prev => (resultData.results ? (paged === 1 ? resultData.results : [...prev, ...resultData.results]) : []))
			} else {
				/**
				 * TODO: Implement a best solution to filter all the results paginated.
				 *       await myRickMortyApiService.startLoadAllCharacters()
				 */
				const resultPagination = applyFilter(resultData.results ? resultData.results : [])
				setCharacters(prev => (resultPagination.results ? (paged === 1 ? resultPagination.results : [...prev, ...resultPagination.results]) : []))
			}
		} catch {
			setCharacters([])
		} finally {
			isLoadingRef.current = false
			setIsLoading(false)
		}
	}, [textSearch, filterSpecie, filterCharacters, applyFilter])

	useEffect(() => {
		setPage(1)
	}, [textSearch, filterSpecie, filterCharacters])

	useEffect(() => {
		loadCharacters(page)
	}, [page, loadCharacters])

	return (
		<ThemedView style={tw`flex-1`}>
			<ScrollView>
				<SafeAreaView>
					<View>
						<ListCharacters
							showResults={true}
							isLoading={isLoading}
							characters={characters}
						/>
						{
							(page < totalPages && characters.length > 0 && !isLoading) && (
								<ThemedOutlineButton
									onPress={() => {
										setPage(page + 1)
									}}
									text="Load more"
								/>
							)
						}
					</View>
				</SafeAreaView>
			</ScrollView>
		</ThemedView>
	);
}
