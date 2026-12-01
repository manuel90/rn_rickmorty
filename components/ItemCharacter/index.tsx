//RN Hooks
import { useContext } from "react";

//RC components
import { Image, StyleSheet, TouchableOpacity, View } from "react-native";

//Navigation
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

//Components
import HeartIcon from "@/components/HeartIcon";
import ThemedText from "@/components/ThemedText";

//Interfaces & types
import { ItemCharacterProps } from "@/types";
import { RootStackParamList } from "@/types/navigation";

//Constans
import { Colors } from "@/constants";

//Tailwind
import tw from "twrnc";

//Context
import AppContext from "@/contexts";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function ItemCharacter({ character }: ItemCharacterProps) {
	const navigation = useNavigation<NavigationProp>();
	
	const { 
		isFavorite,
		addFavorite, 
		removeFavorite, 
	} = useContext(AppContext)
	
	const handlePress = () => {
		navigation.navigate('Single', {
			characterJson: JSON.stringify({
				id: character.id,
				name: character.name,
				species: character.species,
				status: character.status,
				gender: character.gender,
				image: character.image,
			})
		})
	}
		
	return (
		<>
			<View>
				<View style={styles.innerCard}>
					<View style={styles.circleWrapImage}>
						<TouchableOpacity onPress={handlePress}>
							<Image
								style={styles.circleImage}
								source={{
									uri: character.image,
								}}
							/>
						</TouchableOpacity>
					</View>
					<View style={tw`flex-1 mx-4`}>
						<TouchableOpacity onPress={handlePress}>
							<ThemedText type="subtitle" numberOfLines={1}>{character.name}</ThemedText>
						</TouchableOpacity>
						<ThemedText style={styles.specie} numberOfLines={1}>{character.species}</ThemedText>
					</View>
					<View style={styles.wrapButton}>
						<View style={styles.innerButton}>
							<TouchableOpacity
								onPress={() => {
									if(isFavorite(character.id)) {
										removeFavorite(character.id)
									} else {
										addFavorite(character.id)
									}
								}}
							>
								<HeartIcon
									style={styles.imageFavorite}
									type={isFavorite(character.id) ? 'fill' : 'empty'}
								/>
							</TouchableOpacity>
						</View>
					</View>
				</View>
			</View>
		</>
	)
}


const styles = StyleSheet.create({
	circleWrapImage: {
		borderWidth: 1,
		borderStyle: 'solid',
		borderColor: '#fff',
		borderRadius: 25,
		backgroundColor: '#fff',
		overflow: 'hidden',
		height: 50,
		width: 50,
	},
	
	circleImage: {
		resizeMode: 'cover',
		height: '100%',
		width: '100%',
	},
	
	innerCard: {
		borderBottomWidth: 1,
		borderStyle: 'solid',
		borderBottomColor: Colors.borderGray,
		flex: 1,
		flexDirection: 'row',
		padding: 10,
		marginBottom: 10,
	},
	
	name: {
		color: '#000',
		fontSize: 18,
		lineHeight: 18,
		fontWeight: '700',
		marginBottom: 10,
	},
	
	wrapName: {
		marginLeft: 10,
		marginRight: 10,
	},
	
	wrapButton: {
		justifyContent: 'center',
		alignItems: 'center',
		width: 44,
	},
	innerButton: {
		justifyContent: "center",
		borderWidth: 1,
		borderStyle: 'solid',
		borderColor: '#fff',
		borderRadius: 20,
		backgroundColor: '#fff',
		overflow: 'hidden',
		height: 40,
		width: 40,
	},
	
	imageFavorite: {
		resizeMode: 'contain',
		width: '70%',
	},
	
	specie: {
		fontSize: 14,
		lineHeight: 14,
		fontWeight: '500',
		color: Colors.grayText,
	},
})
