//RN components
import { StyleSheet, TouchableOpacity } from "react-native";

//Navigation
import { useNavigation } from "@react-navigation/native";

//Icons
import MaterialIcons from "react-native-vector-icons/MaterialIcons";

export default function BackLeftButton() {
	const navigation = useNavigation()

	return (
		<TouchableOpacity 
			testID="backImage"
			onPress={() => {
				if(navigation.canGoBack()) {
					navigation.goBack()
				}
			}}
			style={styles.button}
		>
			<MaterialIcons name="arrow-back-ios" size={22} color="#000" />
		</TouchableOpacity>
	)
}

const styles = StyleSheet.create({
	button: {
		padding: 5,
		justifyContent: 'center',
		alignItems: 'center',
	},
})
