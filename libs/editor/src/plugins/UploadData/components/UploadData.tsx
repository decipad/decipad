import { FC } from 'react';
import { SPRenderElementProps, PlatePluginComponent } from '@udecode/plate';
import { useAttachFile } from '../hooks/useAttachFile';
import { Error } from '../../../components/Error';

export interface ExtendedUploadDataElementProps {
  file: File;
  padId: string;
}

export type UploadDataElementProps =
  SPRenderElementProps<ExtendedUploadDataElementProps>;

export const ELEMENT_UPLOAD_DATA = 'upload-data';

export const UploadDataElement: PlatePluginComponent = ({
  file,
  padId,
}): ReturnType<FC> => {
  const { error, loading, uploading, uploaded, attaching, attached } =
    useAttachFile(file, padId);

  if (error) {
    return <Error message={error.message} />;
  }

  const message = loading
    ? 'Loading...'
    : uploading
    ? 'Uploading...'
    : attaching
    ? 'Attaching'
    : attached
    ? 'Attached'
    : uploaded
    ? '✅'
    : 'Unknown';

  return <div>{message}</div>;
};
