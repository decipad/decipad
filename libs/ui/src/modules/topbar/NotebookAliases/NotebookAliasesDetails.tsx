/* eslint-disable decipad/css-prop-named-variable */
import { NotebookEventName, VALID_NOTEBOOK_EVENTS } from '@decipad/interfaces';
import { format, fromUnixTime } from 'date-fns';
import {
  CaretDown,
  Close,
  Desktop,
  LineChart,
  Mobile,
  Tablet,
} from 'libs/ui/src/icons';
import { FC } from 'react';
import { EmptyPlaceholder } from './EmptyPlaceholder';
import * as S from './styles';
import {
  DeviceCount,
  EventType,
  EventWithParsedMeta,
  NotebookAliasesDetailProps,
} from './types';

const getMostFrequentDevice = (events: EventWithParsedMeta[]) => {
  const deviceCount = events.reduce((acc, { parsedMeta }) => {
    const { device } = parsedMeta;
    if (
      device &&
      (device === 'Desktop' || device === 'Mobile' || device === 'Tablet')
    ) {
      acc[device] = (acc[device] || 0) + 1;
    }
    return acc;
  }, {} as DeviceCount);

  return Object.entries(deviceCount).reduce(
    (previousMax, [device, count]) =>
      count > previousMax.count ? { device, count } : previousMax,
    { device: 'Desktop', count: 0 }
  );
};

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
  return (
    <S.EventDataItem>
      <S.EventDataTitle>
        <span>{name} 📊</span>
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
  );
};

const GenericEventDisplay: FC<{ event: EventType }> = ({ event }) => {
  const { name, created_at: createdAt, parsedMeta } = event;
  return (
    <S.EventDataItem>
      <S.EventDataTitle>
        <span>{name} lol</span>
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
          {Object.entries(groupedEvents).map(([identifier, userEvents]) => (
            <S.StyledItem key={identifier} value={identifier}>
              <S.StyledHeaderContainer>
                {(() => {
                  const mostFrequentDevice = getMostFrequentDevice(userEvents);
                  const latestEvent = userEvents[0];
                  const browser = latestEvent.parsedMeta.browser || 'Unknown';
                  const country = latestEvent.parsedMeta.country || 'Unknown';

                  return (
                    <>
                      <S.AvatarContainer>
                        <S.RoundedIcon>
                          <span title={mostFrequentDevice.device}>
                            {getDeviceIcon(mostFrequentDevice.device)}
                          </span>
                        </S.RoundedIcon>
                      </S.AvatarContainer>
                      <S.StyledHeader>
                        {`${browser} • ${country}`}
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
                {userEvents.map((event) => (
                  <div key={event.id}>{renderEvent(event)}</div>
                ))}
              </S.StyledContent>
            </S.StyledItem>
          ))}
        </S.StyledAccordion>
      )}
    </div>
  );
};
