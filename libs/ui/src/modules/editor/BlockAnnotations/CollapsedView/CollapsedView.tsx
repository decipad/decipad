// import type { AnnotationArray, Annotation } from './BlockAnnotations';

import { GetNotebookAnnotationsQuery } from '@decipad/graphql-client';

export type AnnotationArray = NonNullable<
  GetNotebookAnnotationsQuery['getAnnotationsByPadId']
>;

export type Annotation = NonNullable<AnnotationArray[number]>;
type User = Annotation['user'];

export const CollapsedView = ({
  handleExpand,
  annotations,
}: {
  handleExpand: () => void;
  annotations: AnnotationArray;
}) => {
  const users = annotations
    .map((annotation) => annotation?.user)
    .filter<NonNullable<User>>(
      (user): user is NonNullable<User> => user !== null
    )
    .reduce((acc, user) => {
      if (!acc.some((a) => a.id !== user.id)) {
        return [user, ...acc];
      }
      return acc;
    }, [] as NonNullable<User>[]);

  return (
    <div>
      <div>
        {users.map((user) => (
          <div key={user.id}>
            <span>{user.username}</span>
            <span>{user.avatar}</span>
          </div>
        ))}
      </div>
      <div>
        <span>Annotations</span>
        <button onClick={handleExpand}>Expand</button>
      </div>
    </div>
  );
};
