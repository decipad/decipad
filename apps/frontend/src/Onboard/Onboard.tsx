import { useState } from 'react';
import { InputField, Button, h1, p16Regular, grey200 } from '@decipad/ui';
import { css } from '@emotion/react';
import { AddTeamMembers } from './AddTeamMembers/AddTeamMembers';
import gridBackground from './grid-lg.png';
import { DecipadLogoBlack } from 'libs/ui/src/icons';
import {
  fadeUp,
  fadeUp3,
  fadeUp6,
  text_shimmer,
} from 'libs/ui/src/styles/animations';
import SubscribeToDecipad from './SubscribeToDecipad/SubscribeToDecipad';
import GettingStarted from './GettingStarted/GettingStarted';

export const Onboard = () => {
  const [step, setStep] = useState(0);
  const [fullname, setFullname] = useState('');
  const [teamMembers, setTeamMembers] = useState([{ id: 1, email: '' }]);
  const [onboardDimensions, setOnboardDimensions] = useState([
    { width: 500, height: 300 },
    { width: 500, height: 500 },
    { width: 500, height: 350 },
    { width: 1000, height: 450 },
    { width: 1000, height: 450 },
  ]);
  const next = () => setStep(step + 1);
  const prev = () => setStep(step - 1);

  const addMoreTeamMembers = () => {
    onboardDimensions[step].height = onboardDimensions[step].height + 50;
    setOnboardDimensions(onboardDimensions);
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

  console.log(step);
  return (
    <>
      <img src={gridBackground} css={gridBg} />
      <div css={onboardStyle}>
        {step === 0 && (
          <div css={[welcomeStyle, fadeUp]}>
            <DecipadLogoBlack />
            <h2 css={[h1, text_shimmer]}>Welcome to Decipad!</h2>
            <p css={[p16Regular, { marginBottom: '30px' }, fadeUp3]}>
              An interactive notebook that helps everyone tell stories using
              data.
            </p>
            <span css={fadeUp6}>
              <Button type="primary" size="extraLarge" onClick={() => next()}>
                Get started
              </Button>
            </span>
          </div>
        )}

        {step > 0 && step < 4 && (
          <div
            css={[
              onboardContainer,
              fadeUp,
              {
                height: onboardDimensions[step].height,
                width: onboardDimensions[step].width,
              },
            ]}
          >
            <div css={onboardItem}>
              {step === 1 && (
                <>
                  <div>
                    <h2 css={[h1, fadeUp, { marginBottom: '5px' }]}>
                      Create a profile
                    </h2>
                    <p css={[p16Regular, fadeUp3]}>
                      At Decipad, you can build models and reports and
                      collaborate with your team, colleagues and friends.
                    </p>
                  </div>

                  <div
                    css={[
                      { display: 'flex', flexDirection: 'column', gap: '20px' },
                      fadeUp3,
                    ]}
                  >
                    <InputField
                      autoFocus
                      placeholder="Full name"
                      type="email"
                      required
                      value={fullname}
                      onChange={setFullname}
                    />

                    <div>
                      <p css={{ marginBottom: '10px' }}>
                        how large is your company?
                      </p>
                      <select css={selectStyle}>
                        <option value="1-10">1-10</option>
                        <option value="11-50">11-50</option>
                        <option value="51-200">51-200</option>
                      </select>
                    </div>

                    <div>
                      <p css={{ marginBottom: '10px' }}>What is your role?</p>
                      <select css={selectStyle}>
                        <option value="Engineer">Engineer</option>
                        <option value="Analyst">Analyst</option>
                        <option value="Founder">Founder</option>
                      </select>
                    </div>
                  </div>
                </>
              )}

              {step === 2 && (
                <AddTeamMembers
                  teamMembers={teamMembers}
                  handleTeamMemberChange={handleTeamMemberChange}
                  addMoreTeamMembers={addMoreTeamMembers}
                />
              )}

              {step === 3 && <SubscribeToDecipad />}
            </div>

            <div
              css={[
                {
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '5px',
                  width: '300px',
                  margin: '0 auto',
                },
                fadeUp6,
              ]}
              key={step}
            >
              <Button type="primary" size="extraLarge" onClick={() => next()}>
                Continue
              </Button>
              {step > 0 && (
                <span
                  css={{
                    display: 'flex',
                    justifyContent: 'center',
                    width: '100%',
                    opacity: '0.5',
                    transition: '0.5s ease',
                    ':hover': { opacity: '1' },
                  }}
                >
                  <Button type="text" size="extraLarge" onClick={() => prev()}>
                    i'll do this later
                  </Button>
                </span>
              )}
            </div>
          </div>
        )}

        {step === 4 && <GettingStarted />}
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
  padding: '30px',
  borderRadius: '20px',
  border: `1px solid ${grey200.hex}`,
  transition: '0.3s ease',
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
  gap: '5px',
  marginBottom: '20px',
});

const gridBg = css({
  position: 'absolute',
  width: '100%',
  marginTop: '200px',
});

const selectStyle = css({
  width: '100%',
  padding: '10px 20px',
  borderRadius: 10,
  border: `1px solid ${grey200.hex}`,
});
