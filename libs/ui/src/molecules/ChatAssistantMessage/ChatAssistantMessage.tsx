/* eslint decipad/css-prop-named-variable: 0 */

import {
  Chevron,
  Code,
  DeciAI,
  DownArrow,
  Duplicate,
  UpArrow,
} from '../../icons';
import {
  componentCssVars,
  cssVar,
  p13Medium,
  p14Regular,
} from '../../primitives';

import { AssistantMessage } from '@decipad/react-contexts';
import { ChatMarkdownRenderer } from '../ChatMarkdownRenderer/ChatMarkdownRenderer';
import { css } from '@emotion/react';
import copyToClipboard from 'copy-to-clipboard';
import { Button, InputField, Tooltip } from '../../atoms';
import { IntegrationMessageData } from '@decipad/utils';
import { useState } from 'react';
import { U } from 'libs/language/src/utils';

const wrapperStyles = css({
  display: 'flex',
  padding: '8px 0px',
  gap: 4,
});

const avatarStyles = css({
  width: 28,
  height: 28,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  margin: '4px 0px',
  flexShrink: 0,
  borderRadius: '50%',
  backgroundColor: componentCssVars('AIAssistantBackgroundColor'),

  '& svg': {
    width: 16,
    height: 16,

    '& path': {
      fill: componentCssVars('AIAssistantTextColor'),
    },
  },
});

const contentStyles = css(p14Regular, {
  position: 'relative',
  width: '100%',
  lineHeight: '20px',
  padding: '2px 0px',
  color: cssVar('textHeavy'),
  borderRadius: 12,
  display: 'grid',
  gridTemplateColumns: 'auto 40px',
});

const buttonStyles = css(p13Medium, {
  height: 24,
  width: 24,
  margin: 4,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: 6,
  cursor: 'pointer',

  '& > svg': {
    width: 16,
    height: 16,
  },

  '&:hover': {
    backgroundColor: cssVar('backgroundDefault'),
  },

  '&:active': {
    backgroundColor: cssVar('backgroundHeavy'),
  },
});

const codeContainerStyles = css({});

const codeHeaderStyles = css({
  display: 'flex',
  padding: '4px 2px 4px 4px',
  justifyContent: 'space-between',
  alignItems: 'center',
  alignSelf: 'stretch',
  height: 20,
  borderRadius: 4,
  // background: cssVar('ButtonBorderlessDefaultBackground'),
  svg: {
    height: '100%',
    marginRight: 4,
  },
});

const showCodeButtonStyles = css({
  marginLeft: 'auto',
  display: 'grid',
  gridTemplateColumns: 'auto 1fr',
  '& > svg': {
    height: 16,
    width: 16,
  },
});

const codeStyles = css({
  overflowX: 'scroll',
});

const formStyles = css({
  display: 'grid',
  gap: 8,
  gridTemplateColumns: 'auto 1fr',
  padding: 8,
  width: '100%',
});

const buttonContainerStyles = css({
  // display: 'inline-flex',
  justifyContent: 'flex-start',
  padding: 8,
  gap: 8,
});

const Integration = ({
  fnName,
  jsDocParams,
  envVars,
  params,
  functionBody,
}: IntegrationMessageData) => {
  const [showCode, setShowCode] = useState(false);
  const [paramFields, setParamFields] = useState(new Map<string, string>());
  const [envVarFields, setEnvVarFields] = useState(new Map<string, string>());

  return (
    <div>
      <div css={codeContainerStyles}>
        <div css={codeHeaderStyles}>
          <Code />
          Code
          <button
            onClick={() => setShowCode(!showCode)}
            css={showCodeButtonStyles}
          >
            {showCode ? 'Hide' : 'Show'}
            <Chevron type={showCode ? 'collapse' : 'expand'} />
          </button>
        </div>
        {showCode && (
          <pre css={codeStyles}>
            <code>{functionBody}</code>
          </pre>
        )}
      </div>
      <form css={formStyles}>
        {params.map((param) => {
          if (!jsDocParams) return null;
          const jsDocParam = jsDocParams.get(param);
          const type = jsDocParam?.type || 'string';
          const description = jsDocParam?.description || '';
          const value = paramFields.get(param) || '';
          return (
            <>
              <label>{param}</label>
              <InputField
                value={value}
                onChange={(text) => {
                  setParamFields((fields) => {
                    const newFields = new Map(fields);
                    newFields.set(param, text);
                    return newFields;
                  });
                }}
                placeholder={description}
                size="small"
              />
            </>
          );
        })}
        {envVars.map((envVar) => {
          const value = envVarFields.get(envVar) || '';
          return (
            <>
              <label>{envVar}</label>
              <InputField
                type="password"
                value={value}
                onChange={(text) => {
                  setEnvVarFields((fields) => {
                    const newFields = new Map(fields);
                    newFields.set(envVar, text);
                    return newFields;
                  });
                }}
                size="small"
              />
            </>
          );
        })}
      </form>
      <div css={buttonContainerStyles}>
        <Button type="primary" size="extraExtraSlim">
          Run
        </Button>
        <Button type="primary" size="extraExtraSlim" disabled>
          Insert
        </Button>
      </div>
    </div>
  );
};

type Props = {
  readonly message: AssistantMessage;
};

export const ChatAssistantMessage: React.FC<Props> = ({ message }) => {
  const { content } = message.integrationData
    ? message.integrationData
    : message;

  return (
    <div css={wrapperStyles}>
      <div css={avatarStyles}>
        <DeciAI />
      </div>
      <div css={contentStyles}>
        <ChatMarkdownRenderer content={content} />

        <Tooltip
          trigger={
            <button
              onClick={() => copyToClipboard(content || '')}
              css={buttonStyles}
              data-testid="copy-button"
            >
              <Duplicate />
            </button>
          }
        >
          Copy response to clipboard
        </Tooltip>
        {message.integrationData && (
          <Integration {...message.integrationData} />
        )}
      </div>
    </div>
  );
};
