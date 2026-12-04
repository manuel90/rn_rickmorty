//React
import { useCallback, useContext, useEffect, useRef, useState } from "react"

//RN components
import { Animated, Image, StyleSheet, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"

//Constants
import { Colors, Radius } from "@/constants"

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

//Assets
const appIcon = require("@/assets/images/app-icon.png")


export default function HomeScreen() {
  const [characters, setCharacters] = useState<Character[]>([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(2)
  const [isLoading, setIsLoading] = useState(false)
  const [titleHeight, setTitleHeight] = useState(64)
  const [searchHeight, setSearchHeight] = useState(68)
  const isLoadingRef = useRef(false)
  const scrollY = useRef(new Animated.Value(0)).current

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

  const clampedTitleHeight = Math.max(titleHeight, 1)
  const searchTranslateY = scrollY.interpolate({
    inputRange: [0, clampedTitleHeight],
    outputRange: [titleHeight, 0],
    extrapolateLeft: 'extend',
    extrapolateRight: 'clamp',
  })

  return (
    <ThemedView style={tw`flex-1`}>
      <SafeAreaView style={tw`flex-1`}>
        <View style={tw`flex-1`}>
          <Animated.ScrollView
            testID="homeScrollView"
            keyboardShouldPersistTaps="handled"
            scrollEventThrottle={16}
            onScroll={Animated.event(
              [{ nativeEvent: { contentOffset: { y: scrollY } } }],
              { useNativeDriver: true },
            )}
          >
            <View
              style={styles.titleContainer}
              onLayout={(event) => {
                setTitleHeight(event.nativeEvent.layout.height)
              }}
            >
              <Image
                testID="appIcon"
                source={appIcon}
                style={styles.appIcon}
              />
              <ThemedText testID="mainTitle" style={styles.mainTitle} type="title">Rick and Morty</ThemedText>
            </View>
            <View style={{ height: searchHeight }} />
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
          </Animated.ScrollView>
          <Animated.View
            testID="stickySearchContainer"
            onLayout={(event) => {
              setSearchHeight(event.nativeEvent.layout.height)
            }}
            style={[
              styles.stickySearchContainer,
              { transform: [{ translateY: searchTranslateY }] },
            ]}
          >
            <SearchList />
          </Animated.View>
        </View>
      </SafeAreaView>
    </ThemedView>
  );
}
const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 12,
  },
  appIcon: {
    width: 36,
    height: 36,
    borderRadius: Radius.base,
    marginRight: 10,
  },
  mainTitle: {
    flexShrink: 1,
  },
  stickySearchContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    backgroundColor: Colors.mainBackground,
    paddingTop: 8,
  },
})
