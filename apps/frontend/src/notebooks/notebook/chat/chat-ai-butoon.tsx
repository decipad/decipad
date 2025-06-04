import { cn } from '@decipad/ui';
import { Button } from 'libs/ui/src/ui/button';

interface ChatAIButtonProps {
  onClick?: () => void;
  title: string;
  icon?: React.ReactNode;
  selected?: boolean;
}

const ChatAIButton = ({
  onClick,
  title,
  icon,
  selected = false,
}: ChatAIButtonProps) => {
  return (
    <Button
      variant={selected ? 'default' : 'ghost'}
      size="sm"
      onClick={onClick}
      className={cn(
        'rounded-full flex items-center',
        selected && 'bg-primary/50'
      )}
    >
      {icon}
      <span className="pt-px">{title}</span>
    </Button>
  );
};

export default ChatAIButton;
