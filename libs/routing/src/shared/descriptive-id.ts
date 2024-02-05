import slug from 'slug';
import { Parser } from 'typesafe-routes';

export interface DescriptiveId {
  readonly id: string;
  // not using ?. but requiring explicit undefined to avoid creating non-pretty paths unless the user types an id-only URL
  readonly name: string | undefined;
}

export const descriptiveIdParser: Parser<DescriptiveId> = {
  serialize: ({ id, name }) => {
    if (id.includes(':')) {
      throw new Error(
        `Id must not include separator character ":", but received the following id that does: ${id}`
      );
    }
    return `${slug(name ?? '', { lower: false })}:${id}`;
  },
  parse: (_pathSegment) => {
    let pathSegment = _pathSegment;
    if (!pathSegment.includes('%3A')) {
      pathSegment = `%3A${pathSegment}`;
    }
    const [name, id] = decodeURIComponent(pathSegment).split(':');
    return {
      id,
      name,
    };
  },
};
