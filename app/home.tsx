//React
import { useCallback, useContext, useEffect, useRef, useState } from "react"

//RN components
import { ScrollView, StyleSheet } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"

//RickMorty API
import { type Character, CharacterFilter } from "rickmortyapi"

//Components
import ListCharacters from "@/components/ListCharacters"
import ThemedView from "@/components/ThemedView"
import ThemedText from "@/components/ThemedText"
import SearchList from "@/components/SearchList"
import ThemedOutlineButton from "@/components/ThemedOutlineButton"

//Services
import { myCharactersService } from "@/services"

//Tailwind
import tw from "twrnc"

//Context
import AppContext from "@/contexts"


export default function HomeScreen() {
  const [characters, setCharacters] = useState<Character[]>([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(2)
  const [isLoading, setIsLoading] = useState(false)
  const isLoadingRef = useRef(false)

  const {
    textSearch,
  } = useContext(AppContext)

  /**
   * This function loads the characters.
   * @param paged
   * @param searchQuery
   * @returns
   */
  const loadCharacters = useCallback(async (paged = 1, searchQuery = '') => {
    try {
      if (isLoadingRef.current) {
        return
      }
      isLoadingRef.current = true
      setIsLoading(true)
      const filter: CharacterFilter = { page: paged }
      if (searchQuery) {
        filter.name = searchQuery
      }

      const resultJson = await myCharactersService.getCharacters(filter)

      setTotalPages(resultJson.data.info?.pages ? resultJson.data.info.pages : 0)
      setCharacters(prev => (
        resultJson.data.results
          ? (paged === 1 ? resultJson.data.results : [...prev, ...resultJson.data.results])
          : []
      ))
    } catch {
      setTotalPages(0)
      setCharacters([])
    } finally {
      isLoadingRef.current = false
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadCharacters(page, textSearch)
  }, [page, textSearch, loadCharacters])

  useEffect(() => {
    setPage(1)
  }, [textSearch])

  return (
    <ThemedView style={tw`flex-1`}>
      <SafeAreaView>
        <ScrollView>
          <ThemedText testID="mainTitle" style={styles.mainTitle} type="title">Rick and Morty list</ThemedText>
          <SearchList />
          <ListCharacters
            isLoading={isLoading}
            showLoadingAtEnd={true}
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
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}
const styles = StyleSheet.create({
  mainTitle: {
    marginVertical: 20,
  },
})
