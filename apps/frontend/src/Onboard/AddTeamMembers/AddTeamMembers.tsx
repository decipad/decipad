import { Button, InputField, h1 } from '@decipad/ui';
import { fadeUp, fadeUp3 } from 'libs/ui/src/styles/animations';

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
      <div>
        <h2 css={[h1, fadeUp, { marginBottom: '5px' }]}>
          Invite co-workers to your team
        </h2>
        <p css={fadeUp3}>
          Decipad is meant to be used with your team. invite some co-workers to
          test it out with.
        </p>
      </div>

      <div
        css={[
          {
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            alignItems: 'flex-start',
          },
          fadeUp3,
        ]}
      >
        {teamMembers.map((member) => (
          <InputField
            placeholder="Team member email"
            type="email"
            value={member.email}
            onChange={(e) => handleTeamMemberChange(member.id, e.target.value)}
            key={member.id}
          />
        ))}
        <Button type="text" onClick={() => addMoreTeamMembers()}>
          + Add team member
        </Button>
      </div>
    </>
  );
};
