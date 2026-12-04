import * as React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import AdvancedSearch from '@/app/advanced_search';
import SearchList from '@/components/SearchList';
import AppContext from '@/contexts';
import { myCharactersService } from '@/services';

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: jest.fn(),
    goBack: jest.fn(),
    canGoBack: jest.fn(() => false),
  }),
}));

jest.mock('react-native-vector-icons/MaterialIcons', () => 'MaterialIcons');

jest.mock('react-native-raw-bottom-sheet', () => {
  const ReactMock = require('react');
  const { View } = require('react-native');
  return ReactMock.forwardRef((props: { children?: React.ReactNode }, ref: React.Ref<unknown>) => {
    ReactMock.useImperativeHandle(ref, () => ({
      open: jest.fn(),
      close: jest.fn(),
    }));
    return <View>{props.children}</View>;
  });
});

jest.mock('react-native-safe-area-context', () => {
  const { View } = require('react-native');
  return {
    SafeAreaView: View,
  };
});

jest.mock('@/services', () => ({
  myCharactersService: {
    getCharacters: jest.fn(),
  },
}));

const mockGetCharacters = myCharactersService.getCharacters as jest.Mock;

const makeCharacter = (id: number, name: string, species: string) => ({
  id,
  name,
  status: 'Alive',
  species,
  type: '',
  gender: 'Male',
  origin: { name: 'Earth', url: '' },
  location: { name: 'Earth', url: '' },
  image: 'https://example.com/char.png',
  episode: [],
  url: '',
  created: '',
});

describe('AdvancedSearch combined with textSearch', () => {
  beforeEach(() => {
    mockGetCharacters.mockReset();
  });

  it('sends both textSearch (name) and species filter to the API and counts both filters', async () => {
    mockGetCharacters.mockResolvedValue({
      data: {
        info: { pages: 1 },
        results: [makeCharacter(1, 'Rick Sanchez', 'Human')],
      },
    });

    const contextValue = {
      textSearch: 'Rick',
      setTextSearch: jest.fn(),
      filterCharacters: 'all',
      setFilterCharacters: jest.fn(),
      filterSpecie: 'human',
      setFilterSpecie: jest.fn(),
      isFavorite: jest.fn(() => false),
      addFavorite: jest.fn(),
      removeFavorite: jest.fn(),
    };

    render(
      <AppContext.Provider value={contextValue}>
        <AdvancedSearch />
      </AppContext.Provider>,
    );

    await screen.findByText('Rick Sanchez');

    expect(mockGetCharacters).toHaveBeenCalledWith({
      page: 1,
      name: 'Rick',
      species: 'human',
    });
    expect(screen.getByText('1 Result')).toBeTruthy();
    expect(screen.getByText('2 Filters')).toBeTruthy();
  });

  it('combines textSearch with client-side starred and non-human filters', async () => {
    mockGetCharacters.mockResolvedValue({
      data: {
        info: { pages: 1 },
        results: [
          makeCharacter(1, 'Rick Sanchez', 'Human'),
          makeCharacter(2, 'Alien Rick', 'Alien'),
          makeCharacter(3, 'Robot Rick', 'Robot'),
        ],
      },
    });

    const contextValue = {
      textSearch: 'Rick',
      setTextSearch: jest.fn(),
      filterCharacters: 'starred',
      setFilterCharacters: jest.fn(),
      filterSpecie: 'others',
      setFilterSpecie: jest.fn(),
      isFavorite: jest.fn((id: number) => id === 2),
      addFavorite: jest.fn(),
      removeFavorite: jest.fn(),
    };

    render(
      <AppContext.Provider value={contextValue}>
        <AdvancedSearch />
      </AppContext.Provider>,
    );

    await screen.findByText('Alien Rick');

    expect(mockGetCharacters).toHaveBeenCalledWith({
      page: 1,
      name: 'Rick',
    });
    expect(screen.queryByText('Rick Sanchez')).toBeNull();
    expect(screen.queryByText('Robot Rick')).toBeNull();
    expect(screen.getByText('1 Result')).toBeTruthy();
    expect(screen.getByText('3 Filters')).toBeTruthy();
  });

  it('syncs and clears textSearch from SearchList when opening filters', async () => {
    const setTextSearch = jest.fn();
    const contextValue = {
      textSearch: '',
      setTextSearch,
      filterCharacters: 'all',
      setFilterCharacters: jest.fn(),
      filterSpecie: 'all',
      setFilterSpecie: jest.fn(),
      isFavorite: jest.fn(() => false),
      addFavorite: jest.fn(),
      removeFavorite: jest.fn(),
    };

    render(
      <AppContext.Provider value={contextValue}>
        <SearchList />
      </AppContext.Provider>,
    );

    const input = screen.getByPlaceholderText('Search or filter results');
    const filterButton = screen.getByTestId('openFilterButton');

    fireEvent.changeText(input, '  Morty  ');
    fireEvent.press(filterButton);

    await waitFor(() => {
      expect(setTextSearch).toHaveBeenCalledWith('Morty');
    });

    fireEvent.changeText(input, '');
    fireEvent.press(filterButton);

    await waitFor(() => {
      expect(setTextSearch).toHaveBeenLastCalledWith('');
    });
  });
});
