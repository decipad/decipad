import { useState } from 'react';
import { Container, Title, Form, Suggestion } from './shared-components';
import { useRdFetch } from './hooks';

export const LiveQueryPrompt = ({
  id,
  updateQueryText,
  toggle,
}: {
  id: string;
  updateQueryText: (s: string) => void;
  toggle: () => void;
}) => {
  const [prompt, setPrompt] = useState('');
  const [rd, fetch] = useRdFetch<'generate-sql'>(`/api/ai/generate-sql/${id}`);
  if (!id) {
    return null;
  }
  const handleSubmit = () => {
    fetch(prompt);
  };

  return (
    <Container toggle={toggle}>
      <Title>Generate SQL query with AI</Title>
      <Form
        handleSubmit={handleSubmit}
        prompt={prompt}
        setPrompt={setPrompt}
        disabled={rd.status === 'loading'}
      />
      <Suggestion
        completionRd={rd}
        useSuggestion={(s) => {
          toggle();
          updateQueryText(s);
        }}
      />
    </Container>
  );
};
