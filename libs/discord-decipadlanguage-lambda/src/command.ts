import {
  APIBaseInteraction,
  InteractionType,
  APIInteractionResponseChannelMessageWithSource,
} from 'discord-api-types/payloads/v9/interactions';

// allowlist

export type CalculationCodeApplicationCommandDataOption = {
  name: 'code';
};

export type CalculationApplicationCommandDataOption =
  CalculationCodeApplicationCommandDataOption;

export type CalculationCommandData = {
  name: 'calculation';
  options: CalculationApplicationCommandDataOption[];
};

// ----------

export type ApplicationCommandDataOption =
  CalculationApplicationCommandDataOption;

export type ApplicationCommandDataOptions = ApplicationCommandDataOption[];

export type ApplicationCommandData = CalculationCommandData;

export type Command = APIBaseInteraction<
  InteractionType.ApplicationCommand,
  ApplicationCommandData
>;

export type CommandReply =
  APIInteractionResponseChannelMessageWithSource['data'];
