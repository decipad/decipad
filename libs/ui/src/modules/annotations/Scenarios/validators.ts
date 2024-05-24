// TODO move these to somewhere they can be shared!!
import { z } from 'zod';

export const Scenario = z.object({
  id: z.string(),
  name: z.string(),
  pad_id: z.string(),
  user_id: z.string(),
});

export type Scenario = z.infer<typeof Scenario>;

export const CreateScenarioMessage = z.object({
  type: z.literal('create_scenario'),
  // payload: Scenario,
});

export type CreateScenarioMessage = z.infer<typeof CreateScenarioMessage>;

export const UpdateScenarioMessage = z.object({
  type: z.literal('update_scenario'),
  id: z.string(),
  payload: Scenario.omit({ id: true }).partial(),
});

export type UpdateScenarioMessage = z.infer<typeof UpdateScenarioMessage>;

export const DeleteScenarioMessage = z.object({
  type: z.literal('delete_scenario'),
  payload: z.string(),
});

export type DeleteScenario = z.infer<typeof DeleteScenarioMessage>;

export const Message = z.union([
  CreateScenarioMessage,
  UpdateScenarioMessage,
  DeleteScenarioMessage,
]);

export type Message = z.infer<typeof Message>;
