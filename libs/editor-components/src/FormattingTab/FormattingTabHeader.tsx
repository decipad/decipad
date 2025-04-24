const FormattingTabHeader = ({
  title,
  icon,
  description,
}: {
  title: string;
  icon: React.ReactNode;
  description: string;
}) => {
  return (
    <div className="flex items-center gap-3 mb-3 pb-4 pt-1">
      <div className="bg-muted rounded-lg w-9 h-9 flex justify-center items-center">
        {icon}
      </div>
      <div className="flex flex-col">
        <h3 className="text-[16px] font-medium" style={{ paddingTop: '2px' }}>
          {title}
        </h3>
        <p className="text-sm text-muted-foreground -mt-1">{description}</p>
      </div>
    </div>
  );
};

export default FormattingTabHeader;
