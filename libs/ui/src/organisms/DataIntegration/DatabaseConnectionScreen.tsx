import { FC } from 'react';
import { css } from '@emotion/react';
import { dividerStyles, inputStyles } from '.';
import { p13Bold } from '../../primitives';

export type DbParams = {
  connectionString: string;
};

interface DatabaseConnectionProps {
  values: DbParams;
  setValues: (v: Partial<DbParams>) => void;
}

export const DatabaseConnectionScreen: FC<DatabaseConnectionProps> = ({
  values,
  setValues,
}) => {
  return (
    <div css={wrapperStyles}>
      <div css={[inputFieldWrapper, { gridColumn: 'span 2' }]}>
        <label css={labelStyles}>URL</label>
        <input
          css={inputStyles}
          placeholder="mysql://"
          value={values.connectionString}
          onChange={(e) => setValues({ connectionString: e.target.value })}
        />
      </div>

      <hr css={[dividerStyles, { gridColumn: 'span 2' }]} />

      <div css={inputFieldWrapper}>
        <label css={labelStyles}>Username</label>
        <input css={inputStyles} placeholder="admin..." />
      </div>

      <div css={inputFieldWrapper}>
        <label css={labelStyles}>Password</label>
        <input css={inputStyles} placeholder="password..." />
      </div>

      <div css={inputFieldWrapper}>
        <label css={labelStyles}>Database</label>
        <input css={inputStyles} placeholder="my_database..." />
      </div>

      <div css={inputFieldWrapper}>
        <label css={labelStyles}>Port</label>
        <input css={inputStyles} placeholder="5432..." />
      </div>
    </div>
  );
};

const wrapperStyles = css({
  width: '100%',

  display: 'grid',

  gridTemplateColumns: '1fr 1fr',
  gridColumnGap: '10px',

  gridTemplateRows: '1.2fr 0.1fr 1fr 1fr',
  gridRowGap: '10px',
});

const inputFieldWrapper = css({
  width: '100%',

  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
});

const labelStyles = css(p13Bold);
