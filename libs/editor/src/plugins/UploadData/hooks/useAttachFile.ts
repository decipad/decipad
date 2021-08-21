import { useEffect, useState } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import {
  GET_CREATE_ATTACHMENT_FORM,
  GetCreateAttachmentForm,
  GetCreateAttachmentFormVariables,
  ATTACH_FILE_TO_PAD,
  AttachFileToPad,
  AttachFileToPadVariables,
} from '@decipad/queries';

interface UseAttachFileHookReturn {
  error?: string;
  loading: boolean;
  uploading: boolean;
  uploaded: boolean;
  attaching: boolean;
  attached: boolean;
  url?: string;
}

export function useAttachFile(
  file: File,
  padId: string
): UseAttachFileHookReturn {
  const { data, loading, error } = useQuery<
    GetCreateAttachmentForm,
    GetCreateAttachmentFormVariables
  >(GET_CREATE_ATTACHMENT_FORM, {
    variables: { padId, fileName: file.name, fileType: file.type },
    fetchPolicy: 'network-only',
  });

  const [attachFileToPadAction] =
    useMutation<AttachFileToPad, AttachFileToPadVariables>(ATTACH_FILE_TO_PAD);

  const [state, setState] = useState<UseAttachFileHookReturn>({
    error,
    loading,
    uploading: false,
    uploaded: false,
    attaching: false,
    attached: false,
  });

  useEffect(() => {
    if (loading || !data || error) {
      return;
    }

    (async () => {
      setState({
        loading: false,
        uploading: true,
        uploaded: false,
        attaching: false,
        attached: false,
      });

      // create form and append
      const { getCreateAttachmentForm: formData } = data;
      const form = new FormData();
      for (const { key, value } of formData.fields) {
        form.append(key, value);
      }

      form.append('file', file);

      try {
        await fetch(formData.url, {
          method: 'POST',
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          body: form,
        });

        setState({
          loading: false,
          uploading: false,
          uploaded: true,
          attaching: true,
          attached: false,
        });

        const { handle } = formData;

        const { data: attachData } = await attachFileToPadAction({
          variables: { handle },
        });

        setState({
          loading: false,
          uploading: false,
          uploaded: true,
          attaching: false,
          attached: true,
          url: attachData?.attachFileToPad?.url,
        });
      } catch (err) {
        setState({
          error: err,
          loading: false,
          uploading: false,
          uploaded: false,
          attaching: false,
          attached: false,
        });
      }
    })();
  }, [file, attachFileToPadAction, data, loading, error]);

  return state;
}
