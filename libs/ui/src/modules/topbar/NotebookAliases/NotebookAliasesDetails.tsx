/* eslint-disable decipad/css-prop-named-variable */
import { format, fromUnixTime } from 'date-fns';
import { CaretDown, Close, LineChart } from 'libs/ui/src/icons';
import { Avatar } from 'libs/ui/src/shared';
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
    events &&
    Array.isArray(events) &&
    typeof events.map === 'function' &&
    events.length > 0;
  let icon;
  let count;

  // Group events by stableIdentifier
  const groupedEvents = hasEvents
    ? events.reduce((acc, event) => {
        let parsedMeta: { stableIdentifier?: string } = {};
        try {
          parsedMeta = JSON.parse(event.meta || '{}');
        } catch (e) {
          console.error('Failed to parse meta:', e);
        }

        const identifier = parsedMeta.stableIdentifier || 'unknown';
        if (!acc[identifier]) {
          acc[identifier] = [];
        }
        acc[identifier].push({ ...event, parsedMeta });
        return acc;
      }, {} as Record<string, Array<any>>)
    : {};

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
        <S.StyledAccordion type="single" collapsible>
          {Object.entries(groupedEvents).map(([identifier, userEvents]) => (
            <S.StyledItem key={identifier} value={identifier}>
              <S.StyledHeaderContainer>
                <S.AvatarContainer>
                  <Avatar
                    name={'hello'}
                    imageHash={'sss'}
                    useSecondLetter={true}
                  />
                </S.AvatarContainer>
                <S.StyledHeader>
                  {/* Display user identifier and event count */}
                  User ({userEvents.length} events)
                </S.StyledHeader>
                <S.StyledTrigger>
                  <S.AccordionChevron>
                    <CaretDown />
                  </S.AccordionChevron>
                </S.StyledTrigger>
              </S.StyledHeaderContainer>

              <S.StyledContent>
                {userEvents.map(
                  ({
                    name,
                    created_at: createdAt,
                    parsedMeta,
                    id: eventId,
                  }) => (
                    <div css={S.eventDataItemStyles} key={eventId}>
                      <p css={S.eventDataItemTitleStyles}>
                        <span>{name}</span>
                        <span css={S.eventDataItemDateStyles}>
                          {format(fromUnixTime(createdAt / 1000), `MMM do`)}
                        </span>
                      </p>
                      <p css={S.eventDataItemMetaStyles}>
                        {parsedMeta.browser && `${parsedMeta.browser} • `}
                        {parsedMeta.device && `${parsedMeta.device} • `}
                        {parsedMeta.language && `${parsedMeta.language} • `}
                        {parsedMeta.country || 'Unknown'}
                      </p>
                    </div>
                  )
                )}
              </S.StyledContent>
            </S.StyledItem>
          ))}
        </S.StyledAccordion>
      )}
    </div>
  );
};
