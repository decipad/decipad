import { css } from '@emotion/react';
import { FC, ReactNode } from 'react';
import { Button } from '../../atoms';
import { Close, Warning } from '../../icons';
import { grey100, grey300, p12Medium, p13Bold } from '../../primitives';
import { MessageBlock } from './MessageBlock';

interface DataSource {
  name: string;
  icon: ReactNode;
}

const dataSources: Record<string, DataSource> = {
  googleSheet: {
    name: 'Google Sheet',
    icon: <Close />,
  },
  api: {
    name: 'Web API',
    icon: <Close />,
  },
  mysql: {
    name: 'MySQL',
    icon: <Close />,
  },
  mongodb: {
    name: 'MongoDB',
    icon: <Close />,
  },
  mssql: {
    name: 'MSSQL',
    icon: <Close />,
  },
  oracle: {
    name: 'Oracle',
    icon: <Close />,
  },
  redshift: {
    name: 'Redshift',
    icon: <Close />,
  },
  postgres: {
    name: 'Postgres',
    icon: <Close />,
  },
  mariadb: {
    name: 'MariaDB',
    icon: <Close />,
  },
  othersql: {
    name: 'Other SQL',
    icon: <Close />,
  },
};

interface IntegrationModalDialogProps {
  onSelectSource: () => void;
}

export const IntegrationModalDialog: FC<IntegrationModalDialogProps> = ({
  onSelectSource,
}) => {
  return (
    <div css={wrapperStyles}>
      <div css={dataGridStyles}>
        {Object.values(dataSources).map((source) => (
          <div css={dataCardStyles} key={source.name} onClick={onSelectSource}>
            <div>{source.icon}</div>
            <span>{source.name}</span>
          </div>
        ))}
      </div>
      <div css={importFileWrapperStyles}>
        <div css={importFileTopbarStyles}>
          <span>
            <span css={p13Bold}>Import from File</span>
            <span css={p12Medium}>(you can also drag & drop)</span>
          </span>
          <span>
            <span css={p12Medium}>
              We currently support CSV or XLS up to a file size of 10MB.
            </span>
          </span>
        </div>
        <div css={importFileActionStyles}>
          <input css={inputStyles} />
          <Button type="primary">Choose file...</Button>
        </div>
      </div>
      <MessageBlock
        type="warning"
        icon={<Warning />}
        title="Current Data Import Limits"
        message="We support data up to a maximum size of 200.000 cells (e.g. 10.000 rows by 20 columns, or 20.000 rows by 10 columns, etc.). If you want to import a larger dataset, contact us directly."
      />
    </div>
  );
};

const wrapperStyles = css({
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
});

const dataGridStyles = css({
  width: '100%',
  display: 'grid',
  gridTemplateColumns: 'repeat(5, 1fr)',
  gridTemplateRows: '80px 80px',
  gap: '10px',
});

const dataCardStyles = css({
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  gap: '12px',

  borderRadius: '6px',
  backgroundColor: grey100.rgb,

  div: {
    width: '32px',
    height: '32px',
  },
});

const importFileWrapperStyles = css({
  width: '100%',

  backgroundColor: grey100.rgb,
  borderRadius: '6px',

  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
  padding: '8px',
});

const importFileTopbarStyles = css({
  width: '100%',

  display: 'flex',
  justifyContent: 'space-between',
});

export const inputStyles = css({
  background: 'white',
  borderRadius: '6px',
  padding: '6px 12px',
  border: `1px solid ${grey300.hex}`,

  width: '100%',
});

const importFileActionStyles = css({
  paddingTop: '8px',

  display: 'flex',
  gap: '8px',

  button: {
    flex: '0 0 120px',
  },
});
