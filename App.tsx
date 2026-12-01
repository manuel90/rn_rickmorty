import React, { useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  NativeStackNavigationProp,
} from '@react-navigation/native-stack';
import AppContext from '@/contexts';
import HomeScreen from '@/app/home';
import SingleScreen from '@/app/single';
import AdvancedSearchScreen from '@/app/advanced_search';
import BackLeftButton from '@/components/BackLeftButton';
import ThemedText from '@/components/ThemedText';
import ThemedOutlineButton from '@/components/ThemedOutlineButton';
import { RootStackParamList } from '@/types/navigation';

const Stack = createNativeStackNavigator<RootStackParamList>();

const renderBackLeftButton = () => <BackLeftButton />;
const renderEmptyTitle = () => null;
const renderAdvancedSearchTitle = () => <ThemedText>Advanced search</ThemedText>;
const renderAdvancedSearchRight = (
  navigation: NativeStackNavigationProp<RootStackParamList, 'AdvancedSearch'>,
) => (
  <ThemedOutlineButton
    onPress={() => {
      if (navigation.canGoBack()) {
        navigation.goBack();
      }
    }}
    disabled={false}
    text="Done"
  />
);

export default function App() {
  const [filterCharacters, setFilterCharacters] = useState('all');
  const [filterSpecie, setFilterSpecie] = useState('all');
  const [idsFavorites, setIdsFavorites] = useState<number[]>([]);
  const [textSearch, setTextSearch] = useState('');

  const contextApp = {
    textSearch,
    setTextSearch,
    filterCharacters,
    setFilterCharacters,
    filterSpecie,
    setFilterSpecie,
    isFavorite: (characterId: number) => {
      return idsFavorites.indexOf(characterId) !== -1;
    },
    addFavorite: (characterId: number) => {
      if (idsFavorites.indexOf(characterId) === -1) {
        idsFavorites.push(characterId);
        setIdsFavorites([...idsFavorites]);
      }
    },
    removeFavorite: (characterId: number) => {
      const indexFound = idsFavorites.indexOf(characterId);
      if (indexFound !== -1) {
        idsFavorites.splice(indexFound, 1);
        setIdsFavorites([...idsFavorites]);
      }
    },
  };

  return (
    <SafeAreaProvider>
      <AppContext.Provider value={contextApp}>
        <NavigationContainer>
          <Stack.Navigator
            initialRouteName="Home"
            screenOptions={{
              headerStyle: {
                backgroundColor: '#fff',
              },
              headerTintColor: '#000',
              headerTitleStyle: {
                fontWeight: 'bold',
              },
              headerShadowVisible: false,
            }}
          >
            <Stack.Screen
              name="Home"
              component={HomeScreen}
              options={{
                headerShown: false,
              }}
            />
            <Stack.Screen
              name="Single"
              component={SingleScreen}
              options={{
                headerLeft: renderBackLeftButton,
                headerTitle: renderEmptyTitle,
              }}
            />
            <Stack.Screen
              name="AdvancedSearch"
              component={AdvancedSearchScreen}
              options={({ navigation }) => ({
                headerLeft: renderBackLeftButton,
                headerTitle: renderAdvancedSearchTitle,
                headerRight: () => renderAdvancedSearchRight(navigation),
              })}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </AppContext.Provider>
    </SafeAreaProvider>
  );
}
