import {
  blue100,
  blue700,
  brand200,
  brand500,
  brand700,
  dark200,
  dark400,
  dark600,
  dark700,
  malibu200,
  malibu700,
  sulu700,
  teal100,
  teal200,
  teal600,
  teal800,
} from '../primitives';
import { bubbleColors } from './bubbleColors';

const expectedResults = {
  Catskill: {
    highlighted: {
      darkTheme: {
        backgroundColor: dark700,
        color: dark200,
        magicNumberColor: expect.anything(),
      },
      lightTheme: {
        backgroundColor: teal200,
        color: teal800,
        magicNumberColor: expect.anything(),
      },
    },
    normal: {
      darkTheme: {
        backgroundColor: dark600,
        color: dark200,
        magicNumberColor: dark400,
      },
      lightTheme: {
        backgroundColor: teal100,
        color: teal800,
        magicNumberColor: teal600,
      },
    },
  },
  Sulu: {
    highlighted: {
      darkTheme: {
        backgroundColor: expect.anything(),
        color: expect.anything(),
        magicNumberColor: expect.anything(),
      },
      lightTheme: {
        backgroundColor: brand500, // inconsistent: coded as brand 400 in figma
        color: sulu700, // inconsistent: coded as brand800 in figma
        magicNumberColor: expect.anything(),
      },
    },
    normal: {
      darkTheme: {
        backgroundColor: brand700,
        color: brand200,
        magicNumberColor: dark400,
      },
      lightTheme: {
        backgroundColor: brand200,
        color: sulu700, // inconsistent: coded as brand800 in figma
        magicNumberColor: brand700, // inconsistent: coded as brand600 in figma
      },
    },
  },
  Malibu: {
    highlighted: {
      darkTheme: {
        backgroundColor: expect.anything(),
        color: expect.anything(),
        magicNumberColor: expect.anything(),
      },
      lightTheme: {
        backgroundColor: malibu200, // inconsistent: coded as blue200 in figma
        color: malibu700, // inconsistent: coded as blue700 in figma
        magicNumberColor: expect.anything(),
      },
    },
    normal: {
      darkTheme: {
        backgroundColor: blue700,
        color: blue100,
        magicNumberColor: dark400,
      },
      lightTheme: {
        backgroundColor: blue100,
        color: malibu700, // inconsistent: coded as blue600 in figma
        magicNumberColor: malibu700, // inconsistent: coded as blue600 in figma
      },
    },
  },
  // could add more tests but this should be enough to make bridge with design
  // about necessary changes to swatches to support coloured bubbles
};

describe('bubbleColors', () => {
  Object.keys(expectedResults).forEach((colorName) => {
    const { highlighted, normal } = expectedResults[colorName];
    it(`should match the expected result for ${colorName} (normal) (dark theme)`, () => {
      const { backgroundColor, color } = bubbleColors({
        color: colorName,
        isDarkTheme: true,
      });

      expect(backgroundColor).toEqual(normal.darkTheme.backgroundColor);
      expect(color).toEqual(normal.darkTheme.color);
    });

    it(`should match the expected result for ${colorName} (normal) (light theme)`, () => {
      const { backgroundColor, color } = bubbleColors({
        color: colorName,
        isDarkTheme: false,
      });

      expect(backgroundColor).toEqual(normal.lightTheme.backgroundColor);
      expect(color).toEqual(normal.lightTheme.color);
    });

    it(`should match the expected result for ${colorName} (highlighted) (dark theme)`, () => {
      const { backgroundColor, color } = bubbleColors({
        color: colorName,
        isDarkTheme: true,
        variant: 'highlighted',
      });

      expect(backgroundColor).toEqual(highlighted.darkTheme.backgroundColor);
      expect(color).toEqual(highlighted.darkTheme.color);
    });

    it(`should match the expected result for ${colorName} (highlighted) (light theme)`, () => {
      const { backgroundColor, color } = bubbleColors({
        color: colorName,
        isDarkTheme: false,
        variant: 'highlighted',
      });

      expect(backgroundColor).toEqual(highlighted.lightTheme.backgroundColor);
      expect(color).toEqual(highlighted.lightTheme.color);
    });
  });
});
