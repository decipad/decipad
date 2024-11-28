import { ClientEventsContext } from '@decipad/client-events';
import { useParentNodeEntry } from '@decipad/editor-hooks';
import type { PlateComponent } from '@decipad/editor-types';
import { ELEMENT_SLIDER, ELEMENT_VARIABLE_DEF } from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import {
  useCreateAnnotationMutation,
  useRecordPadEventMutation,
} from '@decipad/graphql-client';
import { useIsEditorReadOnly, useNotebookId } from '@decipad/react-contexts';
import { useNotebookRoute } from '@decipad/routing';
import { Slider as UISlider } from '@decipad/ui';
import { getAnonUserMetadata } from '@decipad/utils';
import { useCallback, useContext } from 'react';
import { useOnSliderChange } from '../hooks';
import { useVariableEditorContext } from './VariableEditorContext';

export const Slider: PlateComponent = ({ attributes, element, children }) => {
  assertElementType(element, ELEMENT_SLIDER);
  const [value, onChange, setSyncValues] = useOnSliderChange(element);

  const parentEntry = useParentNodeEntry(element);
  const parentElement = parentEntry && parentEntry[0];

  const notebookId = useNotebookId();

  const [, createAnnotation] = useCreateAnnotationMutation();
  const [, recordPadEvent] = useRecordPadEventMutation();

  const { aliasId } = useNotebookRoute();

  // Analytics
  const userEvents = useContext(ClientEventsContext);
  const isReadOnly = useIsEditorReadOnly();
  const onCommit = useCallback(async () => {
    assertElementType(parentElement, ELEMENT_VARIABLE_DEF);

    if (parentElement && isReadOnly && aliasId) {
      const metadata = {
        ...(await getAnonUserMetadata()),
        smartReference: parentElement.smartReference,
        name: parentElement.children[0].children[0].text,
        value,
      };
      const meta = JSON.stringify(metadata);

      // Record events in parallel
      await Promise.all([
        recordPadEvent({
          padId: notebookId,
          aliasId,
          name: 'value_change',
          meta,
        }),
        createAnnotation({
          type: 'suggestion',
          aliasId,
          meta,
          content: `${parentElement.children[0].children[0].text}, ${value}`,
          blockId: parentElement.id ?? '',
          padId: notebookId,
        }),
      ]);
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
    createAnnotation,
    recordPadEvent,
    aliasId,
    notebookId,
    parentElement,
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
