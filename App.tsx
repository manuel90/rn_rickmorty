import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AppContext from '@/contexts';
import HomeScreen from '@/app/index';
import SingleScreen from '@/app/single';
import AdvancedSearchScreen from '@/app/advanced_search';
import BackLeftButton from '@/components/BackLeftButton';
import ThemedText from '@/components/ThemedText';
import ThemedOutlineButton from '@/components/ThemedOutlineButton';
import { RootStackParamList } from '@/types/navigation';

const Stack = createNativeStackNavigator<RootStackParamList>();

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
              headerLeft: () => <BackLeftButton />,
              headerTitle: () => null,
            }}
          />
          <Stack.Screen
            name="AdvancedSearch"
            component={AdvancedSearchScreen}
            options={({ navigation }) => ({
              headerLeft: () => <BackLeftButton />,
              headerTitle: () => <ThemedText>Advanced search</ThemedText>,
              headerRight: () => (
                <ThemedOutlineButton
                  onPress={() => {
                    if (navigation.canGoBack()) {
                      navigation.goBack();
                    }
                  }}
                  disabled={false}
                  text="Done"
                />
              ),
            })}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </AppContext.Provider>
  );
}
