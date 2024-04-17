import { Avatar } from 'libs/ui/src/shared';
import { GetNotebookAnnotationsQuery } from '@decipad/graphql-client';
import { css } from '@emotion/react';

import { CaretDown, CaretUp } from 'libs/ui/src/icons';
import { tabletScreenQuery } from 'libs/ui/src/primitives';

import { useMemo } from 'react';

import * as Styled from './styles';
import { pluralize } from '@decipad/language-utils';

export type AnnotationArray = NonNullable<
  GetNotebookAnnotationsQuery['getAnnotationsByPadId']
>;

export type Annotation = NonNullable<AnnotationArray[number]>;
type User = Annotation['user'];

const avatarStackStyles = css(`
  display: flex;
`);

const avatarContainerStyles = css({
  width: '28px',
  height: '28px',
  marginRight: '-8px',
  [tabletScreenQuery]: {
    marginRight: 0,
  },
});

const commentCountStyles = css({
  marginLeft: '16px',
});

const chevronContainerStyles = css({
  gridColumn: '3',
  height: '28px',
  display: 'flex',
  alignItems: 'center',
  '& > svg': {
    width: '12px',
    height: '12px',
  },
});

export const CollapsedAnnotation = ({
  collapsed,
  setCollapsed,
  annotations,
}: {
  collapsed: boolean;
  setCollapsed: (value: boolean) => void;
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
    <Styled.Wrapper
      onClick={() => {
        if (collapsed) {
          setCollapsed(false);
        } else {
          setCollapsed(true);
        }
      }}
    >
      {collapsed && (
        <>
          <div css={avatarStackStyles}>
            {users
              .map((user) => (
                <div css={avatarContainerStyles}>
                  <Avatar
                    name={user?.username || ''}
                    useSecondLetter={false}
                    imageHash={user?.avatar}
                  />
                </div>
              ))
              .slice(0, 5)}
          </div>
          <div css={commentCountStyles}>
            {annotations.length} {pluralize('comment', annotations.length)}
          </div>
        </>
      )}
      <div css={chevronContainerStyles}>
        {collapsed ? <CaretUp /> : <CaretDown />}
      </div>
    </Styled.Wrapper>
  );
};
