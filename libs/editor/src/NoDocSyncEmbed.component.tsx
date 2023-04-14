import { ReactEditor } from 'slate-react';
import { EditorLayout, LoadingFilter } from '@decipad/ui';
import {
  ComputerContextProvider,
  EditorChangeContextProvider,
  EditorReadOnlyContext,
  useComputer,
  useEditorUserInteractionsContext,
} from '@decipad/react-contexts';
import { createPlateEditor, Plate } from '@udecode/plate';
import { FC, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { MyValueEmbed } from '@decipad/editor-types';
import {
  TeleportEditor,
  NumberCatalog,
  BlockLengthSynchronizationProvider,
} from '@decipad/editor-components';
import { ClientEventsContext } from '@decipad/client-events';
import { Subject } from 'rxjs';
import { Tooltip } from './components';
import * as configuration from './configuration';
import {
  introNotebookEmbed,
  introNotebookEmbedSecond,
  introNotebookEmbedThird,
  introNotebookEmbedForth,
} from './exampleNotebooks';
import { useWriteLock } from './utils/useWriteLock';

export const NoDocSyncEmbedInternal: FC = () => {
  const computer = useComputer();
  const events = useContext(ClientEventsContext);

  const interactions = useEditorUserInteractionsContext();

  const containerRef = useRef<HTMLDivElement>(null);

  const editorPlugins = useMemo(
    () =>
      configuration.plugins({
        computer,
        readOnly: true,
        events,
        interactions,
      }),
    [computer, events, interactions]
  );

  const [editor] = useState(() =>
    createPlateEditor<MyValueEmbed>({ plugins: editorPlugins })
  );

  const [changeSubject] = useState(() => new Subject<undefined>());
  const onChange = useCallback(() => {
    // Make sure all components have been updated with the new change.
    setTimeout(() => {
      changeSubject.next(undefined);
    });
  }, [changeSubject]);

  const { isWritingLocked, lockWriting } = useWriteLock(editor as ReactEditor);

  return (
    <EditorChangeContextProvider changeSubject={changeSubject}>
      <EditorReadOnlyContext.Provider
        value={{ readOnly: isWritingLocked, lockWriting }}
      >
        <LoadingFilter loading={isWritingLocked}>
          <EditorLayout ref={containerRef}>
            <BlockLengthSynchronizationProvider editor={editor}>
              <TeleportEditor editor={editor}>
                <Plate<MyValueEmbed>
                  editor={editor}
                  onChange={onChange}
                  initialValue={introNotebookEmbed()}
                  readOnly={isWritingLocked}
                >
                  <NumberCatalog />
                  <Tooltip />
                </Plate>
              </TeleportEditor>
            </BlockLengthSynchronizationProvider>
          </EditorLayout>
        </LoadingFilter>
      </EditorReadOnlyContext.Provider>
    </EditorChangeContextProvider>
  );
};

export const NoDocSyncEmbedInternalSecond: FC = () => {
  const computer = useComputer();
  const events = useContext(ClientEventsContext);

  const interactions = useEditorUserInteractionsContext();

  const containerRef = useRef<HTMLDivElement>(null);

  const editorPlugins = useMemo(
    () =>
      configuration.plugins({
        computer,
        readOnly: true,
        events,
        interactions,
      }),
    [computer, events, interactions]
  );

  const [editor] = useState(() =>
    createPlateEditor<MyValueEmbed>({ plugins: editorPlugins })
  );

  const [changeSubject] = useState(() => new Subject<undefined>());
  const onChange = useCallback(() => {
    // Make sure all components have been updated with the new change.
    setTimeout(() => {
      changeSubject.next(undefined);
    });
  }, [changeSubject]);

  const { isWritingLocked, lockWriting } = useWriteLock(editor as ReactEditor);

  return (
    <EditorChangeContextProvider changeSubject={changeSubject}>
      <EditorReadOnlyContext.Provider value={{ readOnly: true, lockWriting }}>
        <LoadingFilter loading={isWritingLocked}>
          <EditorLayout ref={containerRef}>
            <BlockLengthSynchronizationProvider editor={editor}>
              <TeleportEditor editor={editor}>
                <Plate<MyValueEmbed>
                  editor={editor}
                  onChange={onChange}
                  initialValue={introNotebookEmbedSecond()}
                  readOnly={true}
                >
                  <NumberCatalog />
                  <Tooltip />
                </Plate>
              </TeleportEditor>
            </BlockLengthSynchronizationProvider>
          </EditorLayout>
        </LoadingFilter>
      </EditorReadOnlyContext.Provider>
    </EditorChangeContextProvider>
  );
};

export const NoDocSyncEmbedInternalThird: FC = () => {
  const computer = useComputer();
  const events = useContext(ClientEventsContext);

  const interactions = useEditorUserInteractionsContext();

  const containerRef = useRef<HTMLDivElement>(null);

  const editorPlugins = useMemo(
    () =>
      configuration.plugins({
        computer,
        readOnly: true,
        events,
        interactions,
      }),
    [computer, events, interactions]
  );

  const [editor] = useState(() =>
    createPlateEditor<MyValueEmbed>({ plugins: editorPlugins })
  );

  const [changeSubject] = useState(() => new Subject<undefined>());
  const onChange = useCallback(() => {
    // Make sure all components have been updated with the new change.
    setTimeout(() => {
      changeSubject.next(undefined);
    });
  }, [changeSubject]);

  const { isWritingLocked, lockWriting } = useWriteLock(editor as ReactEditor);

  return (
    <EditorChangeContextProvider changeSubject={changeSubject}>
      <EditorReadOnlyContext.Provider value={{ readOnly: true, lockWriting }}>
        <LoadingFilter loading={isWritingLocked}>
          <EditorLayout ref={containerRef}>
            <BlockLengthSynchronizationProvider editor={editor}>
              <TeleportEditor editor={editor}>
                <Plate<MyValueEmbed>
                  editor={editor}
                  onChange={onChange}
                  initialValue={introNotebookEmbedThird()}
                  readOnly={true}
                >
                  <NumberCatalog />
                  <Tooltip />
                </Plate>
              </TeleportEditor>
            </BlockLengthSynchronizationProvider>
          </EditorLayout>
        </LoadingFilter>
      </EditorReadOnlyContext.Provider>
    </EditorChangeContextProvider>
  );
};


export const NoDocSyncEmbedInternalForth: FC = () => {
  const computer = useComputer();
  const events = useContext(ClientEventsContext);

  const interactions = useEditorUserInteractionsContext();

  const containerRef = useRef<HTMLDivElement>(null);

  const editorPlugins = useMemo(
    () =>
      configuration.plugins({
        computer,
        readOnly: true,
        events,
        interactions,
      }),
    [computer, events, interactions]
  );

  const [editor] = useState(() =>
    createPlateEditor<MyValueEmbed>({ plugins: editorPlugins })
  );

  const [changeSubject] = useState(() => new Subject<undefined>());
  const onChange = useCallback(() => {
    // Make sure all components have been updated with the new change.
    setTimeout(() => {
      changeSubject.next(undefined);
    });
  }, [changeSubject]);

  const { isWritingLocked, lockWriting } = useWriteLock(editor as ReactEditor);

  return (
    <EditorChangeContextProvider changeSubject={changeSubject}>
      <EditorReadOnlyContext.Provider value={{ readOnly: true, lockWriting }}>
        <LoadingFilter loading={isWritingLocked}>
          <EditorLayout ref={containerRef}>
            <BlockLengthSynchronizationProvider editor={editor}>
              <TeleportEditor editor={editor}>
                <Plate<MyValueEmbed>
                  editor={editor}
                  onChange={onChange}
                  initialValue={introNotebookEmbedForth()}
                  readOnly={true}
                >
                  <NumberCatalog />
                  <Tooltip />
                </Plate>
              </TeleportEditor>
            </BlockLengthSynchronizationProvider>
          </EditorLayout>
        </LoadingFilter>
      </EditorReadOnlyContext.Provider>
    </EditorChangeContextProvider>
  );
};

export const NoDocSyncEmbed: FC = () => {
  return (
    <ComputerContextProvider>
      <NoDocSyncEmbedInternal />
    </ComputerContextProvider>
  );
};

export const NoDocSyncEmbedSecond: FC = () => {
  return (
    <ComputerContextProvider>
      <NoDocSyncEmbedInternalSecond />
    </ComputerContextProvider>
  );
};

export const NoDocSyncEmbedThird: FC = () => {
  return (
    <ComputerContextProvider>
      <NoDocSyncEmbedInternalThird />
    </ComputerContextProvider>
  );
};

export const NoDocSyncEmbedForth: FC = () => {
  return (
    <ComputerContextProvider>
      <NoDocSyncEmbedInternalForth />
    </ComputerContextProvider>
  );
};
