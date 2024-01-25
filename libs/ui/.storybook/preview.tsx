import { MemoryRouter } from 'react-router-dom';
import { GlobalStyles, GlobalThemeStyles } from '../src/index';

export default {
  decorators: [
    (Story) => (
      <MemoryRouter initialEntries={['/']}>
        <GlobalStyles>
          <GlobalThemeStyles color="Catskill" />
          <Story />
        </GlobalStyles>
      </MemoryRouter>
    ),
  ],
  parameters: {},
} satisfies Preview;
