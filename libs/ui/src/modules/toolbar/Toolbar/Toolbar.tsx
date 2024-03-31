import { useWindowListener } from '@decipad/react-utils';
import { useState } from 'react';
import * as Styled from './styles';
import { FramerateIndicator } from '../FramerateIndicator/FramerateIndicator';
import { Deci } from '../../../icons';
import { FeatureFlagsSwitcher } from '../FeatureFlagsSwitcher/FeatureFlagsSwitcher';
import { ThemeToggle } from '../ThemeToggle/ThemeToggle';
import { CSSDebugToggle } from '../CSSDebugToggle/CSSDebugToggle';

export const Toolbar = () => {
  const [hidden, setHidden] = useState<boolean>(true);
  useWindowListener(
    'keydown',
    (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.shiftKey &&
        event.key?.toLowerCase() === 'f'
      ) {
        setHidden((prev) => !prev);
      }
    },
    true
  );

  return !hidden ? (
    <Styled.ToolbarWrapper>
      <Styled.ToolbarTitle>
        <Styled.ToolbarIcon>
          <Deci />
        </Styled.ToolbarIcon>
        Decipad Developer
      </Styled.ToolbarTitle>
      <Styled.Tools>
        <FramerateIndicator />
        <FeatureFlagsSwitcher />
        <ThemeToggle />
        <CSSDebugToggle />
      </Styled.Tools>
    </Styled.ToolbarWrapper>
  ) : null;
};
