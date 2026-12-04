import * as React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import HomeScreen from '@/app/home';
import AppContext from '@/contexts';

const mockOpenSheet = jest.fn();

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
      open: mockOpenSheet,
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
    getCharacters: jest.fn().mockResolvedValue({
      data: {
        info: { pages: 1 },
        results: [],
      },
    }),
  },
}));

describe('HomeScreen sticky search input', () => {
  beforeEach(() => {
    mockOpenSheet.mockReset();
  });

  it('renders the sticky search container outside ScrollView and opens filters after scrolling', async () => {
    const contextValue = {
      textSearch: '',
      setTextSearch: jest.fn(),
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
        <HomeScreen />
      </AppContext.Provider>,
    );

    await screen.findByText('- No results -');

    const scrollView = screen.getByTestId('homeScrollView');
    const stickySearchContainer = screen.getByTestId('stickySearchContainer');

    expect(stickySearchContainer.props.style).toEqual(
      expect.objectContaining({
        position: 'absolute',
        top: 0,
        zIndex: 10,
      }),
    );

    fireEvent.scroll(scrollView, {
      nativeEvent: {
        contentOffset: { x: 0, y: 200 },
        contentSize: { width: 400, height: 1200 },
        layoutMeasurement: { width: 400, height: 800 },
      },
    });

    const filterButton = screen.getByTestId('openFilterButton');
    fireEvent.press(filterButton);

    expect(mockOpenSheet).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('appIcon')).toBeTruthy();
    expect(screen.getByPlaceholderText('Search or filter results')).toBeTruthy();
  });
});
