import { MessageBlock, isValidURL } from '@decipad/ui';
import { css } from '@emotion/react';
import { ChangeEvent, FC, useMemo, useRef, useState } from 'react';
import { Button, TextAndIconButton } from '../../atoms';
import { AnnotationWarning, Close } from '../../icons';
import { Tabs } from '../../molecules/Tabs/Tabs';
import {
  cssVar,
  grey500,
  p12Medium,
  p13Bold,
  p15Medium,
} from '../../primitives';

interface UploadFileModalProps {
  fileType?: string;
  onCancel: () => void;
  onUpload: (file: any, uploadType: string) => void;
}

export const UploadFileModal: FC<UploadFileModalProps> = ({
  fileType,
  onCancel,
  onUpload,
}) => {
  const MAX_IMAGE_SIZE = 1_000_000;
  const MAX_IMAGE_LABEL = `${MAX_IMAGE_SIZE / 1_000_000}MB`;

  const getTitle = (): string => {
    switch (fileType) {
      case 'image':
        return 'Upload an image';
      case 'csv':
        return 'Upload a CSV file';
      default:
        return 'Upload a file';
    }
  };
  const [activeTab, setActiveTab] = useState('upload');
  const [fileName, setFileName] = useState('');

  const stringPerUploadImageType = useMemo(() => {
    return activeTab === 'upload'
      ? { button: 'Choose file', label: 'Upload a file from your computer' }
      : { button: 'Embed image', label: 'Paste a URL from the Web' };
  }, [activeTab]);

  const handleFileChange = (evt: ChangeEvent<HTMLInputElement>) => {
    const files = evt?.target?.files;
    const uploadFile = files && files[0];
    if (uploadFile) {
      const { size } = uploadFile;
      if (size > MAX_IMAGE_SIZE) {
        // show message with file size
      }

      onUpload(uploadFile, 'upload');
    } else {
      // no file selected
    }
  };
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div css={wrapperStyles}>
      <div css={titleWrapperStyles}>
        <div css={titleStyles}>{getTitle()}</div>
        <div css={iconStyles}>
          <div role="button" onClick={onCancel}>
            <Close />
          </div>
        </div>
      </div>
      <div css={tabWrapStyles}>
        <Tabs variant>
          <TextAndIconButton
            key="tab-1"
            size="fit"
            text="Upload"
            variantHover
            aria-selected={activeTab === 'upload'}
            notSelectedLook={activeTab !== 'upload'}
            color={activeTab === 'upload' ? 'grey' : 'transparent'}
            onClick={() => setActiveTab('upload')}
          />
          <TextAndIconButton
            key="tab-2"
            size="fit"
            text="Embed link"
            aria-selected={activeTab === 'embed'}
            variantHover
            notSelectedLook={activeTab !== 'embed'}
            color={activeTab === 'embed' ? 'grey' : 'transparent'}
            onClick={() => setActiveTab('embed')}
          />
        </Tabs>
      </div>
      <div css={importFileWrapperStyles}>
        <div css={importFileTopbarStyles}>
          <span>
            <span css={p13Bold}>{stringPerUploadImageType.label}</span>
            <span css={p12Medium}>
              {' '}
              (you can also drag & drop or copy & paste directly into the
              notebook)
            </span>
          </span>
        </div>
        <div css={importFileActionStyles}>
          {activeTab === 'embed' && (
            <>
              <input
                css={inputStyles}
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
              />
              <Button
                type="primary"
                onClick={() => {
                  onUpload(fileName, 'embed');
                }}
                disabled={!isValidURL(fileName)}
              >
                {stringPerUploadImageType.button}
              </Button>
            </>
          )}
          {activeTab === 'upload' && (
            <>
              <input
                type="file"
                accept="image/jpeg, image/png, image/gif"
                onChange={handleFileChange}
                ref={fileInputRef}
                css={hiddenElement}
              />
              <Button type="primary" onClick={handleButtonClick}>
                {stringPerUploadImageType.button}
              </Button>
            </>
          )}
        </div>
      </div>
      <div css={messageBlockWrapper}>
        <MessageBlock
          type="annotationWarning"
          icon={<AnnotationWarning />}
          title="Image Import Limits: "
          message={`We currently support images up to a file size of ${MAX_IMAGE_LABEL}.`}
        />
      </div>
    </div>
  );
};

const hiddenElement = css({
  display: 'none',
});

const messageBlockWrapper = css({
  marginTop: '20px',
  width: '100%',
});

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

const importFileTopbarStyles = css({
  width: '100%',

  display: 'flex',
  justifyContent: 'space-between',
});

const inputStyles = css({
  background: cssVar('backgroundColor'),
  borderRadius: '6px',
  padding: '6px 12px',
  border: `1px solid ${cssVar('strongerHighlightColor')}`,

  width: '100%',
});

const importFileActionStyles = css({
  paddingTop: '8px',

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
  gap: '4px',
  padding: '8px',
});

const tabStyles = css({
  display: 'inline-block',
  cursor: 'pointer',
  borderRadius: '6px',
  border: `1px solid ${cssVar('borderHighlightColor')}`,
  div: {
    padding: '8px 10px',
    color: grey500.rgb,
    display: 'inline-block',
  },
  'div[aria-selected="true"]': {
    borderRadius: '6px',
    border: `1px solid ${cssVar('borderHighlightColor')}`,
    backgroundColor: cssVar('borderHighlightColor'),
    color: cssVar('strongTextColor'),
    margin: '2px',
  },
});

const wrapperStyles = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  width: '740px',
  maxHeight: '600px',
  padding: '32px',
  gap: '12px',

  border: `1px solid ${cssVar('highlightColor')}`,
  borderRadius: '12px',

  backgroundColor: cssVar('backgroundColor'),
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
