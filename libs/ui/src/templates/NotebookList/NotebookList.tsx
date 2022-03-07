import { css } from '@emotion/react';
import { ComponentProps, useState } from 'react';
import { Divider } from '../../atoms';
import {
  DragAndDropImportNotebook,
  EmptyWorkspaceCta,
  NotebookListItem,
} from '../../organisms';
import { cssVar, p13Regular, setCssVar } from '../../primitives';
import { notebookList } from '../../styles';
import { noop } from '../../utils';

const styles = css({
  padding: `${notebookList.verticalPadding} ${notebookList.horizontalPadding}`,
  display: 'grid',
});

type NotebookListProps = {
  readonly notebooks: ReadonlyArray<
    Pick<
      ComponentProps<typeof NotebookListItem>,
      'name' | 'description' | 'href' | 'exportHref' | 'exportFileName'
    > & { readonly id: string }
  >;
  readonly onDuplicate?: (id: string) => void;
  readonly onDelete?: (id: string) => void;
  readonly onExport?: (id: string) => void;
  readonly onImport?: (source: string) => Promise<void> | void;
  readonly onError?: (err: string) => void;
} & ComponentProps<typeof EmptyWorkspaceCta>;
export const NotebookList = ({
  notebooks,
  onDuplicate = noop,
  onDelete = noop,
  onImport = noop,
  onError = noop,
  ...props
}: NotebookListProps): ReturnType<React.FC> => {
  const [openActionsId, setOpenActionsId] = useState<string>();

  return (
    <div css={styles}>
      <DragAndDropImportNotebook onImport={onImport} onError={onError}>
        {notebooks.length ? (
          <div css={{ alignSelf: 'start' }}>
            <strong
              css={css(
                p13Regular,
                setCssVar('currentTextColor', cssVar('weakTextColor'))
              )}
            >
              Name
            </strong>
            <ol className="notebookList">
              {notebooks.map(({ id, ...notebook }, i) => (
                <li
                  key={id}
                  css={{
                    position: 'relative',
                    zIndex: openActionsId === id ? 1 : 0,
                  }}
                >
                  {i === 0 || <Divider />}
                  <NotebookListItem
                    {...notebook}
                    actionsOpen={openActionsId === id}
                    toggleActionsOpen={() =>
                      setOpenActionsId(openActionsId === id ? undefined : id)
                    }
                    onDuplicate={() => onDuplicate(id)}
                    onDelete={() => onDelete(id)}
                  />
                </li>
              ))}
            </ol>
          </div>
        ) : (
          <div css={{ alignSelf: 'center' }}>
            <EmptyWorkspaceCta {...props} />
          </div>
        )}
      </DragAndDropImportNotebook>
    </div>
  );
};
