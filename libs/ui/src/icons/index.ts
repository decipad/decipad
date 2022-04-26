export { Actions } from './Actions/Actions';
export { Add } from './Add/Add';
export { All } from './All/All';
export { AnnotationWarning } from './AnnotationWarning/AnnotationWarning';
export { Announcement } from './Announcement/Announcement';
export { Bank } from './Bank/Bank';
export { Battery } from './Battery/Battery';
export { Beach } from './Beach/Beach';
export { Blockquote } from './Blockquote/Blockquote';
export { Bold } from './Bold/Bold';
export { Bolt } from './Bolt/Bolt';
export { BuildingStore } from './BuildingStore/BuildingStore';
export { Bullet } from './Bullet/Bullet';
export { Calculations } from './Calculations/Calculations';
export { Calendar } from './Calendar/Calendar';
export { Callout } from './Callout/Callout';
export { Car } from './Car/Car';
export { Card } from './Card/Card';
export { Caret } from './Caret/Caret';
export { Chart } from './Chart/Chart';
export { Chat } from './Chat/Chat';
export { Check } from './Check/Check';
export { Chevron } from './Chevron/Chevron';
export { Clock } from './Clock/Clock';
export { Close } from './Close/Close';
export { Cloud } from './Cloud/Cloud';
export { Code } from './Code/Code';
export { Coffee } from './Coffee/Coffee';
export { Compass } from './Compass/Compass';
export { Create } from './Create/Create';
export { Crown } from './Crown/Crown';
export { DatePicker } from './DatePicker/DatePicker';
export { Deci } from './Deci/Deci';
export { Delete } from './Delete/Delete';
export { Disk } from './Disk/Disk';
export { Divider } from './Divider/Divider';
export { Docs } from './Docs/Docs';
export { DollarCircle } from './DollarCircle/DollarCircle';
export { DragHandle } from './DragHandle/DragHandle';
export { Education } from './Education/Education';
export { Ellipsis } from './Ellipsis/Ellipsis';
export { File } from './File/File';
export { Folder } from './Folder/Folder';
export { Frame } from './Frame/Frame';
export { Generic } from './Generic/Generic';
export { Globe } from './Globe/Globe';
export { Happy } from './Happy/Happy';
export { Heading } from './Heading/Heading';
export { Heading1 } from './Heading1/Heading1';
export { Heading2 } from './Heading2/Heading2';
export { Health } from './Health/Health';
export { Heart } from './Heart/Heart';
export { Highlight } from './Highlight/Highlight';
export { Info } from './Info/Info';
export { Input } from './Input/Input';
export { Italic } from './Italic/Italic';
export { Key } from './Key/Key';
export { Leaf } from './Leaf/Leaf';
export { LeftArrow } from './LeftArrow/LeftArrow';
export { Link } from './Link/Link';
export { Loading } from './Loading/Loading';
export { Logout } from './Logout/Logout';
export { Medal } from './Medal/Medal';
export { Message } from './Message/Message';
export { Minus } from './Minus/Minus';
export { Moon } from './Moon/Moon';
export { Movie } from './Movie/Movie';
export { Music } from './Music/Music';
export { Number } from './Number/Number';
export { People } from './People/People';
export { Percentage } from './Percentage/Percentage';
export { Pie } from './Pie/Pie';
export { Pin } from './Pin/Pin';
export { Placeholder } from './Placeholder/Placeholder';
export { Plane } from './Plane/Plane';
export { Plot } from './Plot/Plot';
export { Quote } from './Quote/Quote';
export { Refresh } from './Refresh/Refresh';
export { Rocket } from './Rocket/Rocket';
export { Server } from './Server/Server';
export { Settings } from './Settings/Settings';
export { Shapes } from './Shapes/Shapes';
export { ShoppingCart } from './ShoppingCart/ShoppingCart';
export { Slash } from './Slash/Slash';
export { Slider } from './Slider/Slider';
export { Sparkles } from './Sparkles/Sparkles';
export { Spider } from './Spider/Spider';
export { Star } from './Star/Star';
export { Strikethrough } from './Strikethrough/Strikethrough';
export { Success } from './Success/Success';
export { Sunrise } from './Sunrise/Sunrise';
export { Table } from './Table/Table';
export { TableSlash } from './TableSlash/TableSlash';
export { Text } from './Text/Text';
export { TinyArrow } from './TinyArrow/TinyArrow';
export { Trash } from './Trash/Trash';
export { Trophy } from './Trophy/Trophy';
export { Truck } from './Truck/Truck';
export { TV } from './TV/TV';
export { Underline } from './Underline/Underline';
export { Virus } from './Virus/Virus';
export { Wallet } from './Wallet/Wallet';
export { Warning } from './Warning/Warning';
export { World } from './World/World';

/* eslint-disable import/no-self-import */
/* eslint-disable import/first */

export type PlainIconKey = Exclude<
  keyof typeof import('.'),
  typeof nonPlainIconKeys[number] | 'plainIconKeys'
>;
import * as icons from '.';

const nonPlainIconKeys = ['Caret', 'Chevron', 'TinyArrow'] as const;
export const plainIconKeys = Object.keys(icons).filter(
  (iconKey) =>
    !(nonPlainIconKeys as ReadonlyArray<string>).includes(iconKey) &&
    iconKey !== 'plainIconKeys'
) as Array<PlainIconKey>;
