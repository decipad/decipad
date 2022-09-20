interface UpdatePromptProps {
  onReload: () => void;
}

export const UpdatePrompt = ({ onReload }: UpdatePromptProps) => {
  return (
    <div>
      There is a new version of Deci available.
      <a href="/" onClick={onReload}>
        Click here to update
      </a>
    </div>
  );
};
