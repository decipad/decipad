import { FC, useEffect } from 'react';
import styled from '@emotion/styled';
import { NoDocSyncEditor } from '@decipad/editor';

const Wrapper = styled('div')({
  padding: '32px',
  boxSizing: 'border-box',
});

const TopBar = styled('div')({
  width: '100%',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
});

const EditorWrapper = styled('div')({
  maxWidth: '120ch',
  margin: '0 auto',
  paddingTop: '16px',
});

export function Playground(): ReturnType<FC> {
  useEffect(() => {
    return () => {
      localStorage.clear();
    };
  }, []);

  return (
    <Wrapper>
      <TopBar>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <h1>Decipad Playground</h1>
        </div>
      </TopBar>
      <EditorWrapper>
        <NoDocSyncEditor />
      </EditorWrapper>
    </Wrapper>
  );
}
