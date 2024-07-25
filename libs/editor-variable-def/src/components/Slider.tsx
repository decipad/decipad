import type { PlateComponent } from '@decipad/editor-types';
import { ClientEventsContext } from '@decipad/client-events';
import { ELEMENT_SLIDER } from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import {
  useAnnotations,
  useIsEditorReadOnly,
  useNotebookId,
} from '@decipad/react-contexts';
import { Slider as UISlider } from '@decipad/ui';
import { useCallback, useContext } from 'react';
import { useVariableEditorContext } from './VariableEditorContext';
import { useOnSliderChange } from '../hooks';
import {
  useCreateAnnotationMutation,
  useRecordPadEventMutation,
} from '@decipad/graphql-client';
import { useParentNodeEntry } from '@decipad/editor-hooks';

const getAnonMeta = async () => {
  const getBrowserName = (userAgent: string) => {
    // The order matters here, and this may report false positives for unlisted browsers.

    if (userAgent.includes('Firefox')) {
      // "Mozilla/5.0 (X11; Linux i686; rv:104.0) Gecko/20100101 Firefox/104.0"
      return 'Mozilla Firefox';
    }
    if (userAgent.includes('SamsungBrowser')) {
      // "Mozilla/5.0 (Linux; Android 9; SAMSUNG SM-G955F Build/PPR1.180610.011) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/9.4 Chrome/67.0.3396.87 Mobile Safari/537.36"
      return 'Samsung Internet';
    }
    if (userAgent.includes('Opera') || userAgent.includes('OPR')) {
      // "Mozilla/5.0 (Macintosh; Intel Mac OS X 12_5_1) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/104.0.0.0 Safari/537.36 OPR/90.0.4480.54"
      return 'Opera';
    }
    if (userAgent.includes('Edge')) {
      // "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.36 Edge/16.16299"
      return 'Microsoft Edge (Legacy)';
    }
    if (userAgent.includes('Edg')) {
      // "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/104.0.0.0 Safari/537.36 Edg/104.0.1293.70"
      return 'Microsoft Edge (Chromium)';
    }
    if (userAgent.includes('Chrome')) {
      // "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/104.0.0.0 Safari/537.36"
      return 'Google Chrome or Chromium';
    }
    if (userAgent.includes('Safari')) {
      // "Mozilla/5.0 (iPhone; CPU iPhone OS 15_6_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.6 Mobile/15E148 Safari/604.1"
      return 'Apple Safari';
    }
    return 'unknown';
  };

  if (typeof window === 'undefined') {
    return 'Unknown location using Unknown device and Unknown browser';
  }
  // Get browser information
  const browser = getBrowserName(navigator.userAgent);

  // Determine device type based on userAgent
  const { userAgent } = navigator;

  let device = 'Desktop';
  if (/Mobi|Android/i.test(userAgent)) {
    device = 'Mobile';
  } else if (/Tablet|iPad/i.test(userAgent)) {
    device = 'Tablet';
  }

  let city = 'Unknown location';

  const getData = async () => {
    try {
      const response = await fetch(`http://ip-api.com/json/`);
      const data = await response.json();
      city = data.city;
    } catch (error) {
      console.error('Error fetching city data:', error);
    }
  };

  await getData();

  return `Someone from ${city} using ${device} ${browser}`;
};

export const Slider: PlateComponent = ({ attributes, element, children }) => {
  assertElementType(element, ELEMENT_SLIDER);
  const [value, onChange, setSyncValues] = useOnSliderChange(element);

  const parentEntry = useParentNodeEntry(element);

  const notebookId = useNotebookId();

  const [, createAnnotation] = useCreateAnnotationMutation();
  const [, recordPadEvent] = useRecordPadEventMutation();

  const { aliasId } = useAnnotations();

  // Analytics
  const userEvents = useContext(ClientEventsContext);
  const isReadOnly = useIsEditorReadOnly();
  const onCommit = useCallback(async () => {
    const meta = await getAnonMeta();
    if (parentEntry && isReadOnly && aliasId) {
      await recordPadEvent({
        padId: notebookId,
        aliasId,
        event: 'value_change',
        meta,
        data: `Changed slider "${parentEntry[0].children[0].children[0].text}" value`,
      });
      await createAnnotation({
        type: 'suggestion',
        aliasId,
        meta,
        content: `### ${parentEntry[0].children[0].children[0].text} ${value} `,
        blockId: parentEntry[0].id,
        padId: notebookId,
      });
    }
    setSyncValues(true);
    userEvents({
      segmentEvent: {
        type: 'action',
        action: 'widget value updated',
        props: {
          variant: 'slider',
          isReadOnly,
        },
      },
      gaEvent: {
        category: 'widget',
        action: 'widget value updated',
        label: 'slider',
      },
    });
  }, [
    isReadOnly,
    userEvents,
    setSyncValues,
    value,
    parentEntry,
    createAnnotation,
    recordPadEvent,
    aliasId,
    notebookId,
  ]);

  const { color } = useVariableEditorContext();

  return (
    <div {...attributes} contentEditable={false}>
      {children}
      <UISlider
        {...element}
        min={Number(element.min)}
        max={Number(element.max)}
        step={Number(element.step)}
        onChange={async (e) => {
          setSyncValues(false);
          onChange(e);
        }}
        value={value ?? 0}
        color={color}
        onCommit={onCommit}
      />
    </div>
  );
};
