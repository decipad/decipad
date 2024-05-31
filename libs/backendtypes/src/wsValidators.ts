import { z } from 'zod';

export const ScenarioWithoutId = z.object({
  name: z.string(),
  pad_id: z.string(),
  user_id: z.string(),
});

export type ScenarioWithoutId = z.infer<typeof ScenarioWithoutId>;

export const Scenario = ScenarioWithoutId.merge(z.object({ id: z.string() }));

export type Scenario = z.infer<typeof Scenario>;

export const CreateScenarioReq = z.object({
  type: z.literal('create_scenario'),
  // payload: Scenario,
});

export type CreateScenarioMessage = z.infer<typeof CreateScenarioReq>;

// TODO probably change this to upsert rathe than update
export const UpdateScenarioReq = z.object({
  type: z.literal('update_scenario'),
  id: z.string(),
  payload: Scenario.omit({ id: true }).partial(),
});

export type UpdateScenarioMessage = z.infer<typeof UpdateScenarioReq>;

export const DeleteScenarioReq = z.object({
  type: z.literal('delete_scenario'),
  payload: z.string(),
});

export type DeleteScenario = z.infer<typeof DeleteScenarioReq>;

export const SuggestionWithoutId = z.object({
  blockId: z.string(),
  value: z.string(),
  scenarioId: z.string(),
});

export type SuggestionWithoutId = z.infer<typeof SuggestionWithoutId>;

export const Suggestion = SuggestionWithoutId.merge(
  z.object({ id: z.string() })
);

export type Suggestion = z.infer<typeof Suggestion>;

export const CreateSuggestionReq = z.object({
  type: z.literal('create_suggestion'),
  payload: SuggestionWithoutId,
});

export type CreateSugestionReq = z.infer<typeof CreateSuggestionReq>;

export const RequestMessage = z.union([
  CreateScenarioReq,
  UpdateScenarioReq,
  DeleteScenarioReq,
  CreateSuggestionReq,
]);

export type RequestMessage = z.infer<typeof RequestMessage>;

export const UpsertScenariosRes = z.object({
  type: z.literal('upsert_scenario'),
  selfCreatedScenario: z.boolean().optional(), // When client has asked to create a scenario themselves, we tell them it was successful so they can switch to it
  payload: z.array(Scenario),
});
export type UpsertScenariosRes = z.infer<typeof UpsertScenariosRes>;

export const DeleteScenarioRes = z.object({
  type: z.literal('delete_scenario'),
  payload: z.string(),
});

export type DeleteScenarioRes = z.infer<typeof DeleteScenarioRes>;

export const UpsertSuggestionRes = z.object({
  type: z.literal('upsert_suggestion'),
  selfCreatedScenario: z.boolean().optional(),
  payload: z.array(
    Suggestion.merge(
      z.object({
        userId: z.string(),
        dateCreated: z.number(),
      })
    )
  ),
});

export type UpsertSuggestionRes = z.infer<typeof UpsertSuggestionRes>;

export const ResponseMessage = z.union([
  UpsertScenariosRes,
  DeleteScenarioRes,
  UpsertSuggestionRes,
]);

export type ResponseMessage = z.infer<typeof ResponseMessage>;
