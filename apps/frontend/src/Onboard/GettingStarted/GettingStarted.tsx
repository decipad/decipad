import { cssVar, grey200, h1, h2, p14Bold, p16Regular } from '@decipad/ui';
import {
  fadeUp,
  fadeUp3,
  fadeUp6,
  text_shimmer,
} from 'libs/ui/src/styles/animations';
import notebookIllustration from './notebookIllustration.svg';
import connectionIllustration from './connectionIllustration.svg';
import teamIllustration from './teamIllustration.svg';

const GettingStarted = () => {
  const OPTIONS = [
    {
      title: 'Notebook',
      desc: 'Create one place to organize all your data',
      img: notebookIllustration,
      btn: 'Create',
      create: () => false,
    },
    {
      title: 'Connect to your data',
      desc: 'Connect your data sources to your notebook',
      img: connectionIllustration,
      btn: 'Connect',
      create: () => false,
    },
    {
      title: 'Tell your team',
      desc: 'Invite your team to collaborate on your notebook',
      img: teamIllustration,
      btn: 'Invite',
      create: () => false,
    },
  ];

  return (
    <div css={[fadeUp]}>
      <h2
        css={[
          { textAlign: 'center', fontSize: '2rem !important' },
          h1,
          text_shimmer,
        ]}
      >
        You are good to go!
      </h2>

      <p
        css={[
          p16Regular,
          { marginBottom: '30px', textAlign: 'center' },
          fadeUp3,
        ]}
      >
        Explore the different ways to use Decipad
      </p>

      <div css={[optionsContainer, fadeUp6]}>
        {OPTIONS.map((option) => (
          <div css={optionsContainerItem} key={option.title}>
            <img css={{ margin: 'auto' }} src={option.img} alt={option.title} />
            <div>
              <h3 css={h2}>{option.title}</h3>
              <p css={p16Regular}>{option.desc}</p>
            </div>

            <span css={{ width: '100%' }}>
              <button onClick={option.create} css={[p14Bold, btn]}>
                {option.btn}
              </button>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

const optionsContainer = {
  display: 'flex',
  flexDirection: 'row',
  gap: '20px',
  marginTop: '30px',
};

const optionsContainerItem = {
  display: 'flex',
  flexDirection: 'column',
  gap: '10px',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  backgroundColor: 'white',
  padding: '20px',
  width: 300,
  border: `1px solid ${grey200.hex}`,
  boxShadow: '0px 2px 24px -4px rgba(0, 0, 0, 0.1)',
  borderRadius: 15,
};

const btn = {
  width: '100%',
  padding: '7px 15px',
  borderRadius: 10,
  border: `1px solid ${grey200.hex}`,
  color: cssVar('strongTextColor'),
  transition: 'background-color 0.3s ease',

  ':hover': {
    backgroundColor: grey200.hex,
  },
};

export default GettingStarted;
