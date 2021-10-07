import { NoDocSyncEditor } from '@decipad/editor';
import { FC, useEffect } from 'react';

export function Playground(): ReturnType<FC> {
  useEffect(() => {
    return () => {
      localStorage.clear();
    };
  }, []);

  return <NoDocSyncEditor />;
}
