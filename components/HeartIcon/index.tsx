//RC components
import { StyleSheet } from "react-native";

//Interfaces & types
import { HeartIconProps } from "@/types";

//Icons
import MaterialIcons from "react-native-vector-icons/MaterialIcons";

export default function HeartIcon({ type, style }: HeartIconProps) {
	return (
		<MaterialIcons
			name={type === 'fill' ? 'favorite' : 'favorite-border'}
			size={24}
			color={type === 'fill' ? '#11B0C8' : '#A0A0A0'}
			style={StyleSheet.flatten([style])}
		/>
	)
}
