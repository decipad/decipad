/* eslint-disable complexity */
/* eslint decipad/css-prop-named-variable: 0 */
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
import { ChangeEvent, FC, useRef, useState } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { useNavigate } from 'react-router-dom';
import {
  cssVar,
  cssVarHex,
  ellipsis,
  normalOpacity,
  p12Bold,
  p12Medium,
  p14Regular,
  red500,
  transparency,
  transparencyHex,
  weakOpacity,
} from '../../../primitives';
import {
  Button,
  ImageSearch,
  TabsContent,
  TabsList,
  TabsRoot,
  TabsTrigger,
  Tooltip,
} from '../../../shared';
import { closeButtonStyles } from '../../../styles/buttons';
import { isValidURL } from '../../../utils';
import { getConfigForFileType } from './fileConfigs';
import {
  allWrapperStyles,
  dndLabelHeadingStyles,
  dndLabelTextStyles,
  gap,
  hiddenElement,
  iconContainerStyle,
  iconStyles,
  importFileActionStyles,
  importFileWrapperStyles,
  selectedFileStyles,
  tabWrapStyles,
  titleWrapperStyles,
  uploadTitleStyles,
  uploadingButtonPlaceholderStyles,
  wrapperForImageGallery,
} from './styles';
import { UploadFileModalProps } from './types';
import { useFileDrop } from './useFileDrop';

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

  const [{ isOver, canDrop }, dropRef] = useFileDrop(processFile);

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
    setSelectedFile(null);
    setFileError(null);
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
