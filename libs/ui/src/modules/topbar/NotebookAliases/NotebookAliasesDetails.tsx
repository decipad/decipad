/* eslint-disable decipad/css-prop-named-variable */
import { format, fromUnixTime } from 'date-fns';
import { Close, LineChart } from 'libs/ui/src/icons';
import { FC } from 'react';
import { EmptyPlaceholder } from './EmptyPlaceholder';
import * as S from './styles';
import { NotebookAliasesDetailProps } from './types';

export const NotebookAliasesDetail: FC<NotebookAliasesDetailProps> = ({
  aliasMeta,
  setOpenLinkAlias,
}) => {
  const { alias, tab, events } = aliasMeta;

  const hasEvents =
    aliasMeta.events &&
    Array.isArray(aliasMeta.events) &&
    typeof aliasMeta.events.map === 'function' &&
    aliasMeta.events.length > 0;
  let icon;
  let count;

  switch (tab) {
    case 'analytics':
      icon = <LineChart />;
      count = events?.length || 0;
      break;
  }
  return (
    <div>
      <div css={S.itemStyles}>
        <div css={S.aliasContainerStyles}>
          <span css={S.aliasStyles}>{alias}</span>
        </div>

        <div css={S.actionContainerStyles}>
          {tab && icon && (
            <div css={S.insightContainerStyles}>
              <div css={S.insightStyles}>
                <span css={S.insightIconStyles}>{icon}</span>
                <span>{count || 0}</span>
              </div>
            </div>
          )}
          <button
            css={S.deleteButtonStyles}
            onClick={() => setOpenLinkAlias(null)}
          >
            <Close />
          </button>
        </div>
      </div>
      {!hasEvents ? (
        <EmptyPlaceholder />
      ) : (
        aliasMeta.events?.map(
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
        )
      )}
    </div>
  );
};
