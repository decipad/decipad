import React from 'react';
import { CodeBlockElement } from '@udecode/slate-plugins';
import { Box, useColorModeValue } from '@chakra-ui/react';
import { RenderElementProps } from 'slate-react';
import { Result } from './Result';

export const CodeBlock = ({
  attributes,
  children,
  element,
}: RenderElementProps): JSX.Element => {
  const bg = useColorModeValue('gray.100', 'gray.700');
  const blockId = (element as any).id ?? '';

  return (
    <Box>
      <CodeBlockElement bg={bg} {...attributes}>
        {children}
      </CodeBlockElement>
      {blockId && <Result blockId={blockId} />}
    </Box>
  );
};
