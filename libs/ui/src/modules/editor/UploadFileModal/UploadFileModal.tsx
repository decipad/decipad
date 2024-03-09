/* eslint-disable complexity */
/* eslint decipad/css-prop-named-variable: 0 */
import { FileType, MAX_UPLOAD_FILE_SIZE } from '@decipad/editor-types';
import { workspaces } from '@decipad/routing';
import { useToast } from '@decipad/toast';
import { css } from '@emotion/react';
import {
  Close,
  Giphy,
  Image,
  Link as LinkIcon,
  Plus,
  Replicate,
  Trash,
  Unsplash,
  WarningRound,
} from 'libs/ui/src/icons';
import SearchForm from 'libs/ui/src/shared/organisms/ImageSearch/SearchForm';
import { ChangeEvent, FC, ReactNode, useRef, useState } from 'react';
import { DndProvider, useDrop } from 'react-dnd';
import { HTML5Backend, NativeTypes } from 'react-dnd-html5-backend';
import { useNavigate } from 'react-router-dom';
import {
  componentCssVars,
  cssVar,
  cssVarHex,
  ellipsis,
  normalOpacity,
  p12Bold,
  p12Medium,
  p12Regular,
  p13Bold,
  p14Regular,
  p15Medium,
  red500,
  transparency,
  transparencyHex,
  weakOpacity,
} from '../../../primitives';
import {
  Button,
  ImageSearch,
  Link,
  TabsContent,
  TabsList,
  TabsRoot,
  TabsTrigger,
  Tooltip,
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
            Note that embeds are experimental. Check out{' '}
            <Link href="https://app.decipad.com/docs/quick-start/embed-on-decipad">
              our documentation
            </Link>{' '}
            if you run into issues.
          </>
        ),
      };
    case 'data':
      return {
        title: 'Upload a data file',
        maxSize: MAX_UPLOAD_FILE_SIZE.data,
        accept: '.csv, text/csv, application/vnd.apache.arrow',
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
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const { title, maxSize, accept, description, addons, acceptHuman } =
    getConfigForFileType(fileType);
  const { giphy, unsplash, replicate } = addons;
  const navigate = useNavigate();

  const processFile = (file?: File) => {
    if (!file) {
      toast('Please upload one file at a time', 'warning');
      return;
    }
    setSelectedFile(file);
    setFileError(null);
    if (file.size > maxSize) {
      const limit = Math.round(maxSize / 1_000_000);
      toast(
        <div>
          <span>Your image is over {limit}MB.</span>
          <span>&nbsp;</span>
          <span
            css={{ textDecoration: 'underline', cursor: 'pointer' }}
            onClick={() => {
              if (workspaceId) {
                navigate(
                  workspaces({})
                    .workspace({
                      workspaceId,
                    })
                    .members({}).$,
                  { replace: true }
                );
              }
            }}
          >
            Upgrade to increase limits
          </span>
        </div>,
        'error'
      );
      setFileError(`Upload failed: File size over ${limit}MB`);
      return;
    }

    const fileTypeAllowed = (accept || '').split(', ').includes(file.type);
    if (!fileTypeAllowed) {
      setFileError(`Upload failed: File type not allowed ${file.type}`);
      return;
    }

    onUpload(file, 'upload');
  };

  const [{ isOver, canDrop }, dropRef] = useDrop(() => ({
    accept: [NativeTypes.FILE],
    drop(_, monitor) {
      const { files } = monitor.getItem() as any;

      if (!Array.isArray(files) || files.length !== 1) {
        processFile();
        return;
      }

      const file = files && files[0];
      processFile(file);
    },
    collect: (monitor) => ({
      isOver: !!monitor.isOver(),
      canDrop: !!monitor.canDrop(),
    }),
  }));

  const uploadEnabled = fileType !== 'embed';

  const [fileName, setFileName] = useState('');
  const toast = useToast();

  const weakestColor = transparencyHex(cssVarHex('backgroundHeavier'), 0.08);
  const weakColor = transparencyHex(cssVarHex('backgroundHeavier'), 0.16);
  const strongColor = transparencyHex(cssVarHex('backgroundHeavier'), 0.4);

  const handleFileChange = (evt: ChangeEvent<HTMLInputElement>) => {
    const files = evt?.target?.files;
    const uploadFile = files && files[0];
    processFile(uploadFile || undefined);
  };

  const removeSelectedFile = () => {
    setSelectedFile(null); // Clear the selected file state
    setFileError(null);
    // Clear the value of the file input as well
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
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
    <TabsRoot
      styles={allWrapperStyles}
      defaultValue={uploadEnabled ? 'upload' : 'link'}
    >
      <div css={titleWrapperStyles}>
        <div css={uploadTitleStyles}>{title}</div>
        <div css={iconStyles}>
          <div css={closeButtonStyles} role="button" onClick={onCancel}>
            <Close />
          </div>
        </div>
      </div>
      <div css={p14Regular}>
        {description && <span css={p12Medium}>{description}</span>}
      </div>
      {uploadEnabled && (
        <div css={tabWrapStyles}>
          <TabsList>
            <TabsTrigger
              name="upload"
              testId="upload-file-tab"
              trigger={{
                label: 'Upload',
                disabled: false,
              }}
            />

            <TabsTrigger
              name="link"
              testId="link-file-tab"
              trigger={{
                label: 'Link',
                disabled: false,
              }}
            />
            {replicate && (
              <TabsTrigger
                name="replicate"
                testId="replicate-tab"
                trigger={{
                  label: 'Replicate',
                  icon: (
                    <div css={iconContainerStyle}>
                      <Replicate />
                    </div>
                  ),
                  disabled: false,
                }}
              />
            )}
            {giphy && (
              <TabsTrigger
                name="giphy"
                testId="giphy-tab"
                trigger={{
                  label: 'Giphy',
                  icon: (
                    <div css={iconContainerStyle}>
                      <Giphy />
                    </div>
                  ),
                  disabled: false,
                }}
              />
            )}

            {unsplash && (
              <TabsTrigger
                name="unsplash"
                testId="unsplash-tab"
                trigger={{
                  label: 'Unsplash',
                  icon: (
                    <div css={iconContainerStyle}>
                      <Unsplash />
                    </div>
                  ),
                  disabled: false,
                }}
              />
            )}
          </TabsList>
        </div>
      )}
      <div css={importFileWrapperStyles}>
        <TabsContent name="replicate">
          <div css={wrapperForImageGallery}>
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
            icon={<LinkIcon />}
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
              ref={dropRef}
              css={[
                uploadingButtonPlaceholderStyles({
                  uploadProgress,
                }),
                canDrop &&
                  css({
                    background: `repeating-linear-gradient(
                  45deg,
                  ${weakColor},
                  ${weakColor} 8px,
                  ${weakestColor} 8px,
                  ${weakestColor} 16px
                )`,
                  }),
                canDrop &&
                  isOver &&
                  css({
                    backgroundColor: strongColor,
                  }),
              ]}
            >
              <DndProvider backend={HTML5Backend}>
                {!uploadProgress && (
                  <>
                    <div
                      css={[
                        dndLabelHeadingStyles,
                        isOver && { color: cssVar('textSubdued') },
                      ]}
                    >
                      <span>
                        <Plus />
                      </span>
                      <span>{`Drag and drop your ${fileType} here`}</span>
                    </div>
                    <div
                      css={[
                        dndLabelTextStyles,
                        isOver && { color: cssVar('textSubdued') },
                      ]}
                    >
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
              </DndProvider>
            </div>
            {selectedFile && (
              <div
                css={[
                  p12Bold,
                  selectedFileStyles,
                  fileError && {
                    border: 0,
                    backgroundColor: transparencyHex(
                      cssVarHex('stateDangerIconBackground'),
                      normalOpacity
                    ),
                    color: cssVar('stateDangerIconOutline'),
                  },
                ]}
              >
                <div
                  css={css({
                    svg: { width: 32, height: 32 },
                    padding: 0,

                    borderRadius: 6,
                  })}
                >
                  {fileError ? (
                    <Tooltip
                      hoverOnly
                      trigger={
                        <div
                          css={css({
                            padding: 8,
                            borderRadius: 6,
                            backgroundColor: transparency(red500, weakOpacity)
                              .rgba,
                            svg: { height: 16, width: 16 },
                          })}
                        >
                          <WarningRound variant={'warning'} />
                        </div>
                      }
                    >
                      {fileError}
                    </Tooltip>
                  ) : (
                    <Image />
                  )}
                </div>
                <div css={css({ marginRight: '10px', flex: 1 }, ellipsis)}>
                  {selectedFile.name}
                </div>
                <div>{(selectedFile.size / 1_000_000).toFixed(2)}MB</div>
                <button
                  css={css(
                    {
                      height: 16,
                      width: 16,
                    },
                    fileError && {
                      svg: {
                        path: { stroke: cssVar('stateDangerIconOutline') },
                      },
                    }
                  )}
                  onClick={removeSelectedFile}
                  aria-label="Remove file"
                >
                  <Trash />
                </button>
              </div>
            )}

            <Button
              styles={css({ marginTop: 24 - gap })}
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
          <div css={wrapperForImageGallery}>
            <ImageSearch
              workspaceId={workspaceId}
              insertFromPreview={insertFromPreview}
              apiSource="giphy"
              beans={[
                'Trending',
                'Thumbs up',
                'Congratulations',
                'Thank you',
                'Excited',
              ]}
              apiKey={process.env.GIPHY_API_KEY}
            />
          </div>
        </TabsContent>
        <TabsContent name="unsplash">
          <div css={wrapperForImageGallery}>
            <ImageSearch
              workspaceId={workspaceId}
              insertFromPreview={insertFromPreview}
              apiSource="unsplash"
              apiKey={process.env.UNSPLASH_API_KEY}
              beans={[
                'Vector',
                'Abstract',
                'People',
                'Travel',
                'Wellness',
                'Family',
                'Vintage',
                'Beauty',
                'Space',
                'Architecture',
                'Art',
              ]}
            />
          </div>
        </TabsContent>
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

const gap = 8;

const importFileActionStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap,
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

const uploadTitleStyles = css(p15Medium, {
  color: cssVar('textHeavy'),
  lineHeight: '30px',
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
      height: 12,
      width: 12,
    },
  },
});

const dndPlaceHolderStyles = css`
  background: ${cssVar('backgroundSubdued')};
  border: 1px dashed ${cssVar('backgroundHeavy')};
  border-radius: 8px;
`;

const backgroundFor = (color1: string, color2: string) => {
  return {
    background: `repeating-linear-gradient(
    45deg,
    ${color1},
    ${color1} 8px,
    ${color2} 8px,
    ${color2} 16px
  )`,
  };
};

const uploadingButtonPlaceholderStyles = ({
  uploadProgress,
}: {
  uploadProgress?: number;
}) =>
  css(
    p13Bold,
    {
      position: 'relative',
      flex: '0 0 100px',
      display: 'flex',
      gap: 4,
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 14,
      borderRadius: '6px',
      backgroundColor: cssVar('backgroundSubdued'),
      color: componentCssVars('ButtonPrimaryDefaultText'),
    },
    uploadProgress && {
      maxHeight: 10,
      padding: 2,

      '&::before': {
        zIndex: 0,
        content: '""',
        position: 'absolute',
        top: 0,
        left: 0,
        borderRadius: '6px',
        backgroundColor: componentCssVars('ButtonPrimaryDefaultBackground'),
        width: `${uploadProgress}%`,
        animation: 'loading steps(1,end) 1s infinite',
        height: '100%',
      },

      '@keyframes loading': {
        '0%': backgroundFor(
          componentCssVars('ButtonPrimaryDefaultBackground'),
          componentCssVars('ButtonPrimaryHoverBackground')
        ),
        '25%': backgroundFor(
          componentCssVars('ButtonPrimaryHoverBackground'),
          componentCssVars('ButtonPrimaryDefaultBackground')
        ),
        '50%': backgroundFor(
          componentCssVars('ButtonPrimaryDefaultBackground'),
          componentCssVars('ButtonPrimaryHoverBackground')
        ),
        '75%': backgroundFor(
          componentCssVars('ButtonPrimaryHoverBackground'),
          componentCssVars('ButtonPrimaryDefaultBackground')
        ),
      },
    },
    dndPlaceHolderStyles
  );

const allWrapperStyles = [uploadWrapperStyles];

const dndLabelHeadingStyles = css(p15Medium, {
  color: cssVar('textHeavy'),
  display: 'flex',
  span: { minHeight: 16, minWidth: 16 },
});
const dndLabelTextStyles = css(p12Regular, { color: cssVar('textSubdued') });

const selectedFileStyles = css({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '10px',
  margin: '0',
  borderRadius: '6px',
  border: `1px solid ${cssVar('backgroundHeavy')}`,
  color: componentCssVars('ButtonPrimaryDefaultText'),
  gap: 8,
});

const wrapperForImageGallery = css(
  importFileActionStyles,
  { flexDirection: 'column' },
  { overflowX: 'hidden' }
);

const iconContainerStyle = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '16px',
  height: '16px',
});
