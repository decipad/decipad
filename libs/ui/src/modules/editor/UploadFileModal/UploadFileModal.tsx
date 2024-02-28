/* eslint decipad/css-prop-named-variable: 0 */
import { FileType, MAX_UPLOAD_FILE_SIZE } from '@decipad/editor-types';
import { useToast } from '@decipad/toast';
import { icons } from '@decipad/ui';
import { css } from '@emotion/react';
import { ChangeEvent, FC, ReactNode, useRef, useState } from 'react';

import { deciOverflowYStyles } from 'libs/ui/src/styles/scrollbars';
import {
  componentCssVars,
  cssVar,
  p12Medium,
  p13Bold,
  p14Medium,
  p15Medium,
} from '../../../primitives';
import {
  Button,
  ImageSearch,
  Link,
  TabsContent,
  TabsList,
  TabsRoot,
  TabsTrigger,
} from '../../../shared';
import { closeButtonStyles } from '../../../styles/buttons';
import { isValidURL } from '../../../utils';

interface UploadFileModalProps {
  fileType?: FileType;
  onCancel: () => void;
  onUpload: (file: any, uploadType: string) => void;
  uploading: boolean;
  uploadProgress?: number;
  workspaceId: string;
}

interface AddOns {
  giphy?: boolean;
  unsplash?: boolean;
  replicate?: boolean;
}

interface FileCfg {
  title: string;
  description?: ReactNode;
  maxSize: number;
  accept?: string;
  addons: AddOns;
}

const getConfigForFileType = (fileType: FileType | undefined): FileCfg => {
  switch (fileType) {
    case 'image':
      return {
        title: 'Add an image',
        maxSize: MAX_UPLOAD_FILE_SIZE.image,
        accept: 'image/jpeg, image/png, image/gif',
        addons: { giphy: true, unsplash: true, replicate: true },
      };
    case 'media':
      return {
        title: 'Insert video',
        maxSize: MAX_UPLOAD_FILE_SIZE.media,
        accept: 'video/*',
        addons: {},
      };
    case 'embed':
      return {
        title: 'Embed URL',
        maxSize: MAX_UPLOAD_FILE_SIZE.embed,
        addons: {},
        description: (
          <>
            Embeds are experimental. Check out{' '}
            <Link href="https://app.decipad.com/docs/quick-start/embed-on-decipad">
              the docs
            </Link>{' '}
            if you run into issues.
          </>
        ),
      };
    case 'data':
      return {
        title: 'Upload a data file',
        maxSize: MAX_UPLOAD_FILE_SIZE.data,
        accept: '.csv, application/vnd.apache.arrow',
        addons: {},
      };
    default:
      return { title: 'Upload a file', maxSize: 5_000_000, addons: {} };
  }
};

export const UploadFileModal: FC<UploadFileModalProps> = ({
  fileType,
  onCancel,
  onUpload,
  uploading,
  uploadProgress,
  workspaceId,
}) => {
  const { title, maxSize, accept, description, addons } =
    getConfigForFileType(fileType);
  const { giphy, unsplash, replicate } = addons;
  const MAX_LABEL = `${maxSize / 1_000_000}MB`;

  const uploadEnabled = fileType !== 'embed';

  const [activeTab, setActiveTab] = useState(
    uploadEnabled ? 'replicate' : 'link'
  );
  const [fileName, setFileName] = useState('');
  const toast = useToast();

  const handleFileChange = (evt: ChangeEvent<HTMLInputElement>) => {
    const files = evt?.target?.files;
    const uploadFile = files && files[0];
    if (uploadFile) {
      const { size } = uploadFile;
      if (size > maxSize) {
        toast(`Upload failed: File size over ${MAX_LABEL}`, 'warning');
        return;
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

  const insertFromPreview = (url: string, type: 'api' | 'ai') => {
    // todo: capture api usage and make sure user gets charged for it
    // todo: review sql generation, review code generation JS
    onUpload(url, 'link');
  };

  return (
    <TabsRoot css={allWrapperStyles} defaultValue={activeTab}>
      <div css={titleWrapperStyles}>
        <div css={titleStyles}>{title}</div>
        <div css={iconStyles}>
          <div css={closeButtonStyles} role="button" onClick={onCancel}>
            <icons.Close />
          </div>
        </div>
      </div>
      {uploadEnabled && (
        <div css={tabWrapStyles}>
          <TabsList>
            {replicate && (
              <TabsTrigger
                name="replicate"
                testId="replicate-tab"
                trigger={{
                  label: 'Generate',
                  icon: <icons.Sparkles />,
                  onClick: () => setActiveTab('replicate'),
                  disabled: false,
                  selected: activeTab === 'replicate',
                }}
              />
            )}
            <TabsTrigger
              name="upload"
              testId="upload-file-tab"
              trigger={{
                label: 'Upload',
                icon: <icons.Paperclip />,
                onClick: () => setActiveTab('upload'),
                disabled: false,
                selected: activeTab === 'upload',
              }}
            />

            <TabsTrigger
              name="link"
              testId="link-file-tab"
              trigger={{
                label: 'Link',
                icon: <icons.Link />,
                onClick: () => setActiveTab('link'),
                disabled: false,
                selected: activeTab === 'link',
              }}
            />

            {giphy && (
              <TabsTrigger
                name="giphy"
                testId="giphy-tab"
                trigger={{
                  label: 'Giphy',
                  icon: <icons.Movie />,
                  onClick: () => setActiveTab('giphy'),
                  disabled: false,
                  selected: activeTab === 'giphy',
                }}
              />
            )}

            {unsplash && (
              <TabsTrigger
                name="unsplash"
                testId="unsplash-tab"
                trigger={{
                  label: 'Unsplash',
                  icon: <icons.Polaroids />,
                  onClick: () => setActiveTab('unsplash'),
                  disabled: false,
                  selected: activeTab === 'unsplash',
                }}
              />
            )}
          </TabsList>
        </div>
      )}
      <div css={importFileWrapperStyles}>
        <TabsContent name="replicate">
          <div
            css={[
              importFileActionStyles,
              { flexDirection: 'column' },
              tabsContentScrollStyles,
            ]}
          >
            <ImageSearch
              workspaceId={workspaceId}
              insertFromPreview={insertFromPreview}
              apiSource="replicate"
              apiKey={process.env.REPLICATE_API_KEY}
            />
          </div>
        </TabsContent>
        <TabsContent name="link">
          <div css={importFileActionStyles}>
            <input
              data-testid="upload-link-input"
              css={inputStyles}
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
            />
            <Button
              key="link-button"
              testId="link-button"
              type="primary"
              onClick={() => onUpload(fileName, 'link')}
              disabled={!isValidURL(fileName)}
            >
              Insert
            </Button>
          </div>
        </TabsContent>
        <TabsContent name="upload">
          <div css={importFileActionStyles}>
            <input
              type="file"
              accept={accept}
              onChange={handleFileChange}
              ref={fileInputRef}
              css={hiddenElement}
            />

            {!(uploading && uploadProgress) ? (
              <Button
                key="upload-button"
                type="primary"
                disabled={uploading}
                onClick={handleButtonClick}
              >
                Choose file
              </Button>
            ) : (
              <div
                css={uploadingButtonPlaceholderStyles({
                  progress: uploadProgress,
                })}
              />
            )}
          </div>
        </TabsContent>
        <TabsContent name="giphy">
          <div
            css={[
              importFileActionStyles,
              { flexDirection: 'column' },
              tabsContentScrollStyles,
            ]}
          >
            <ImageSearch
              workspaceId={workspaceId}
              insertFromPreview={insertFromPreview}
              apiSource="giphy"
              apiKey={process.env.GIPHY_API_KEY}
            />
          </div>
        </TabsContent>
        <TabsContent name="unsplash">
          <div
            css={[
              importFileActionStyles,
              { flexDirection: 'column' },
              tabsContentScrollStyles,
            ]}
          >
            <ImageSearch
              workspaceId={workspaceId}
              insertFromPreview={insertFromPreview}
              apiSource="unsplash"
              apiKey={process.env.UNSPLASH_API_KEY}
            />
          </div>
        </TabsContent>

        {description && <span css={p12Medium}>{description}</span>}
      </div>
    </TabsRoot>
  );
};

const hiddenElement = css({
  display: 'none',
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

const inputStyles = css(p14Medium, {
  background: cssVar('backgroundMain'),
  borderRadius: '6px',
  padding: '6px 12px',
  border: `1px solid ${cssVar('borderSubdued')}`,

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

  backgroundColor: cssVar('backgroundDefault'),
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
  gap: '12px',
});

const titleStyles = css(p15Medium, {
  lineHeight: '30px',
  paddingLeft: '5px',
  paddingRight: '15px',
  width: '100%',
});

const titleWrapperStyles = css({
  color: cssVar('textHeavy'),
  height: '30px',
  width: '100%',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'end',
});

const tabWrapStyles = css({
  width: '100%',
  button: {
    padding: 0,
    width: 75,
    svg: {
      height: 24,
      width: 24,
    },
  },
});

const uploadingButtonPlaceholderStyles = ({ progress }: { progress: number }) =>
  css(p13Bold, {
    position: 'relative',
    flex: '0 0 120px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '8px 24px',
    borderRadius: '6px',
    backgroundColor: cssVar('backgroundHeavier'),
    color: componentCssVars('ButtonPrimaryDefaultText'),

    '&::before': {
      zIndex: 0,
      content: '""',
      position: 'absolute',
      top: 0,
      left: 0,
      borderRadius: '6px',
      backgroundColor: componentCssVars('ButtonPrimaryDefaultBackground'),
      width: `${progress}%`,
      height: '100%',
    },

    '@keyframes loading': {
      '0%': { content: '"Uploading"' },
      '25%': { content: '"Uploading."' },
      '50%': { content: '"Uploading.."' },
      '75%': { content: '"Uploading..."' },
    },

    '&::after': {
      zIndex: 1,
      overflow: 'hidden',
      display: 'inline-block',
      verticalAlign: 'bottom',
      animation: 'loading steps(1,end) 1s infinite',
      content: '"Uploading"',
      width: '100%',
    },
  });

const tabsContentScrollStyles = css(
  {
    maxHeight: '400px',
  },
  deciOverflowYStyles
);

const allWrapperStyles = [wrapperStyles];
