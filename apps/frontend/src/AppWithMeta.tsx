import { LoadingLogo } from '@decipad/ui';
import { App } from './App';
import { Frame, initSentry, Providers } from './meta';

initSentry();

const AppWithMeta: React.FC = () => (
  <Providers>
    <Frame
      Heading="h1"
      title="Decipad — Make sense of numbers"
      suspenseFallback={
        <>
          <h1>AppWithMeta</h1>
          <LoadingLogo />
        </>
      }
    >
      <App />
    </Frame>
  </Providers>
);
export default AppWithMeta;
