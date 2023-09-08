import styled from '@emotion/styled';
import { NotebookSnapshotFragment } from '@decipad/graphql-client';
import { css } from '@emotion/react';
import { FC, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button, InputField } from '../../atoms';
import { Plus, Reset } from '../../icons';
import { componentCssVars, cssVar } from '../../primitives';
import { SnapshotBlock } from './SnapshotBlock';
import { useSafeState } from '@decipad/react-utils';
import { SnapshotColourPicker } from './SnapshotColourPicker';

interface CSSSnapShotsButtons {
  disabled: boolean;
  alignEnd: boolean;
}
interface SnapshotsProps {
  readonly snapshots: Array<NotebookSnapshotFragment>;
  readonly onCreateSnapshot: (snapshotData: {
    snapshotName: string;
    description?: string;
    colour?: string;
  }) => void;
  readonly onExitSnapshot: () => void;
  readonly onDeleteSnapshot: (snapshotId: string) => void;
}

export const Snapshots: FC<SnapshotsProps> = ({
  snapshots,
  onCreateSnapshot,
  onExitSnapshot,
  onDeleteSnapshot,
}) => {
  const [searchParams] = useSearchParams();
  const selectedSnapshotFromURL = searchParams.get('snapshot') || '';

  const [snapshotName, setSnapshotName] = useState('');
  const [snapshotColour, setSnapshotColour] = useState(
    componentCssVars('SnapshotColourGrey')
  );
  const [selectedSnapshot, setSelectedSnapshot] = useSafeState(
    selectedSnapshotFromURL
  );
  const nav = useNavigate();

  const onClickSaveSnapshot = () => {
    setSnapshotName('');
    onCreateSnapshot({ snapshotName, colour: snapshotColour });
  };

  const onSaveSnapshotDescription = (name: string, description?: string) => {
    onCreateSnapshot({ snapshotName: name, description });
  };

  const onSaveSnapshotColour = (colour: string) => {
    setSnapshotColour(colour);
  };

  const onClickResetSnapshot = () => {
    onExitSnapshot();
  };

  return (
    <SnapshotList>
      <div>
        <div css={snapshotNameWrapperStyles}>
          <InputField
            value={snapshotName}
            onChange={setSnapshotName}
            size="smallfull"
            placeholder="Snapshot name"
          />
          <SnapshotColourPicker
            onSelectSnapshotColour={onSaveSnapshotColour}
            selectedColour={snapshotColour}
          />
        </div>
        <div css={buttonsWrapper}>
          <Button
            type="minimal"
            onClick={onClickSaveSnapshot}
            styles={buttonWrapper({ disabled: !snapshotName, alignEnd: false })}
            disabled={!snapshotName}
          >
            <TextWithIcon>
              <Plus disabled={!snapshotName} variant="black" />
              <span>Add snapshot</span>
            </TextWithIcon>
          </Button>
          <Button
            type="minimal"
            onClick={onClickResetSnapshot}
            styles={buttonWrapper({
              disabled: snapshots.length === 0 || selectedSnapshot === '',
              alignEnd: true,
            })}
            disabled={snapshots.length === 0 || selectedSnapshot === ''}
          >
            <TextWithIcon>
              <Reset
                disabled={snapshots.length === 0 || selectedSnapshot === ''}
              />
              <span>Reset to latest</span>
            </TextWithIcon>
          </Button>
        </div>
      </div>
      <ul>
        {snapshots.map((s) => (
          <SnapshotBlock
            key={s.id}
            isSelected={selectedSnapshot === s.id}
            snapshot={s}
            onClickSnapshotButton={(isSelected) => {
              if (isSelected) {
                setSelectedSnapshot(s.id);
                nav(`?snapshot=${s.id}`);
              } else {
                setSelectedSnapshot('');
                onClickResetSnapshot();
              }
            }}
            updateSnapshotDescription={onSaveSnapshotDescription}
            deleteSnapshot={onDeleteSnapshot}
          />
        ))}
      </ul>
    </SnapshotList>
  );
};

const snapshotNameWrapperStyles = () =>
  css({
    position: 'relative',

    input: {
      paddingRight: '45px',
    },
  });

const TextWithIcon = styled.div({
  whiteSpace: 'nowrap',
  display: 'flex',
  justifyContent: 'center',
  gap: '4px',
  lineHeight: 'normal',

  svg: {
    height: '16px',
    width: '16px',
  },
});

const SnapshotList = styled.div({
  width: '100%',

  ul: {
    paddingTop: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
});

const buttonWrapper = ({ disabled, alignEnd }: CSSSnapShotsButtons) =>
  css({
    marginTop: '10px',
    paddingLeft: '0',
    paddingRight: '4px',
    color: disabled ? cssVar('textDisabled') : 'inherit',
    justifyContent: alignEnd ? 'flex-end' : 'center',
  });

const buttonsWrapper = css({
  display: 'flex',
});
