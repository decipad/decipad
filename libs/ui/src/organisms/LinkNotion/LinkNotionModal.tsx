import { FileType } from '@decipad/editor-types';
import { isValidURL } from '@decipad/ui';
import { css } from '@emotion/react';
import { ChangeEvent, FC, useMemo, useRef, useState } from 'react';
import { Button, TextAndIconButton } from '../../atoms';
import { Close } from '../../icons';
import { modalDialogStyles } from '../../molecules/Modal/Modal';
import { Tabs } from '../../molecules/Tabs/Tabs';
import { cssVar, p12Medium, p15Medium } from '../../primitives';
import { closeButtonStyles } from '../../styles/buttons';

interface LinkNotionModalProps {
  fileType?: FileType;
  onCancel: () => void;
  onLink: (file: any, uploadType: string) => void;
}

export const LinkNotionModal: FC<LinkNotionModalProps> = ({
  onCancel,
  onLink,
}) => {
  const [activeTab, setActiveTab] = useState('embed');
  const [fileName, setFileName] = useState('');

  return (
    <div css={allWrapperStyles}>
      <div css={titleWrapperStyles}>
        <div css={titleStyles}>{'Link a Notion database'}</div>
        <div css={iconStyles}>
          <div css={closeButtonStyles} role="button" onClick={onCancel}>
            <Close />
          </div>
        </div>
      </div>
      <div css={tabWrapStyles}>
        <Tabs variant>
          <TextAndIconButton
            key="tab-2"
            size="fit"
            text="Embed link"
            aria-selected={activeTab === 'embed'}
            variantHover
            notSelectedLook={activeTab !== 'embed'}
            color={'grey'}
            onClick={() => setActiveTab('embed')}
          />
        </Tabs>
      </div>
      <div css={importFileWrapperStyles}>
        <div css={importFileActionStyles}>
          <>
            <input
              data-testid="link-notion-input"
              css={inputStyles}
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
            />
            <Button
              testId="embed-notion-button"
              type="primary"
              onClick={() => onLink(fileName, 'notion-data')}
              disabled={!isValidURL(fileName)}
            >
              Embed
            </Button>
          </>
        </div>
        <span css={p12Medium}>
          You can also drag & drop, or copy & paste directly into the notebook.
        </span>
      </div>
    </div>
  );
};

const iconStyles = css({
  marginLeft: 'auto',

  height: '30px',

  display: 'flex',
  alignItems: 'center',
  justifyContent: 'end',

  div: {
    width: '16px',
    height: '16px',
  },
});

const inputStyles = css({
  background: cssVar('backgroundColor'),
  borderRadius: '6px',
  padding: '6px 12px',
  border: `1px solid ${cssVar('strongerHighlightColor')}`,

  width: '100%',
});

const importFileActionStyles = css({
  display: 'flex',
  gap: '8px',

  button: {
    flex: '0 0 120px',
  },
});

const importFileWrapperStyles = css({
  width: '100%',

  backgroundColor: cssVar('highlightColor'),
  borderRadius: '6px',

  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
  padding: '12px',
});

const wrapperStyles = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  padding: '32px',
  gap: '12px',
});

const titleStyles = css(p15Medium, {
  lineHeight: '30px',
  paddingLeft: '5px',
  paddingRight: '15px',
  width: '100%',
});

const titleWrapperStyles = css({
  color: cssVar('strongTextColor'),
  height: '30px',
  width: '100%',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'end',
});

const tabWrapStyles = css({
  width: '100%',
});

const allWrapperStyles = [wrapperStyles, modalDialogStyles];
