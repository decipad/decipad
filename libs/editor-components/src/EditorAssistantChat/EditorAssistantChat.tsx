import { AssistantChat } from '@decipad/ui';
import { useAssistantChat } from './hooks';
import { EditorController } from '@decipad/notebook-tabs';
import { useAIChatHistory, useComputer } from '@decipad/react-contexts';
import { useState } from 'react';

type EditorAssistantChatProps = {
  notebookId: string;
  controller: EditorController;
};

export const EditorAssistantChat: React.FC<EditorAssistantChatProps> = ({
  notebookId,
  controller,
}) => {
  const computer = useComputer();
  const {
    messages,
    clearChat,
    sendUserMessage,
    isGeneratingResponse,
    isGeneratingChanges,
  } = useAssistantChat(notebookId, controller, computer);

  const [aiConfig, updateAIConfig] = useAIChatHistory((state) => [
    state.aiConfig,
    state.updateAIConfig,
  ]);

  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <>
      <div
        css={{
          backgroundColor: 'white',
          position: 'fixed',
          width: 640,
          padding: 20,
          left: 40,
          top: 40,
          zIndex: 1000,
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
          fontSize: 12,
          border: '1px solid #ccc',
        }}
      >
        <button onClick={() => setIsCollapsed(!isCollapsed)}>Collapse</button>
        {!isCollapsed && (
          <div
            css={{
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              gap: 20,
            }}
          >
            <div css={{ display: 'flex', flexDirection: 'column' }}>
              <label htmlFor="askModeSP">Ask Mode System Prompt</label>
              <textarea
                css={{ border: '1px solid #ccc' }}
                name="askModeSP"
                rows={10}
                value={aiConfig.askModePrompt}
                onChange={(e) =>
                  updateAIConfig({ ...aiConfig, askModePrompt: e.target.value })
                }
              />
              <label htmlFor="askModeTemperature">Ask Mode Temperature</label>
              <input
                type="number"
                name="askModeTemperature"
                value={aiConfig.askModeTemperature}
                onChange={(e) =>
                  updateAIConfig({
                    ...aiConfig,
                    askModeTemperature: Number(e.target.value),
                  })
                }
              />
              <div css={{ display: 'flex', gap: 10 }}>
                <label>Use Ask Mode Preprompt</label>
                <input
                  type="checkbox"
                  checked={aiConfig.useAskModePreprompt}
                  onChange={(e) =>
                    updateAIConfig({
                      ...aiConfig,
                      useAskModePreprompt: e.target.checked,
                    })
                  }
                />
              </div>
              <div css={{ display: 'flex', gap: 10 }}>
                <label>Use Ask Mode Pre-trained model</label>
                <input
                  type="checkbox"
                  checked={aiConfig.useAskModePretrainedModel}
                  onChange={(e) =>
                    updateAIConfig({
                      ...aiConfig,
                      useAskModePretrainedModel: e.target.checked,
                    })
                  }
                />
              </div>
              <div css={{ display: 'flex', flexDirection: 'column' }}>
                <label>Create Mode System Prompt</label>
                <textarea
                  css={{ border: '1px solid #ccc' }}
                  rows={10}
                  value={aiConfig.createModePrompt}
                  onChange={(e) =>
                    updateAIConfig({
                      ...aiConfig,
                      createModePrompt: e.target.value,
                    })
                  }
                />
                <label>Ask Mode Temperature</label>
                <input
                  type="number"
                  value={aiConfig.createModeTemperature}
                  onChange={(e) =>
                    updateAIConfig({
                      ...aiConfig,
                      createModeTemperature: Number(e.target.value),
                    })
                  }
                />
                <div css={{ display: 'flex', gap: 10 }}>
                  <label>Use Create Mode Preprompt</label>
                  <input
                    type="checkbox"
                    checked={aiConfig.useCreateModePreprompt}
                    onChange={(e) =>
                      updateAIConfig({
                        ...aiConfig,
                        useCreateModePreprompt: e.target.checked,
                      })
                    }
                  />
                </div>
                <div css={{ display: 'flex', gap: 10 }}>
                  <label>Use Create Mode Pre-trained model</label>
                  <input
                    type="checkbox"
                    checked={aiConfig.useCreateModePretrainedModel}
                    onChange={(e) =>
                      updateAIConfig({
                        ...aiConfig,
                        useCreateModePretrainedModel: e.target.checked,
                      })
                    }
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <AssistantChat
        messages={messages}
        sendMessage={sendUserMessage}
        isGeneratingResponse={isGeneratingResponse}
        isGeneratingChanges={isGeneratingChanges}
        clearChat={clearChat}
      />
    </>
  );
};
