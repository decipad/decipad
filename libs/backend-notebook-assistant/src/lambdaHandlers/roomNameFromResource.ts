type ChatProtocol = 'agent-chat-1';

export const roomNameFromResource = (
  resource: string,
  protocol: ChatProtocol
) => `${resource}/${protocol}`;
