import { CodeBlockElement } from '@udecode/slate-plugins';
import { Box } from '@chakra-ui/react';
import { RenderElementProps } from 'slate-react';
import { Result } from './Result.component';

export const CodeBlock = ({
  attributes,
  children,
  element,
}: RenderElementProps & { element: {id: string}}): JSX.Element => {
  // const bg = useColorModeValue('gray.100', 'gray.700');
  const blockId = (element as any).id ?? '';

  return (
    <Box>
      <CodeBlockElement attributes={attributes} element={{...element, type: 'code_block'}}>
        {children}
      </CodeBlockElement>
      {blockId && <Result blockId={blockId} />}
    </Box>
  );
};
