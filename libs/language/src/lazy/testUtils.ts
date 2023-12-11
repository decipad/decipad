import { fromJS, FromJSArg, getColumnLike } from '../value';

export const jsCol = (items: FromJSArg) => getColumnLike(fromJS(items));
