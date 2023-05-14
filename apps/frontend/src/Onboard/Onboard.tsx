import { InputField, h2, grey200, Button, h1 } from '@decipad/ui';
import { css } from '@emotion/react';
import { useState } from 'react';
import { AddTeamMembers } from './AddTeamMembers/AddTeamMembers';
import gridBackground from './grid-lg.png';
import { DecipadLogoBlack } from 'libs/ui/src/icons';

export const Onboard = () => {
  const [step, setStep] = useState(1);
  const [fullname, setFullname] = useState('');
  const [teamMembers, setTeamMembers] = useState([{ id: 1, email: '' }]);

  const next = () => setStep(step + 1);
  const prev = () => setStep(step - 1);

  const addMoreTeamMembers = () => {
    setTeamMembers([...teamMembers, { id: teamMembers.length + 1, email: '' }]);
  };

  const handleTeamMemberChange = (id: number, email: string) => {
    console.log('id', email, id);
    const newTeamMembers = teamMembers.map((member) => {
      if (member.id === id) {
        return { ...member, email };
      }
      return member;
    });
    setTeamMembers(newTeamMembers);
  };

  return (
    <>
      <img src={gridBackground} css={gridBg} />
      <div css={onboardStyle}>
        {step === 1 && (
          <div css={welcomeStyle}>
            <DecipadLogoBlack />
            <h2 css={h1}>Welcome to Decipad!</h2>
            <p>Decipad is a collaborative data science platform.</p>
            <p>Let's get started.</p>
            <Button type="primary" size="extraLarge" onClick={() => next()}>
              Get started
            </Button>
          </div>
        )}

        {step > 1 && (
          <div css={onboardContainer}>
            <div css={onboardItem}>
              {step === 2 && (
                <>
                  <h2 css={h2}>Create a profile</h2>
                  <p>
                    At Decipad, you can build models and reports and collaborate
                    with your team, colleagues and friends.
                  </p>
                  <p>To start with, what is your full name?</p>
                  <InputField
                    autoFocus
                    placeholder="Full name"
                    type="email"
                    required
                    value={fullname}
                    onChange={(e) => setFullname(e.target.value)}
                  />
                </>
              )}

              {step === 3 && (
                <AddTeamMembers
                  teamMembers={teamMembers}
                  handleTeamMemberChange={handleTeamMemberChange}
                  addMoreTeamMembers={addMoreTeamMembers}
                />
              )}

              {step === 4 && <div>Step 3</div>}
            </div>

            <div
              css={{
                display: 'flex',
                flexDirection: 'column',
                gap: '20px',
              }}
            >
              <Button type="primary" onClick={() => next()}>
                Next
              </Button>
              {step > 1 && (
                <Button type="text" onClick={() => prev()}>
                  i'll do this later
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
};

const onboardStyle = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 1,
});

const onboardContainer = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '20px',
  justifyContent: 'space-between',
  backgroundColor: 'white',
  width: '400px',
  height: '400px',
  padding: '30px',
  borderRadius: '30px',
  border: `1px solid ${grey200.hex}`,
  boxShadow: '0px 2px 24px -4px rgba(0, 0, 0, 0.1)',
});

const onboardItem = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '20px',
});

const welcomeStyle = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '10px',
  marginBottom: '20px',
});

const gridBg = css({
  position: 'absolute',
  width: '100%',
  marginTop: '200px',
});
