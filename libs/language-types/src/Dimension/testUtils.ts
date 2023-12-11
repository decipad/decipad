import { FromJSArg, fromJS, getColumnLike } from '../Value';

export const jsCol = (items: FromJSArg) => getColumnLike(fromJS(items));
