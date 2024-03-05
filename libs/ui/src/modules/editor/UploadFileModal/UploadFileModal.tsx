/* eslint decipad/css-prop-named-variable: 0 */
import { FileType, MAX_UPLOAD_FILE_SIZE } from '@decipad/editor-types';
import { useToast } from '@decipad/toast';
import { css } from '@emotion/react';
import { Close, Link, Plus } from 'libs/ui/src/icons';
import SearchForm from 'libs/ui/src/shared/organisms/ImageSearch/SearchForm';
import { deciOverflowYStyles } from 'libs/ui/src/styles/scrollbars';
import { ChangeEvent, FC, ReactNode, useRef, useState } from 'react';
import {
  componentCssVars,
  cssVar,
  p12Medium,
  p12Regular,
  p13Bold,
  p15Medium,
} from '../../../primitives';
import {
  Button,
  ImageSearch,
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
  acceptHuman?: string[];
  addons: AddOns;
}

const getConfigForFileType = (fileType: FileType | undefined): FileCfg => {
  switch (fileType) {
    case 'image':
      return {
        title: 'Add an image',
        maxSize: MAX_UPLOAD_FILE_SIZE.image,
        accept: 'image/jpeg, image/png, image/gif',
        acceptHuman: ['jpg', 'gif', 'png'],
        addons: { giphy: true, unsplash: true, replicate: true },
      };
    case 'media':
      return {
        title: 'Insert video',
        maxSize: MAX_UPLOAD_FILE_SIZE.media,
        accept: 'video/*',
        acceptHuman: ['mp4', 'gif'],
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
        acceptHuman: ['csv', 'arrow'],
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
  const { title, maxSize, accept, description, addons, acceptHuman } =
    getConfigForFileType(fileType);
  const { giphy, unsplash, replicate } = addons;
  const MAX_LABEL = `${maxSize / 1_000_000}MB`;

  const uploadEnabled = fileType !== 'embed';

  const [activeTab, setActiveTab] = useState(uploadEnabled ? 'upload' : 'link');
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

  const insertFromPreview = (url: string) => {
    onUpload(url, 'link');
  };

  return (
    <TabsRoot css={allWrapperStyles} defaultValue={activeTab}>
      <div css={titleWrapperStyles}>
        <div css={titleStyles}>{title}</div>
        <div css={iconStyles}>
          <div css={closeButtonStyles} role="button" onClick={onCancel}>
            <Close />
          </div>
        </div>
      </div>
      {uploadEnabled && (
        <div css={tabWrapStyles}>
          <TabsList>
            <TabsTrigger
              name="upload"
              testId="upload-file-tab"
              trigger={{
                label: 'Upload',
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
                onClick: () => setActiveTab('link'),
                disabled: false,
                selected: activeTab === 'link',
              }}
            />
            {replicate && (
              <TabsTrigger
                name="replicate"
                testId="replicate-tab"
                trigger={{
                  label: 'Generate',
                  onClick: () => setActiveTab('replicate'),
                  disabled: false,
                  selected: activeTab === 'replicate',
                }}
              />
            )}
            {giphy && (
              <TabsTrigger
                name="giphy"
                testId="giphy-tab"
                trigger={{
                  label: 'Giphy',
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
          <SearchForm
            data-testid="upload-link-input"
            searchTerm={fileName}
            icon={<Link />}
            label={`Insert ${fileType}`}
            placeholder={`Paste the ${fileType} link here`}
            onSearchChange={(newSearch) => setFileName(newSearch)}
            onSearchSubmit={() => onUpload(fileName, 'link')}
            disabled={!isValidURL(fileName)}
          />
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
            <div
              css={uploadingButtonPlaceholderStyles({
                progress: uploadProgress,
              })}
            >
              {!uploadProgress && (
                <>
                  <div css={dndLabelHeadingStyles}>
                    <span>
                      <Plus />
                    </span>
                    <span>{`Drag and drop your ${fileType} here`}</span>
                  </div>
                  <div css={dndLabelTextStyles}>
                    {`Upload a ${
                      acceptHuman && Array.isArray(acceptHuman)
                        ? acceptHuman.join(', ')
                        : fileType
                    } file`}
                    {maxSize &&
                      !isNaN(maxSize) &&
                      typeof maxSize === 'number' &&
                      ` smaller than ${Math.round(maxSize / 1_000_000)}MB`}
                  </div>
                </>
              )}
            </div>
            <Button
              key="upload-button"
              type="primary"
              disabled={uploading}
              onClick={handleButtonClick}
            >
              Choose file
            </Button>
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

const importFileActionStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
});

const importFileWrapperStyles = css({
  width: '100%',

  borderRadius: '6px',

  display: 'flex',
  flexDirection: 'column',
});

const uploadWrapperStyles = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '12px',
});

const titleStyles = css(p15Medium, {
  color: cssVar('textHeavy'),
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

const dndPlaceHolderStyles = css`
  background: #fafcff;
  border: 1px dashed #e5e9f0;
  border-radius: 8px;
`;

const uploadingButtonPlaceholderStyles = ({
  progress,
}: {
  progress?: number;
}) =>
  css(
    p13Bold,
    {
      position: 'relative',
      flex: '0 0 120px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
      borderRadius: '6px',
      backgroundColor: cssVar('backgroundHeavier'),
      color: componentCssVars('ButtonPrimaryDefaultText'),
    },
    progress && {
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
    },
    dndPlaceHolderStyles
  );

const tabsContentScrollStyles = css(
  {
    maxHeight: '400px',
  },
  deciOverflowYStyles
);

const allWrapperStyles = [uploadWrapperStyles];

const dndLabelHeadingStyles = css(p15Medium, {
  color: cssVar('textHeavy'),
  display: 'flex',
  span: { minHeight: 16, minWidth: 16 },
});
const dndLabelTextStyles = css(p12Regular, { color: cssVar('textSubdued') });
