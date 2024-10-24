/* eslint-disable decipad/css-prop-named-variable */
import { format, fromUnixTime } from 'date-fns';
import { Close } from 'libs/ui/src/icons';
import { FC } from 'react';
import * as S from './styles';
import { NotebookAliasesDetailProps } from './types';

export const NotebookAliasesDetail: FC<NotebookAliasesDetailProps> = ({
  aliasMeta,
  setOpenLinkAlias,
}) => {
  const { alias } = aliasMeta;
  return (
    <div>
      <div css={S.itemStyles}>
        <div css={S.aliasContainerStyles}>
          <span css={S.aliasStyles}>{alias}</span>
        </div>

        <div css={S.actionContainerStyles}>
          <button
            css={S.deleteButtonStyles}
            onClick={() => setOpenLinkAlias(null)}
          >
            <Close />
          </button>
        </div>
      </div>
      {aliasMeta.events &&
        aliasMeta.events.map(
          ({ name, created_at: createdAt, meta, id: eventId }) => (
            <div css={S.eventDataItemStyles} key={eventId}>
              <p css={S.eventDataItemTitleStyles}>
                <span>{name}</span>
                <span css={S.eventDataItemDateStyles}>
                  {format(fromUnixTime(createdAt / 1000), `MMM do`)}
                </span>
              </p>
              <p css={S.eventDataItemMetaStyles}>{meta}</p>
            </div>
          )
        )}
    </div>
  );
};
