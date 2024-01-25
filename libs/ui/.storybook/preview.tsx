import { withRouter } from 'storybook-addon-react-router-v6';

export default {
  decorators: [
    withRouter,
    (Story) => (
      <div style={{ background: '#FAFAFA' }}>
        <Story />
      </div>
    ),
  ],
  parameters: {},
} satisfies Preview;
