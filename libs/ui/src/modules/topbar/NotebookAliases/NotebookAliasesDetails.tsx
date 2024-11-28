/* eslint-disable decipad/css-prop-named-variable */
import { NotebookEventName, VALID_NOTEBOOK_EVENTS } from '@decipad/interfaces';
import { format, fromUnixTime } from 'date-fns';
import {
  CaretDown,
  Close,
  Desktop,
  Info,
  LineChart,
  Mobile,
  Tablet,
} from 'libs/ui/src/icons';
import { Tooltip } from 'libs/ui/src/shared';
import { FC } from 'react';
import { EmptyPlaceholder } from './EmptyPlaceholder';
import * as S from './styles';
import {
  infoIconStyles,
  tooltipContentStyles,
  tooltipTitleStyles,
} from './styles';
import {
  EventType,
  EventWithParsedMeta,
  NotebookAliasesDetailProps,
} from './types';

const getDeviceIcon = (device: string) => {
  switch (device) {
    case 'desktop':
      return <Desktop />;
    case 'tablet':
      return <Tablet />;
    case 'phone':
      return <Mobile />;
    default:
      return <Desktop />;
  }
};

const renderEvent = (event: EventType) => {
  if (isNotebookEventName(event.name)) {
    return <KnownEventDisplay event={event} />;
  }
  return <GenericEventDisplay event={event} />;
};

function isNotebookEventName(name: string): name is NotebookEventName {
  return VALID_NOTEBOOK_EVENTS.includes(name as NotebookEventName);
}

const KnownEventDisplay: FC<{ event: EventType }> = ({ event }) => {
  const { name, created_at: createdAt, parsedMeta } = event;
  const { name: varName, value: varValue } = parsedMeta;

  const getEventDescription = (eventName: string) => {
    switch (eventName) {
      case 'value_change':
        return `${varName || 'Value'} changed${
          varValue ? ` to: ${varValue}` : ''
        }`;
      case 'notebook_load':
        return 'Opened notebook';
      default:
        return eventName;
    }
  };

  const tooltipContent = (
    <>
      <div css={tooltipTitleStyles}>Event Details</div>
      <div css={tooltipContentStyles}>
        <div>Event: {name}</div>
        <div>
          Time: {format(fromUnixTime(createdAt / 1000), 'MMM do, h:mm a')}
        </div>
        {parsedMeta && (
          <>
            {parsedMeta.browser && <div>Browser: {parsedMeta.browser}</div>}
            {parsedMeta.device && <div>Device: {parsedMeta.device}</div>}
            {parsedMeta.language && <div>Language: {parsedMeta.language}</div>}
            {parsedMeta.country && <div>Country: {parsedMeta.country}</div>}
          </>
        )}
      </div>
    </>
  );

  return (
    <S.EventDataItem>
      <S.EventDataTitle>
        {getEventDescription(name)}
        <Tooltip
          trigger={
            <span css={infoIconStyles}>
              <Info />
            </span>
          }
        >
          {tooltipContent}
        </Tooltip>
        <S.EventDataDate>
          {format(fromUnixTime(createdAt / 1000), 'MMM do, h:mm a')}
        </S.EventDataDate>
      </S.EventDataTitle>
    </S.EventDataItem>
  );
};

const GenericEventDisplay: FC<{ event: EventType }> = ({ event }) => {
  return <KnownEventDisplay event={event} />;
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
      }, {} as Record<string, Array<EventWithParsedMeta>>)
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
          {Object.entries(groupedEvents).map(([identifier, userEvents]) => {
            const sortedEvents = [...userEvents].sort(
              (a, b) => b.created_at - a.created_at
            );

            return (
              <S.StyledItem key={identifier} value={identifier}>
                <S.StyledHeaderContainer>
                  {(() => {
                    const firstCronologicalEvent =
                      sortedEvents[sortedEvents.length - 1];
                    const latestEvent = sortedEvents[0];
                    const browser = latestEvent.parsedMeta.browser || 'Unknown';
                    const country = latestEvent.parsedMeta.country || 'Unknown';

                    return (
                      <>
                        <S.AvatarContainer>
                          <S.RoundedIcon>
                            <span
                              title={
                                firstCronologicalEvent.parsedMeta.device ||
                                'Unknown'
                              }
                            >
                              {getDeviceIcon(
                                firstCronologicalEvent.parsedMeta.device ||
                                  'Unknown'
                              )}
                            </span>
                          </S.RoundedIcon>
                        </S.AvatarContainer>
                        <S.StyledHeader>
                          {browser &&
                          browser !== 'Unknown' &&
                          country &&
                          country !== 'Unknown'
                            ? `${country} • ${browser}`
                            : 'Incognito'}
                        </S.StyledHeader>
                      </>
                    );
                  })()}
                  <S.StyledTrigger>
                    <S.AccordionChevron>
                      <CaretDown />
                    </S.AccordionChevron>
                  </S.StyledTrigger>
                </S.StyledHeaderContainer>

                <S.StyledContent>
                  {sortedEvents.map((event) => (
                    <div key={event.id}>{renderEvent(event)}</div>
                  ))}
                </S.StyledContent>
              </S.StyledItem>
            );
          })}
        </S.StyledAccordion>
      )}
    </div>
  );
};
