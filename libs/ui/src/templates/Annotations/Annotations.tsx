import { useGetNotebookAnnotationsQuery } from '@decipad/graphql-client';
import { css } from '@emotion/react';
import { useEffect } from 'react';

const containerStyles = css({
  width: 348,
  padding: '0 24px',
});

const annotationContainer = css({
  padding: '8px',
  background: 'white',
  color: 'black',
  marginBottom: 4,
});

export const Annotations = ({ notebookId }: { notebookId: string }) => {
  const [comments, refetch] = useGetNotebookAnnotationsQuery({
    variables: {
      notebookId,
    },
  });

  useEffect(() => {
    setInterval(() => {
      refetch({
        requestPolicy: 'network-only',
        variables: {
          notebookId,
        },
      });
    }, 5000);
  }, []);

  return (
    <div css={containerStyles}>
      {comments.data?.getCommentsByPadId?.map((comment) => {
        return (
          <div css={annotationContainer}>
            {comment?.user_id}: {comment?.content}
          </div>
        );
      })}
    </div>
  );
};
