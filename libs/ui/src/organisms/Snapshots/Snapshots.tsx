import { notebooks } from '@decipad/routing';
import styled from '@emotion/styled';
import { NotebookSnapshotFragment } from '@decipad/graphql-client';
import { css } from '@emotion/react';
import { FC, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, InputField } from '../../atoms';
import { Plus } from '../../icons';
import { cssVar } from '../../primitives';

interface SnapshotsProps {
  readonly snapshots: Array<NotebookSnapshotFragment>;
  readonly notebookId: string;
  readonly onCreateSnapshot: (name: string) => void;
}

export const Snapshots: FC<SnapshotsProps> = ({
  notebookId,
  snapshots,
  onCreateSnapshot,
}) => {
  const [snapshotName, setSnapshotName] = useState('');
  const nav = useNavigate();

  return (
    <SnapshotList>
      <div>
        <InputField
          value={snapshotName}
          onChange={setSnapshotName}
          size="smallfull"
          placeholder="Snapshot name"
        />
        <Button
          type="minimal"
          onClick={() => onCreateSnapshot(snapshotName)}
          styles={buttonWrapper(!snapshotName)}
          disabled={!snapshotName}
        >
          <TextWithIcon>
            <Plus disabled={!snapshotName} variant="black" />
            <span>Save snapshot</span>
          </TextWithIcon>
        </Button>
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
  alignItems: 'center',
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

const buttonWrapper = (disabled: boolean) =>
  css({
    marginTop: '10px',
    paddingLeft: '0',
    paddingRight: '0',
    color: disabled ? cssVar('textDisabled') : 'inherit',
  });
