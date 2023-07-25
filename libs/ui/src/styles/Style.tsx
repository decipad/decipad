import { Global } from '@emotion/react';
import { FC, useMemo } from 'react';
import {
  blue100,
  blue200,
  blue600,
  blue700,
  brand100,
  brand200,
  brand300,
  brand400,
  brand700,
  brand800,
  grey100,
  grey200,
  grey300,
  grey400,
  grey50,
  grey500,
  grey600,
  grey700,
  offBlack,
  orange100,
  orange200,
  orange600,
  orange800,
  purple100,
  purple200,
  purple600,
  purple700,
  red100,
  red200,
  red50,
  red500,
  red600,
  red700,
  setCssVar,
  teal100,
  teal200,
  teal600,
  teal800,
  white,
  yellow100,
  yellow200,
  yellow300,
  yellow600,
  yellow700,
  yellow800,
} from '../primitives';
import { AvailableSwatchColor } from '../utils';

type ThemeColorObject = {
  Text: {
    Subdued: string;
    Default: string;
  };
  Background: {
    Subdued: string;
    Default: string;
    Heavy: string;
  };
};

type ThemeColorsType = Record<
  'Teal' | 'Brand' | 'Blue' | 'Red' | 'Orange' | 'Purple' | 'Yellow',
  ThemeColorObject
>;

export const GlobalThemeStyles: FC<{ color: AvailableSwatchColor }> = ({
  color,
}) => {
  const ThemeColor = useMemo<keyof typeof ThemeColors>(
    () => translateOldThemeColor(color),
    [color]
  );

  return (
    <Global
      styles={{
        ':root': {
          ...setCssVar(
            'themeTextSubdued',
            ThemeColors[ThemeColor].Text.Subdued
          ),
          ...setCssVar(
            'themeTextDefault',
            ThemeColors[ThemeColor].Text.Default
          ),
          ...setCssVar(
            'themeBackgroundSubdued',
            ThemeColors[ThemeColor].Background.Subdued
          ),
          ...setCssVar(
            'themeBackgroundDefault',
            ThemeColors[ThemeColor].Background.Default
          ),
          ...setCssVar(
            'themeBackgroundHeavy',
            ThemeColors[ThemeColor].Background.Heavy
          ),
        },
      }}
    />
  );
};

/**
 * Returns the new theme colors based on old theme names (Catskill, Malibu, etc...)
 */
export function translateOldThemeColor(
  color: AvailableSwatchColor
): keyof typeof ThemeColors {
  switch (color) {
    case 'Catskill':
      return 'Teal';
    case 'Sulu':
      return 'Brand';
    case 'Sun':
      return 'Yellow';
    case 'Grapefruit':
      return 'Orange';
    case 'Rose':
      return 'Red';
    case 'Malibu':
      return 'Blue';
    case 'Perfume':
      return 'Purple';
  }
}

export const ThemeColors: ThemeColorsType = {
  Teal: {
    Text: {
      Subdued: teal600.hex,
      Default: teal800.hex,
    },
    Background: {
      Subdued: teal100.hex,
      Default: teal100.hex,
      Heavy: teal200.hex,
    },
  },

  Brand: {
    Text: {
      Subdued: brand700.hex,
      Default: brand800.hex,
    },
    Background: {
      Subdued: brand200.hex,
      Default: brand300.hex,
      Heavy: brand400.hex,
    },
  },

  Blue: {
    Text: {
      Subdued: blue600.hex,
      Default: blue700.hex,
    },
    Background: {
      Subdued: blue100.hex,
      Default: blue100.hex,
      Heavy: blue200.hex,
    },
  },

  Red: {
    Text: {
      Subdued: red600.hex,
      Default: red700.hex,
    },
    Background: {
      Subdued: red50.hex,
      Default: red100.hex,
      Heavy: red100.hex,
    },
  },

  Orange: {
    Text: {
      Subdued: orange600.hex,
      Default: orange800.hex,
    },
    Background: {
      Subdued: orange100.hex,
      Default: orange200.hex,
      Heavy: orange200.hex,
    },
  },

  Purple: {
    Text: {
      Subdued: purple600.hex,
      Default: purple700.hex,
    },
    Background: {
      Subdued: purple100.hex,
      Default: purple200.hex,
      Heavy: purple200.hex,
    },
  },

  Yellow: {
    Text: {
      Subdued: yellow600.hex,
      Default: yellow800.hex,
    },
    Background: {
      Subdued: yellow100.hex,
      Default: yellow200.hex,
      Heavy: yellow300.hex,
    },
  },
};

/**
 * A global object to unify styles.
 */
export const Style = {
  Color: {
    Text: {
      Disabled: grey400.hex,
      Subdued: grey500.hex,
      Default: grey600.hex,
      Heavy: grey700.hex,
      Title: offBlack.hex,
    },
    Background: {
      White: white.hex,
      Subdued: grey50.hex,
      Default: grey100.hex,
      Heavy: grey200.hex,
    },
    Border: {
      Subdued: grey200.hex,
      Default: grey300.hex,
    },
  },
  // TODO: Change these to point to the current theme CSS Variables.
  Theme: {
    Text: {
      Subdued: '',
      Default: '',
    },
    Background: {
      Subdued: '',
      Default: '',
      Heavy: '',
    },
  } satisfies ThemeColorObject,
  States: {
    Danger: {
      Background: red500.hex,
      Text: white.hex,
      Icon: {
        Background: red200.hex,
        Outline: red700.hex,
      },
    },
    Warning: {
      Background: yellow600.hex,
      Text: offBlack.hex,
      Icon: {
        Background: yellow200.hex,
        Outline: yellow700.hex,
      },
    },
    Ok: {
      Background: brand300.hex,
      Text: offBlack.hex,
      Icon: {
        Background: brand100.hex,
        Outline: brand700.hex,
      },
    },
    Neutral: {
      Background: offBlack.hex,
      Text: white.hex,
      Icon: {
        Background: grey200.hex,
        Outline: grey600.hex,
      },
    },
  },
} as const;
