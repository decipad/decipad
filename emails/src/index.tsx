import { Button } from '@react-email/button';
import { Html } from '@react-email/html';

export default function Email() {
  return (
    <Html>
      <Button
        pX={20}
        pY={12}
        href="https://example.com"
        style={{ background: '#000', color: '#fff' }}
      >
        Click me :P
      </Button>
    </Html>
  );
}

export { default as VercelExample } from './vercel-example';
export { default as GenericInvite } from './generic-invite';
