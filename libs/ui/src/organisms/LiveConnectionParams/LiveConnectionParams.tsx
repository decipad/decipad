import { css } from '@emotion/react';
import { FC, useState } from 'react';
import { Settings } from '../../icons';
import { MenuList, TextInputMenuItem } from '../../molecules';
import { cssVar, p13Medium } from '../../primitives';
import { hideOnPrint } from '../../styles/editor-layout';
import { MenuItem, TriggerMenuItem } from '../../atoms';

const wrapperContainerStyles = css({
  marginBottom: '20px',
});

const buttonStyles = css({
  borderRadius: '6px',
  border: `1px solid ${cssVar('borderColor')}`,
  backgroundColor: cssVar('tintedBackgroundColor'),

  ':hover, :focus': {
    backgroundColor: cssVar('strongHighlightColor'),
  },
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  padding: '4px',
});

const iconStyles = css({
  width: '12px',
});

const buttonTextStyles = css(p13Medium, {
  whiteSpace: 'nowrap',
  padding: '0 4px',
});

type StringSetter<T extends string | undefined = string> = (str: T) => void;

export interface LiveConnectionParamsProps {
  jsonPath: string;
  possibleJsonPaths: string[];
  setJsonPath: StringSetter;
}

export const LiveConnectionParams: FC<LiveConnectionParamsProps> = ({
  jsonPath,
  possibleJsonPaths,
  setJsonPath,
}) => {
  const [open, setOpen] = useState<boolean>(false);

  return (
    <div css={[wrapperContainerStyles, hideOnPrint]}>
      <MenuList
        root
        dropdown
        onChangeOpen={setOpen}
        open={open}
        // Width hard coded to deal with "Monochrome Yellow", the longest color name :(
        styles={css({ width: '290px' })}
        trigger={
          <button css={buttonStyles}>
            <span css={iconStyles}>{<Settings />}</span>
            <span css={buttonTextStyles}>Settings</span>
          </button>
        }
      >
        <TextInputMenuItem value={jsonPath ?? ''} onChange={setJsonPath}>
          JSON Path:
        </TextInputMenuItem>
        {possibleJsonPaths.length > 0 && (
          <MenuItem>
            <MenuList itemTrigger={<TriggerMenuItem>Choose</TriggerMenuItem>}>
              {possibleJsonPaths.map((possibleJsonPath) => (
                <MenuItem>{possibleJsonPath}</MenuItem>
              ))}
            </MenuList>
          </MenuItem>
        )}
      </MenuList>
    </div>
  );
};
