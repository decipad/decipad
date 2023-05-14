import { Button, InputField, h2 } from '@decipad/ui';

export const AddTeamMembers = ({
  teamMembers,
  handleTeamMemberChange,
  addMoreTeamMembers,
}: {
  teamMembers: { id: number; email: string }[];
  handleTeamMemberChange: (id: number, email: string) => void;
  addMoreTeamMembers: () => void;
}) => {
  return (
    <>
      <h2 css={h2}>Add team members</h2>
      <p>
        Decipad is meant to used with your team. invite some co-workers to test
        it out with.
      </p>
      {teamMembers.map((member) => (
        <InputField
          placeholder="Team member email"
          type="email"
          value={member.email}
          onChange={(e) => handleTeamMemberChange(member.id, e.target.value)}
        />
      ))}

      <Button type="text" onClick={() => addMoreTeamMembers()}>
        + Add team member
      </Button>
    </>
  );
};
