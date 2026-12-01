//React
import { useContext } from "react"

//RN components
import { ScrollView, View, TouchableOpacity, StyleSheet } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"

//Hooks
import { useRoute, RouteProp } from "@react-navigation/native"

//Components
import ThemedText from "@/components/ThemedText"
import ThemedView from "@/components/ThemedView"
import RoundedImage from "@/components/RoundedImage"
import ItemLabeled from "@/components/ItemLabeled"
import HeartIcon from "@/components/HeartIcon"

//Interfaces & types
import { CharacterPreview } from "@/types"
import { RootStackParamList } from "@/types/navigation"

//Tailwind
import tw from "twrnc"

//Context
import AppContext from "@/contexts"

type SingleScreenRouteProp = RouteProp<RootStackParamList, 'Single'>;

export default function Single() {
	const route = useRoute<SingleScreenRouteProp>();
	const { characterJson } = route.params;
	
	const myCharacterPreview: CharacterPreview = JSON.parse(characterJson) 
	
	const { 
		isFavorite,
		addFavorite, 
		removeFavorite, 
	} = useContext(AppContext)
	
  return (
    <ThemedView style={tw`flex-1`}>
			<ScrollView>
        <SafeAreaView>
					<View style={styles.wrapImage}>
						<RoundedImage height={100} width={100} source={{ uri: myCharacterPreview.image }} />
						<View
							style={styles.wrapHeart}
						>
							<TouchableOpacity
							style={styles.touchHeart}
								onPress={() => {
									if(isFavorite(myCharacterPreview.id)) {
										removeFavorite(myCharacterPreview.id)
									} else {
										addFavorite(myCharacterPreview.id)
									}
								}}
							>
								<HeartIcon
									style={styles.heart}
									type={ isFavorite(myCharacterPreview.id) ? 'fill' : 'empty' }
								/>
							</TouchableOpacity>
						</View>
					</View>
          <ThemedText style={styles.name}>{myCharacterPreview.name}</ThemedText>
					<ItemLabeled label="Specie" value={myCharacterPreview.species} />
					<ItemLabeled label="Status" value={myCharacterPreview.status} />
					<ItemLabeled label="Gender" value={myCharacterPreview.gender} />
        </SafeAreaView>
			</ScrollView>
    </ThemedView>
  );
}


const styles = StyleSheet.create({
	wrapImage: {
		position: 'relative',
		marginBottom: 20,
	},
	wrapHeart: {
		borderWidth: 1,
		borderStyle: 'solid',
		borderColor: '#fff',
		backgroundColor: '#fff',
		borderRadius: 17.5,
		overflow: 'hidden',
		position: 'absolute',
		bottom: 0,
		left: 70,
		height: 35,
		width: 35,
	},
	touchHeart: {
		justifyContent: 'center',
		alignItems: 'center',
		height: '100%',
		width: '100%',
	},
	heart: {},
	
	name: {
		fontSize: 30,
		lineHeight: 33,
		fontWeight: '700',
	},
})
