import {
  ELEMENT_INTEGRATION,
  createMyPlateEditor,
} from '@decipad/editor-types';
import { nanoid } from 'nanoid';
import { createNormalizeIntegrationBlock } from './createIntegrationBlockNormalizer';

describe('Create Integration Block Normalizer', () => {
  let editor = createMyPlateEditor();

  beforeEach(() => {
    editor = createMyPlateEditor({
      plugins: [createNormalizeIntegrationBlock],
    });
  });

  it('Adds typeMappings if missing from block', () => {
    editor.children = [
      {
        type: ELEMENT_INTEGRATION,
        id: nanoid(),
        children: [{ text: '' }],
        integrationType: {},
      } as any,
    ];

    editor.normalize({ force: true });

    expect(editor.children).toMatchObject([
      {
        children: [
          {
            text: '',
          },
        ],
        id: expect.any(String),
        typeMappings: [],
        integrationType: {},
        type: 'integration-block',
      },
    ]);
  });

  it('fix latestResult and time of last run move', () => {
    editor.children = [
      {
        type: ELEMENT_INTEGRATION,
        id: nanoid(),
        children: [{ text: '' }],
        typeMappings: [],
        integrationType: {
          type: 'notion',
          latestResult: 'result',
          timeOfLastRun: 'bruh',
          notionUrl:
            'http://localhost/api/externaldatasources/notion/56a46e9f8d6d49e082641b7bd081fe65/data',
        },
      } as any,
    ];

    editor.normalize({ force: true });

    expect(editor.children).toMatchObject([
      {
        children: [
          {
            text: '',
          },
        ],
        integrationType: {
          url: 'http://localhost/api/externaldatasources/notion/56a46e9f8d6d49e082641b7bd081fe65/data',
          type: 'notion',
        },
        latestResult: 'result',
        timeOfLastRun: 'bruh',
        type: 'integration-block',
        typeMappings: [],
      },
    ]);
  });
});
