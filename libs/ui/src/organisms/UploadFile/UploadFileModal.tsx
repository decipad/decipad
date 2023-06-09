import { ChangeEvent, FC, useMemo, useState } from 'react';
import { css } from '@emotion/react';
import { Close } from '../../icons';
import { Button } from '../../atoms';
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
    onUpload(files ? files[0] : null, 'upload');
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
        <div css={tabStyles}>
          <div
            aria-selected={activeTab === 'upload'}
            onClick={() => setActiveTab('upload')}
          >
            Upload
          </div>
          <div
            aria-selected={activeTab === 'embed'}
            onClick={() => setActiveTab('embed')}
          >
            Embed link
          </div>
        </div>
      </div>
      <div css={importFileWrapperStyles}>
        <div css={importFileTopbarStyles}>
          <span>
            <span css={p13Bold}>{stringPerUploadImageType.label}</span>
            <span css={p12Medium}> (you can also drag & drop)</span>
          </span>
          <span>
            <span css={p12Medium}>
              We currently support images up to a file size of 1MB.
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
                onClick={() => onUpload(fileName, 'embed')}
              >
                {stringPerUploadImageType.button}
              </Button>
            </>
          )}
          {activeTab === 'upload' && (
            <input type="file" onChange={handleFileChange} />
          )}
          {/* <Button type="primary" onClick={() => onUpload(selectedFile)}>
            {stringPerUploadImageType.button}
          </Button> */}
        </div>
      </div>
      <div css={bottomBarStyles}>
        <div>
          <Button type="secondary" onClick={onCancel}>
            Close
          </Button>
        </div>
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

const bottomBarStyles = css({
  marginTop: '30px',
  width: '100%',

  display: 'flex',
  gap: '20px',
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
