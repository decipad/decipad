import { MemoryRouter } from 'react-router-dom';

export default {
  decorators: [
    (Story) => (
      <MemoryRouter initialEntries={['/']}>
        <Story />
      </MemoryRouter>
    ),
    (Story) => (
      <div style={{ background: '#FAFAFA' }}>
        <Story />
      </div>
    ),
  ],
  parameters: {},
} satisfies Preview;
