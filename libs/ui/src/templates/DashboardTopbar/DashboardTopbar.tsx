import { useQueryParam } from '@decipad/routing';
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { useMemo, useState } from 'react';
import { Button, InputField } from '../../atoms';
import { Plus, Search } from '../../icons';
import { cssVar, smallScreenQuery } from '../../primitives';
import { dashboard, notebookList } from '../../styles';
import { fromQS, initialQS, keyQS, NotebookQS, toQS } from '../../utils';

type DashboardTopbarProps = {
  readonly onCreateNotebook?: () => void;

  readonly onPointerEnter?: () => void;
};

export const DashboardTopbar = ({
  onCreateNotebook = noop,

  onPointerEnter,
}: DashboardTopbarProps): ReturnType<React.FC> => {
  const [notebookQS] = useQueryParam<NotebookQS>(keyQS, initialQS);

  const [input, setInput] = useState('');

  const searchString = useMemo(() => {
    if (input === '') {
      console.log(`
      cleared or new:

      input       was ${input}

      notebookQS  was ${JSON.stringify(notebookQS)}

      fromQS      was ${JSON.stringify(fromQS(input, notebookQS))}

      `);
      return toQS(notebookQS);
    }

    const match =
      /^(\w+.*) (published:(public|private)|status:\w+|archived:(true|false))*$/.test(
        input
      );
    if (match) {
      const queryParams = fromQS(input, notebookQS);

      console.log(`
      matched:

      input       was ${input}

      notebookQS  was ${JSON.stringify(notebookQS)}

      queryParams was ${JSON.stringify(queryParams)}

      fromQS      was ${JSON.stringify(fromQS(input, notebookQS))}

      toQS        was ${JSON.stringify(toQS(queryParams))}

      `);

      const qs = toQS(queryParams);
      return qs;
    }
    return input;
  }, [input, notebookQS]);

  return (
    <div
      css={css({
        [smallScreenQuery]: {
          backgroundColor: cssVar('highlightColor'),
        },
      })}
    >
      <div css={dashboardTopbarWrapperStyles} onPointerEnter={onPointerEnter}>
        <div css={leftStyles}>
          <div
            css={{
              display: 'inline-flex',
              gap: 8,
              flexDirection: 'row',
              flexWrap: 'nowrap',
              alignItems: 'center',
              alignContent: 'center',
              justifyContent: 'center',
              height: '100%',
            }}
          >
            <span css={{ height: '18px', width: '18px' }}>
              <Search />
            </span>
            <span>
              <InputField
                type="search"
                placeholder="Search for notebooks, e.g. Cashflow review status:draft section:personal"
                value={searchString}
                onChange={setInput}
              ></InputField>
            </span>
          </div>
        </div>
        <div css={rightStyles}>
          <Button type="primary" size="extraSlim" onClick={onCreateNotebook}>
            <div
              css={{
                display: 'inline-flex',
                gap: 8,
                flexDirection: 'row',
                flexWrap: 'nowrap',
                alignItems: 'center',
                alignContent: 'center',
                justifyContent: 'center',
              }}
            >
              <span css={{ height: '18px', width: '18px' }}>
                <Plus />
              </span>
              <span>New Notebook</span>
            </div>
          </Button>
        </div>
      </div>
    </div>
  );
};

const dashboardTopbarWrapperStyles = css({
  padding: `
    ${dashboard.topPadding}
    ${notebookList.horizontalPadding}
  `,

  display: 'flex',
  justifyContent: 'space-between',
  columnGap: '32px',
  borderBottom: `1px solid ${cssVar('strongerHighlightColor')}`,

  flexWrap: 'wrap-reverse',
  rowGap: '32px',
  [smallScreenQuery]: {
    borderTop: `1px solid ${cssVar('strongerHighlightColor')}`,
    borderTopLeftRadius: '20px',
    borderTopRightRadius: '20px',
    backgroundColor: cssVar('backgroundColor'),
  },
});
const leftStyles = css({
  display: 'grid',
  alignItems: 'baseline',
  [smallScreenQuery]: {
    padding: '16px 16.5px',
    borderRadius: '6px',
  },
});
const rightStyles = css({
  display: 'grid',
  gridAutoFlow: 'column',
  alignItems: 'center',
  columnGap: '16px',
  [smallScreenQuery]: {
    display: 'none',
  },
});
