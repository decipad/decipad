/* eslint-disable decipad/css-prop-named-variable */
import { format, fromUnixTime } from 'date-fns';
import { CaretDown, Close, Desktop, LineChart } from 'libs/ui/src/icons';
import { FC } from 'react';
import { EmptyPlaceholder } from './EmptyPlaceholder';
import * as S from './styles';
import { NotebookAliasesDetailProps } from './types';

const getMostFrequentDevice = (events: any[]) => {
  const deviceCount = events.reduce((acc, { parsedMeta }) => {
    const device = parsedMeta.device || 'unknown';
    acc[device] = (acc[device] || 0) + 1;
    return acc;
  }, {});

  return Object.entries(deviceCount).reduce(
    (previousMax, [device, count]) =>
      count > previousMax.count ? { device, count } : previousMax,
    { device: 'unknown', count: 0 }
  );
};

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
      <S.Item>
        <S.AliasContainer>
          <S.Alias>{alias}</S.Alias>
        </S.AliasContainer>

        <S.ActionContainer>
          {tab && icon && (
            <S.InsightContainer>
              <S.Insight>
                <S.InsightIcon>{icon}</S.InsightIcon>
                <span>{count || 0}</span>
              </S.Insight>
            </S.InsightContainer>
          )}
          <S.DeleteButton onClick={() => setOpenLinkAlias(null)}>
            <Close />
          </S.DeleteButton>
        </S.ActionContainer>
      </S.Item>

      {!hasEvents ? (
        <EmptyPlaceholder />
      ) : (
        <S.StyledAccordion type="single" collapsible>
          {Object.entries(groupedEvents).map(([identifier, userEvents]) => (
            <S.StyledItem key={identifier} value={identifier}>
              <S.StyledHeaderContainer>
                <S.AvatarContainer>
                  <S.RoundedIcon>
                    {/* Determine the most frequent device */}
                    {(() => {
                      const mostFrequentDevice =
                        getMostFrequentDevice(userEvents);
                      return (
                        <span title={mostFrequentDevice}>
                          {mostFrequentDevice === 'unknown' ? (
                            <Desktop />
                          ) : (
                            mostFrequentDevice
                          )}
                        </span>
                      );
                    })()}
                  </S.RoundedIcon>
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
                    <S.EventDataItem key={eventId}>
                      <S.EventDataTitle>
                        <span>{name}</span>
                        <S.EventDataDate>
                          {format(fromUnixTime(createdAt / 1000), `MMM do`)}
                        </S.EventDataDate>
                      </S.EventDataTitle>
                      <S.EventDataMeta>
                        {parsedMeta.browser && `${parsedMeta.browser} • `}
                        {parsedMeta.device && `${parsedMeta.device} • `}
                        {parsedMeta.language && `${parsedMeta.language} • `}
                        {parsedMeta.country || 'Unknown'}
                      </S.EventDataMeta>
                    </S.EventDataItem>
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
