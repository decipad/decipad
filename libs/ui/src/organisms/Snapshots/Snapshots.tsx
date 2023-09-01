import { notebooks } from '@decipad/routing';
import styled from '@emotion/styled';
import { NotebookSnapshotFragment } from '@decipad/graphql-client';
import { css } from '@emotion/react';
import { FC, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, InputField } from '../../atoms';
import { Plus, Reset } from '../../icons';
import { cssVar } from '../../primitives';

interface SnapshotsProps {
  readonly snapshots: Array<NotebookSnapshotFragment>;
  readonly notebookId: string;
  readonly onCreateSnapshot: (name: string) => void;
  readonly onExitSnapshot: () => void;
}

export const Snapshots: FC<SnapshotsProps> = ({
  notebookId,
  snapshots,
  onCreateSnapshot,
  onExitSnapshot,
}) => {
  const [snapshotName, setSnapshotName] = useState('');
  const nav = useNavigate();

  const onClickSnapshot = () => {
    setSnapshotName('');
    onCreateSnapshot(snapshotName);
  };

  const onClickResetSnapshot = () => {
    onExitSnapshot();
  };

  return (
    <SnapshotList>
      <div>
        <InputField
          value={snapshotName}
          onChange={setSnapshotName}
          size="smallfull"
          placeholder="Snapshot name"
        />
        <div css={buttonsWrapper}>
          <Button
            type="minimal"
            onClick={onClickSnapshot}
            styles={buttonWrapper({ disabled: !snapshotName, alignEnd: false })}
            disabled={!snapshotName}
          >
            <TextWithIcon>
              <Plus disabled={!snapshotName} variant="black" />
              <span>Save snapshot</span>
            </TextWithIcon>
          </Button>
          <Button
            type="minimal"
            onClick={onClickResetSnapshot}
            styles={buttonWrapper({ disabled: false, alignEnd: true })}
          >
            <TextWithIcon>
              <Reset />
              <span>Reset to original</span>
            </TextWithIcon>
          </Button>
        </div>
      </div>
      <ul>
        {snapshots.map((s) => (
          <li key={s.id}>
            <span
              onClick={() => {
                navigator.clipboard.writeText(
                  new URL(
                    notebooks({}).notebook({
                      notebook: {
                        id: notebookId,
                        name: undefined,
                      },
                      snapshot: s.id,
                    }).$,
                    window.location.origin
                  ).toString()
                );
              }}
            >
              {s.snapshotName}
            </span>
            <div>
              <Button
                type="primary"
                onClick={() => {
                  nav(`?snapshot=${s.id}`);
                }}
              >
                Use
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </SnapshotList>
  );
};

const TextWithIcon = styled.div({
  whiteSpace: 'nowrap',
  display: 'flex',
  justifyContent: 'center',
  gap: '4px',
  lineHeight: 'normal',

  svg: {
    height: '1.231em',
    width: '1.231em',
  },
});

const SnapshotList = styled.div({
  width: '100%',

  ul: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },

  li: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});

const buttonWrapper = ({ disabled, alignEnd }) =>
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
