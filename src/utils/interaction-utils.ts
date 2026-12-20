import { RESTJSONErrorCodes } from 'discord-api-types/v10';
import {
  ActionRowBuilder,
  AttachmentBuilder,
  ButtonBuilder,
  CommandInteraction,
  DiscordAPIError,
  EmbedBuilder,
  GuildChannel,
  InteractionReplyOptions,
  InteractionResponse,
  InteractionUpdateOptions,
  Message,
  MessageComponentInteraction,
  MessageEditOptions,
  MessageFlags,
  StringSelectMenuBuilder,
  ThreadChannel,
  User,
} from 'discord.js';
import { Command } from '../commands';

const Config = require('../../config/config.json');

const IGNORED_ERRORS = [
  RESTJSONErrorCodes.UnknownMessage,
  RESTJSONErrorCodes.UnknownInteraction,
  RESTJSONErrorCodes.InteractionHasAlreadyBeenAcknowledged,
];

export class InteractionUtils {
  public static async deferReply(
    interaction: CommandInteraction | MessageComponentInteraction,
    hidden = false
  ): Promise<InteractionResponse> {
    try {
      return await interaction.deferReply({
        ...(hidden ? { flags: MessageFlags.Ephemeral } : {}),
      });
    } catch (error) {
      if (
        error instanceof DiscordAPIError &&
        IGNORED_ERRORS.includes(error.code as number)
      ) {
        return;
      } else {
        throw error;
      }
    }
  }

  public static async send(
    interaction: CommandInteraction | MessageComponentInteraction,
    content:
      | string
      | EmbedBuilder
      | Array<EmbedBuilder>
      | InteractionReplyOptions,
    components?: ActionRowBuilder<ButtonBuilder | StringSelectMenuBuilder>[],
    files?: AttachmentBuilder[],
    hidden = false
  ): Promise<Message> {
    try {
      const options: InteractionReplyOptions = this.setContent(
        content
      ) as InteractionReplyOptions;
      if (interaction.deferred || interaction.replied) {
        return await interaction.followUp({
          ...options,
          ...(hidden ? { flags: MessageFlags.Ephemeral } : {}),
          components,
          files,
        });
      } else {
        const response = await interaction.reply({
          ...options,
          ...(hidden ? { flags: MessageFlags.Ephemeral } : {}),
          withResponse: true,
          components,
          files,
        });
        return response.resource?.message;
      }
    } catch (error) {
      if (
        error instanceof DiscordAPIError &&
        IGNORED_ERRORS.includes(error.code as number)
      ) {
        return;
      } else {
        throw error;
      }
    }
  }

  private static setContent(
    content:
      | string
      | EmbedBuilder
      | EmbedBuilder[]
      | InteractionReplyOptions
      | MessageEditOptions
      | InteractionUpdateOptions
  ) {
    if (typeof content === 'string') {
      return { content };
    } else if (content instanceof EmbedBuilder) {
      return { embeds: [content] };
    } else if (Array.isArray(content)) {
      return { embeds: content };
    } else {
      return content;
    }
  }

  public static async deferUpdate(
    intr: MessageComponentInteraction
  ): Promise<void> {
    await intr.deferUpdate();
  }

  public static async editReply(
    intr: CommandInteraction | MessageComponentInteraction,
    content: string | EmbedBuilder | Array<EmbedBuilder>,
    components?: ActionRowBuilder<ButtonBuilder | StringSelectMenuBuilder>[]
  ): Promise<Message> {
    try {
      const options: MessageEditOptions = this.setContent(
        content
      ) as MessageEditOptions;
      return await intr.editReply({ ...options, components });
    } catch (error) {
      if (
        error instanceof DiscordAPIError &&
        IGNORED_ERRORS.includes(error.code as number)
      ) {
        return;
      } else {
        throw error;
      }
    }
  }

  public static async update(
    intr: MessageComponentInteraction,
    content?:
      | string
      | EmbedBuilder
      | Array<EmbedBuilder>
      | InteractionUpdateOptions,
    components?: ActionRowBuilder<ButtonBuilder | StringSelectMenuBuilder>[]
  ): Promise<Message> {
    try {
      const options: InteractionUpdateOptions = this.setContent(
        content
      ) as InteractionUpdateOptions;

      const response = await intr.update({
        ...options,
        components,
        withResponse: true,
      });
      return response.resource?.message;
    } catch (error) {
      if (
        error instanceof DiscordAPIError &&
        IGNORED_ERRORS.includes(error.code as number)
      ) {
        return;
      } else {
        throw error;
      }
    }
  }

  public static canUse(
    command: Command,
    interaction: CommandInteraction
  ): boolean {
    return (
      (interaction.channel instanceof GuildChannel ||
        interaction.channel instanceof ThreadChannel) &&
      interaction.channel
        .permissionsFor(interaction.user)
        .has(command.requireClientPerms)
    );
  }

  public static isDeveloper(user: User): boolean {
    return Config.developers.includes(user.id);
  }

  public static isOnCooldown(
    interaction: CommandInteraction,
    command: Command
  ): boolean {
    if (command.cooldown) {
      const limited = command.cooldown.take(interaction.user.id);
      return limited;
    }
  }

  public static isTooLewdForChannel(
    interaction: CommandInteraction,
    command: Command
  ): boolean {
    if (interaction.channel instanceof GuildChannel) {
      return (interaction.channel.nsfw && command.nsfw) || !command.nsfw;
    }
    return true;
  }
}
