import { GetNotebookAnnotationsQuery } from '@decipad/graphql-client';
import { pluralize } from '@decipad/language-units';
import { useMemo } from 'react';

import { Avatar } from 'libs/ui/src/shared';

import { CaretDown, Chat } from 'libs/ui/src/icons';

import * as Styled from './styles';

export type AnnotationArray = NonNullable<
  GetNotebookAnnotationsQuery['getAnnotationsByPadId']
>;

export type Annotation = NonNullable<AnnotationArray[number]>;
type User = Annotation['user'];

export const CollapsedAnnotation = ({
  collapsed,
  expandAnnotation,
  annotations,
}: {
  collapsed: boolean;
  expandAnnotation: () => void;
  annotations: AnnotationArray;
}) => {
  const users = useMemo(() => {
    return annotations
      .map((annotation) => annotation?.user)
      .filter<NonNullable<User>>(
        (user): user is NonNullable<User> => user !== null
      )
      .reduce((acc, user) => {
        if (!acc.some((u) => u.id === user.id)) {
          return [user, ...acc];
        }
        return acc;
      }, [] as NonNullable<User>[]);
  }, [annotations]);

  return (
    <Styled.Wrapper onClick={expandAnnotation}>
      {collapsed && (
        <>
          <Styled.TabletIcon>
            <Chat />
          </Styled.TabletIcon>
          <Styled.AvatarStack>
            {users
              .map((user) => (
                <Styled.Avatar>
                  <Avatar
                    size={20}
                    name={user?.username || ''}
                    useSecondLetter={false}
                    imageHash={user?.avatar}
                  />
                </Styled.Avatar>
              ))
              .slice(0, 5)}
          </Styled.AvatarStack>
          <Styled.CommentCount>
            {annotations.length}{' '}
            <span className="plural-label">
              {pluralize('comment', annotations.length)}
            </span>
          </Styled.CommentCount>
        </>
      )}
      <Styled.Caret>
        <CaretDown />
      </Styled.Caret>
    </Styled.Wrapper>
  );
};
