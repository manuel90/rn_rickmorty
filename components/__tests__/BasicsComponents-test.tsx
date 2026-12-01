import * as React from "react"

import { render, screen } from '@testing-library/react-native'

//Components
import ThemedText from "@/components/ThemedText"
import RoundedImage from "@/components/RoundedImage"


describe('basic components render', () => {
  it(`ThemedText renders correctly`, () => {
    render(<ThemedText>Snapshot test!</ThemedText>);

    expect(screen.getByTestId('textElement')).toBeTruthy();
  });

  it(`RoundedImage renders correctly`, () => {
    render(<RoundedImage height={100} width={100} source={require('./assets/icon.png')} />);

    expect(screen.getByTestId('imageCircle')).toBeTruthy();
  });
})
