/* eslint-disable decipad/css-prop-named-variable */

import { FC, useState } from 'react';
import { NotebookAliasesDetail } from './NotebookAliasesDetails';
import { NotebookAliasesList } from './NotebookAliasesList';
import * as S from './styles';
import type { AliasInfo, NotebookAliasesProps } from './types';

export const NotebookAliases: FC<NotebookAliasesProps> = ({
  notebookId,
  notebookName,
  aliases,
  onRemoveAlias,
}) => {
  const [openLinkAlias, setOpenLinkAlias] = useState<AliasInfo | null>(null);

  if (aliases.length === 0) {
    return null;
  }

  return (
    <div css={S.aliasesWrapperStyles}>
      {openLinkAlias ? (
        <NotebookAliasesDetail
          aliasMeta={openLinkAlias}
          setOpenLinkAlias={setOpenLinkAlias}
        />
      ) : (
        <>
          <div css={S.headerStyles}>
            <p css={S.titleStyles}>Link analytics</p>
            <p css={S.bodyStyles}>
              Manage your created links, keep an eye on the interactions and
              insights generated from them.
            </p>
          </div>
          <NotebookAliasesList
            notebookId={notebookId}
            notebookName={notebookName}
            aliases={aliases}
            setOpenLinkAlias={setOpenLinkAlias}
            onRemoveAlias={onRemoveAlias}
          />
        </>
      )}
    </div>
  );
};
