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
  white,
} from '../../primitives';

interface UploadFileModalProps {
  fileType?: string;
  onCancel: () => void;
  onUpload: (file: any) => void;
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
  const [selectedFile, setSelectedFile] = useState(null);
  const stringPerUploadImageType = useMemo(() => {
    return activeTab === 'upload'
      ? { button: 'Choose file', label: 'Upload a file from your computer' }
      : { button: 'Embed image', label: 'Paste a URL from the Web' };
  }, [activeTab]);

  const handleFileChange = (evt: ChangeEvent<HTMLInputElement>) => {
    setSelectedFile(evt?.target?.files[0]);
  };

  return (
    <div css={wrapperStyles}>
      <div css={titleWrapperStyles}>
        <div css={titleStyles}>{getTitle()}</div>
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
        <div css={iconStyles}>
          <div role="button" onClick={onCancel}>
            <Close />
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
              We currently support images up to a file size of 10MB.
            </span>
          </span>
        </div>
        <div css={importFileActionStyles}>
          {activeTab === 'embed' && (
            <>
              <input css={inputStyles} />
              <Button type="primary" onClick={() => onUpload(selectedFile)}>
                {stringPerUploadImageType.button}
              </Button>
            </>
          )}
          {activeTab === 'upload' && (
            <input type="file" onChange={handleFileChange} css={inputStyles} />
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
  borderBottom: `1px solid ${cssVar('strongerHighlightColor')}`,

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
  display: 'flex',
  cursor: 'pointer',
  width: '100%',
  borderBottom: `1px solid ${cssVar('strongerHighlightColor')}`,
  div: {
    padding: '8px 10px',
    color: grey500.rgb,
    // borderTopLeftRadius: '6px',
    // borderTopRightRadius: '6px',
  },
  'div[aria-selected="true"]': {
    borderTopLeftRadius: '6px',
    borderTopRightRadius: '6px',
    borderWidth: '1px 1px 0px 1px',
    marginBottom: '-2px',
    borderColor: cssVar('strongerHighlightColor'),
    borderStyle: 'solid',
    borderBottom: `2px solid ${white.rgb}`,
    backgroundColor: white.rgb,
    color: cssVar('normalTextColor'),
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
  flexShrink: 0,
  paddingLeft: '5px',
  paddingRight: '15px',
  borderBottom: `1px solid ${cssVar('strongerHighlightColor')}`,
});

const titleWrapperStyles = css({
  color: cssVar('normalTextColor'),
  height: '30px',
  width: '100%',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'end',
});
