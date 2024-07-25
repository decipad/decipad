import { useActiveTabId } from '@decipad/editor-hooks';
import { PadAlias } from '@decipad/graphql-client';
import { NotebookMetaActionsReturn } from '@decipad/interfaces';
import { notebooks } from '@decipad/routing';
import { isServerSideRendering } from '@decipad/support';
import { css } from '@emotion/react';
import {
  cssVar,
  p13Regular,
  p14Medium,
  p14Regular,
} from 'libs/ui/src/primitives';
import { FC } from 'react';

type NotebookAliasesProps = {
  notebookId: string;
  notebookName: string;
  aliases: Omit<PadAlias, 'pad_id'>[];
  onRemoveAlias: NotebookMetaActionsReturn['onRemoveAlias'];
};

const wrapperStyles = css({
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
});

const titleStyles = css(p14Medium, {
  color: cssVar('textHeavy'),
});

const bodyStyles = css(p13Regular, {
  color: cssVar('textSubdued'),
});

const itemStyles = css({
  width: '100%',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: '8px',
  wordBreak: 'break-all',
});

const nameStyles = css(p14Regular, {
  color: cssVar('textHeavy'),
});

export const NotebookAliases: FC<NotebookAliasesProps> = ({
  notebookId,
  notebookName,
  aliases,
  onRemoveAlias,
}) => {
  const activeTabId = useActiveTabId();

  const link = (aliasId: string) =>
    isServerSideRendering()
      ? ''
      : new URL(
          notebooks({}).notebook({
            notebook: { id: notebookId, name: notebookName },
            tab: activeTabId,
            alias: aliasId,
          }).$,
          window.location.origin
        ).toString();

  return (
    <div css={wrapperStyles}>
      <p css={titleStyles}>Link analytics</p>
      <p css={bodyStyles}>
        Manage your created links, keep an eye on the interactions and insights
        generated from them.
      </p>
      {aliases.map(({ alias, id, annotations }) => (
        <div key={id} css={itemStyles}>
          <span css={nameStyles}>
            {alias} to {link(id)}
          </span>
          <span>{annotations?.length || 0}</span>
          <button
            onClick={() => onRemoveAlias(id)}
            className="text-xs text-gray-400 hover:text-gray-500"
          >
            Remove
          </button>
        </div>
      ))}
    </div>
  );
};
