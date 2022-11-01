import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import format from 'date-fns/format';
import { Divider } from '../../atoms';
import { Calendar } from '../../icons';
import { cssVar, p12Medium, p14Medium } from '../../primitives';
import { card } from '../../styles';

const styles = css({
  ...card.styles,
  padding: '6px 6px',
  width: '170px',
});
const actionStyles = css(p14Medium, {
  display: 'grid',
  borderRadius: '8px',
  '&:hover': {
    backgroundColor: cssVar('highlightColor'),
  },
  '& button, & a': {
    ...p14Medium,
    padding: '6px',
    lineHeight: '26px',
  },
});

const calendarIconStyles = css({
  display: 'inline-block',
  width: '16px',
  height: '13px',
  opacity: 0.5,
});

const creationDateStyles = css(p12Medium, {
  paddingTop: '8px',
  paddingLeft: '6px',
  verticalAlign: 'bottom',
  lineHeight: '30px',
  color: cssVar('weakerTextColor'),
});

interface NotebookListItemActionsProps {
  readonly href: string;
  readonly onDuplicate?: () => void;
  readonly onDelete?: () => void;
  readonly onExport?: () => void;
  readonly creationDate?: Date;
}
export const NotebookListItemActions = ({
  href,
  onDuplicate = noop,
  onDelete = noop,
  onExport = noop,
  creationDate,
}: NotebookListItemActionsProps): ReturnType<React.FC> => {
  return (
    <nav css={styles}>
      <ul>
        <li css={actionStyles}>
          <a
            href={href}
            onClick={(ev) => {
              ev.preventDefault();
              ev.stopPropagation();
              onExport();
            }}
          >
            Export
          </a>
        </li>
        <li css={actionStyles}>
          <button css={{ display: 'flex' }} onClick={onDuplicate}>
            Duplicate
          </button>
        </li>
        <li css={actionStyles}>
          <button
            onClick={onDelete}
            css={{ display: 'flex', alignItems: 'center' }}
          >
            Delete
          </button>
        </li>
        {creationDate && (
          <>
            <li>
              <Divider />
            </li>
            <li css={creationDateStyles}>
              <span css={calendarIconStyles}>
                <Calendar />
              </span>{' '}
              <span>{format(creationDate, 'E, MMM do Y')}</span>
            </li>
          </>
        )}
      </ul>
    </nav>
  );
};
