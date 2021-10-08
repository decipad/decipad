import { Meta, Story } from '@storybook/react';
import { BrowserRouter } from 'react-router-dom';
import { PadTopbar } from './PadTopbar';

export default {
  title: 'Templates / Pad / Topbar',
} as Meta;

export const Normal: Story = () => (
  <BrowserRouter>
    <PadTopbar
      workspaceId="1"
      workspaceName="John Doe's Workspace"
      padName="First pad"
      name="John Doe"
      email="johndoe123@gmail.com"
      shareMenuLink="123"
      enableShare={true}
      shareMenuOpen={false}
      shareModalOnClose={() => null}
    />
  </BrowserRouter>
);
