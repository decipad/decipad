import { Button, Toggle } from '../../../shared';
import * as Popover from '@radix-ui/react-popover';
import * as Styled from './styles';

export const Permissions = () => {
  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <Styled.Trigger>Permissions</Styled.Trigger>
      </Popover.Trigger>
      <Popover.Content asChild align="end" sideOffset={16}>
        <Styled.Wrapper>
          {['Read', 'Write', 'Admin', 'Incognito'].map((permission) => (
            <Styled.ToggleLabel key={permission}>
              <Toggle
                variant="checkbox"
                active={false}
                ariaRoleDescription={`Toggle ${permission}`}
                onChange={(value) => {}}
              />
              {permission}
            </Styled.ToggleLabel>
          ))}

          <Button
            type="tertiaryAlt"
            onClick={() => {
              window.location.reload();
            }}
          >
            Save & Reload
          </Button>
        </Styled.Wrapper>
      </Popover.Content>
    </Popover.Root>
  );
};
