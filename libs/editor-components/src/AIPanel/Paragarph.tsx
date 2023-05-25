import { useState } from 'react';
import { Title, Form, Suggestion, Container } from './shared-components';
import { useRdFetch } from './hooks';

export const ParagraphAIPanel = ({
  paragraph,
  updateParagraph,
  toggle,
}: {
  paragraph: string;
  updateParagraph: (s: string) => void;
  toggle: () => void;
}) => {
  const [prompt, setPrompt] = useState('');
  const [rd, fetch] = useRdFetch<'rewrite-paragraph'>(
    '/api/ai/rewrite-paragraph'
  );

  const handleSubmit = () => {
    fetch({ prompt, paragraph });
  };

  return (
    <Container toggle={toggle}>
      <Title>Rewrite paragraph with AI</Title>
      <Form
        handleSubmit={handleSubmit}
        prompt={prompt}
        setPrompt={setPrompt}
        disabled={rd.status === 'loading'}
      />
      <Suggestion
        completionRd={rd}
        useSuggestion={updateParagraph}
        regenerate={handleSubmit}
      />
    </Container>
  );
};
