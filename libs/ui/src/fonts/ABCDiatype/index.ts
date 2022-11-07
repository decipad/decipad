import boldWoff from './ABCDiatype-Bold-Trial.woff';
import boldWoff2 from './ABCDiatype-Bold-Trial.woff2';
import mediumWoff from './ABCDiatype-Medium-Trial.woff';
import mediumWoff2 from './ABCDiatype-Medium-Trial.woff2';
import regularWoff from './ABCDiatype-Regular-Trial.woff';
import regularWoff2 from './ABCDiatype-Regular-Trial.woff2';
import regularItalicWoff from './ABCDiatype-RegularItalic-Trial.woff';
import regularItalicWoff2 from './ABCDiatype-RegularItalic-Trial.woff2';

export const name = '"ABC Diatype"';
export const atRule = `
  @font-face {
    font-family: ${name};
    src: url('${boldWoff2}') format('woff2'), url('${boldWoff}') format('woff');
    font-display: swap;
    font-weight: bold;
    font-style: normal;
  }

  @font-face {
    font-family: ${name};
    src: url('${mediumWoff2}') format('woff2'), url('${mediumWoff}') format('woff');
    font-display: swap;
    ${
      /* An alternative to refactoring all usages of 500 to 700 into a single value. */ ''
    }
    font-weight: 500 700;
    font-style: normal;
  }

  @font-face {
    font-family: ${name};
    src: url('${regularWoff2}') format('woff2'), url('${regularWoff}') format('woff');
    font-display: swap;
    font-weight: normal;
    font-style: normal;
  }

  @font-face {
    font-family: ${name};
    src: url('${regularItalicWoff2}') format('woff2'), url('${regularItalicWoff}') format('woff');
    font-display: swap;
    font-weight: normal;
    font-style: italic;
  }
`;
