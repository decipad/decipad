import { css } from '@emotion/react';
import { FC, ReactNode } from 'react';
import { Button } from '../../atoms';
import { Close } from '../../icons';
import {
  grey100,
  grey700,
  p12Medium,
  p13Bold,
  p15Medium,
} from '../../primitives';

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

export const DataIntegrationModel: FC = () => {
  return (
    <div css={wrapperStyles}>
      <div css={titleStyles}>
        <span>🐙 Import Data</span>
        <div css={iconStyles}>
          <Close />
        </div>
      </div>
      <hr css={dividerStyles} />
      <div css={dataGridStyles}>
        {Object.values(dataSources).map((source) => (
          <div css={dataCardStyles} key={source.name}>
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
          <input css={importFileInputStyles} />
          <Button type="primary">Choose file...</Button>
        </div>
      </div>
    </div>
  );
};

const wrapperStyles = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  width: '740px',
  height: '650px',
  padding: '32px',
  gap: '12px',

  border: `1px solid ${grey100.hex}`,
  borderRadius: '12px',

  backgroundColor: 'white',
});

const titleStyles = css(p15Medium, {
  color: grey700.rgb,

  width: '100%',
  display: 'flex',
  justifyContent: 'space-between',
});

const iconStyles = css({
  width: '16px',
  height: '16px',
});

const dividerStyles = css({
  width: '100%',
  border: `1px solid ${grey100.hex}`,
  borderRadius: '4px',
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

const importFileInputStyles = css({
  background: 'white',
  borderRadius: '6px',
  padding: '6px 12px',

  // Make input adjust alongside button
  width: 0, // Override vendor default width
  flex: '1 1 0px',
});

const importFileActionStyles = css({
  paddingTop: '8px',

  display: 'flex',
  gap: '8px',

  button: {
    flex: '0 0 120px',
  },
});
