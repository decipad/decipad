/* eslint decipad/css-prop-named-variable: 0 */
import { ImportElementSource } from '@decipad/editor-types';
import { css } from '@emotion/react';
import { FC, FormEventHandler, useCallback, useRef, useState } from 'react';
import { MessageBlock, dividerStyles, inputStyles } from '.';
import { Warning } from '../../icons';
import { brand500, p13Bold } from '../../primitives';

export type DbOptions = {
  connectionString: string;

  // Credential connection
  host: string;
  username: string;
  password: string;
  database: string;
  port: string;

  dbConnType?: 'url' | 'credentials' | 'existing-conn';

  query: string;
};

interface DatabaseConnectionProps {}

const placeholderList: Record<ImportElementSource, string> = {
  mysql: 'mysql://',
  oracledb: 'oracle://',
  gsheets: 'https://',
  json: 'https://',
  postgresql: 'postgresql://',
  mariadb: 'mariadb://',
  mssql: 'mssql://',
  redshift: 'redshift://',
  csv: 'https://',
  cockroachdb: 'postgresql://',
  decipad: 'https://',
  codeconnection: 'n/a',
};

export const DatabaseConnectionScreen: FC<DatabaseConnectionProps> = ({}) => {
  // STUB;
  const error = false;

  const fullUrl = useRef<HTMLInputElement>(null);
  const url = useRef<HTMLInputElement>(null);
  const databaseName = useRef<HTMLInputElement>(null);
  const username = useRef<HTMLInputElement>(null);
  const password = useRef<HTMLInputElement>(null);
  const port = useRef<HTMLInputElement>(null);

  const [connMethod, setConnMethod] = useState<
    'full-url' | 'manual' | undefined
  >(undefined);

  const onSubmitConnection = useCallback<FormEventHandler<HTMLFormElement>>(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (connMethod === 'full-url') {
        // TODO
      }
    },
    [connMethod]
  );

  return (
    <form css={wrapperStyles} onSubmit={onSubmitConnection}>
      <input type="submit" hidden />
      <div css={[inputFieldWrapper, { gridColumn: 'span 2' }]}>
        <label css={labelStyles}>URL</label>
        <input
          ref={fullUrl}
          css={extraInputStyles(connMethod === 'full-url')}
          placeholder="mysql://user:password@host.com:3306/your_database"
          onFocus={() => setConnMethod('full-url')}
        />
      </div>

      <hr css={[dividerStyles, { gridColumn: 'span 2' }]} />

      <div css={[inputFieldWrapper, { gridColumn: 'span 2' }]}>
        <label css={labelStyles}>Manual Connection</label>
        <input
          ref={url}
          css={extraInputStyles(connMethod === 'manual')}
          placeholder="database.com"
          onFocus={() => setConnMethod('manual')}
        />
      </div>

      <div css={inputFieldWrapper}>
        <label css={labelStyles}>Username</label>
        <input
          ref={username}
          css={extraInputStyles(connMethod === 'manual')}
          placeholder="admin"
          onFocus={() => setConnMethod('manual')}
        />
      </div>

      <div css={inputFieldWrapper}>
        <label css={labelStyles}>Password</label>
        <input
          ref={password}
          type="password"
          css={extraInputStyles(connMethod === 'manual')}
          placeholder="password"
          onFocus={() => setConnMethod('manual')}
        />
      </div>

      <div css={inputFieldWrapper}>
        <label css={labelStyles}>Database</label>
        <input
          ref={databaseName}
          css={extraInputStyles(connMethod === 'manual')}
          placeholder="mydb"
          onFocus={() => setConnMethod('manual')}
        />
      </div>

      <div css={inputFieldWrapper}>
        <label css={labelStyles}>Port</label>
        <input
          ref={port}
          css={extraInputStyles(connMethod === 'manual')}
          placeholder="5432"
          onFocus={() => setConnMethod('manual')}
        />
      </div>

      {error && (
        <div css={errorBlockStyles}>
          <MessageBlock
            type="error"
            icon={<Warning />}
            title="Authorization Error: "
            message={error}
          />
        </div>
      )}
    </form>
  );
};

const wrapperStyles = css({
  width: '100%',

  display: 'grid',

  gridTemplateColumns: '1fr 1fr',
  gridColumnGap: '10px',

  gridTemplateRows: '1.2fr 0.1fr 1fr 1fr 1fr',
  gridRowGap: '10px',
});

const inputFieldWrapper = css({
  width: '100%',

  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
});

const extraInputStyles = (isFocused: boolean) =>
  css(inputStyles, {
    ...(isFocused && { border: `1px solid ${brand500.rgb}` }),
  });

const labelStyles = css(p13Bold);

const errorBlockStyles = css({
  gridColumn: 'span 2',
});
