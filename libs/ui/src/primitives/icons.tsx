import {
  AnnotationWarning,
  Announcement,
  Bank,
  Battery,
  Beach,
  Bolt,
  Coffee,
  Car,
  Card,
  Compass,
  Crown,
  Health,
  DollarCircle,
  Education,
  Frame,
  Happy,
  Heart,
  Key,
  Leaf,
  Message,
  Moon,
  Movie,
  Music,
  Percentage,
  Pin,
  Plane,
  Rocket,
  Server,
  ShoppingCart,
  Sparkles,
  Spider,
  Star,
  Sunrise,
  Trophy,
  People,
  Clock,
  Refresh,
  Virus,
  Wallet,
  World,
} from '../icons';

export type AvailableIcon =
  | 'Announcement'
  | 'Heart'
  | 'Pin'
  | 'Shopping Cart'
  | 'Coffee Mug'
  | 'World'
  | 'Bank'
  | 'Annotation Warning'
  | 'Frame'
  | 'Dollar Circle'
  | 'Wallet'
  | 'Star'
  | 'Crown'
  | 'Battery'
  | 'Happy'
  | 'Key'
  | 'Moon'
  | 'Refresh'
  | 'Health'
  | 'Card'
  | 'Music'
  | 'Movie'
  | 'People'
  | 'Server'
  | 'Leaf'
  | 'Clock'
  | 'Percentage'
  | 'Bolt'
  | 'Car'
  | 'Message'
  | 'Sunrise'
  | 'Compass'
  | 'Trophy'
  | 'Virus'
  | 'Plane'
  | 'Education'
  | 'Spider'
  | 'Rocket'
  | 'Sparkles'
  | 'Beach';

type IconsType = {
  name: AvailableIcon;
  icon: JSX.Element;
}[];

export const iconChoices: IconsType = [
  {
    name: 'Announcement',
    icon: <Announcement />,
  },
  {
    name: 'Heart',
    icon: <Heart />,
  },
  {
    name: 'Pin',
    icon: <Pin />,
  },
  {
    name: 'Shopping Cart',
    icon: <ShoppingCart />,
  },
  {
    name: 'Coffee Mug',
    icon: <Coffee />,
  },
  {
    name: 'World',
    icon: <World />,
  },
  {
    name: 'Bank',
    icon: <Bank />,
  },
  {
    name: 'Annotation Warning',
    icon: <AnnotationWarning />,
  },
  {
    name: 'Frame',
    icon: <Frame />,
  },
  {
    name: 'Dollar Circle',
    icon: <DollarCircle />,
  },
  {
    name: 'Wallet',
    icon: <Wallet />,
  },
  {
    name: 'Star',
    icon: <Star />,
  },
  {
    name: 'Crown',
    icon: <Crown />,
  },
  {
    name: 'Battery',
    icon: <Battery />,
  },
  {
    name: 'Happy',
    icon: <Happy />,
  },
  {
    name: 'Key',
    icon: <Key />,
  },
  {
    name: 'Moon',
    icon: <Moon />,
  },
  {
    name: 'Refresh',
    icon: <Refresh />,
  },
  {
    name: 'Health',
    icon: <Health />,
  },
  {
    name: 'Card',
    icon: <Card />,
  },
  {
    name: 'Music',
    icon: <Music />,
  },
  {
    name: 'Movie',
    icon: <Movie />,
  },
  {
    name: 'People',
    icon: <People />,
  },
  {
    name: 'Server',
    icon: <Server />,
  },
  {
    name: 'Leaf',
    icon: <Leaf />,
  },
  {
    name: 'Clock',
    icon: <Clock />,
  },
  {
    name: 'Percentage',
    icon: <Percentage />,
  },
  {
    name: 'Bolt',
    icon: <Bolt />,
  },
  {
    name: 'Car',
    icon: <Car />,
  },
  {
    name: 'Message',
    icon: <Message />,
  },
  {
    name: 'Sunrise',
    icon: <Sunrise />,
  },
  {
    name: 'Compass',
    icon: <Compass />,
  },
  {
    name: 'Trophy',
    icon: <Trophy />,
  },
  {
    name: 'Virus',
    icon: <Virus />,
  },
  {
    name: 'Plane',
    icon: <Plane />,
  },
  {
    name: 'Education',
    icon: <Education />,
  },
  {
    name: 'Spider',
    icon: <Spider />,
  },
  {
    name: 'Rocket',
    icon: <Rocket />,
  },
  {
    name: 'Sparkles',
    icon: <Sparkles />,
  },
  {
    name: 'Beach',
    icon: <Beach />,
  },
];

export function getIcon(icon: AvailableIcon): JSX.Element {
  return (
    iconChoices.find(({ name }) => name === icon)?.icon || iconChoices[0].icon
  );
}
