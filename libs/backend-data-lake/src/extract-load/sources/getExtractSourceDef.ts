import { z } from 'zod';
import { DataSource } from '../../types';
import hubspotSource from './hubspot/hubspotSource.json';
import { ExtractSourceDefinition } from './types';

const sourceDefParser = z.object({
  sourceType: z.string(),
});

export const getExtractSourceDef = (
  sourceType: DataSource
): ExtractSourceDefinition => {
  switch (sourceType) {
    case 'hubspot': {
      return sourceDefParser.parse(hubspotSource);
    }
  }
};
