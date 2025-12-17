const { Client, GatewayIntentBits, SlashCommandBuilder, InteractionType } = require("discord.js");
const client = new Client({ intents: [GatewayIntentBits.Guilds] });
const TOKEN = 'bn5XrAsMzcXICKMgGuLCzQ_BJ-rNSLvk';

client.once('ready', () => {
    console.log(`${client.user.tag} is online! Ready to manage giveaways!`);
});

// Register the /start-giveaway command dynamically
client.on('ready', async () => {
    const guilds = await client.guilds.fetch();

    for (const guild of guilds.values()) {
        const commands = guild.commands;

        await commands.create(
            new SlashCommandBuilder()
                .setName('start-giveaway')
                .setDescription('Start a new giveaway')
                .addStringOption(option =>
                    option.setName('title')
                        .setDescription('The title of the giveaway')
                        .setRequired(true))
                .addStringOption(option =>
                    option.setName('description')
                        .setDescription('A description for the giveaway (optional)')
                        .setRequired(false))
                .addStringOption(option =>
                    option.setName('duration')
                        .setDescription('Duration of the giveaway (e.g., 1d, 2h, 30m)')
                        .setRequired(true))
                .addIntegerOption(option =>
                    option.setName('participants')
                        .setDescription('Maximum number of participants')
                        .setRequired(true))
                .addStringOption(option =>
                    option.setName('prize')
                        .setDescription('The prize to be given away')
                        .setRequired(true))
        );

        console.log(`Commands registered for ${guild.name}`);
    }
});

// Handle interactions
client.on('interactionCreate', async (interaction) => {
    if (interaction.type !== InteractionType.ApplicationCommand) return;

    const { commandName } = interaction;

    if (commandName === 'start-giveaway') {
        const title = interaction.options.getString('title');
        const description = interaction.options.getString('description') || 'No description provided.';
        const duration = interaction.options.getString('duration');
        const participants = interaction.options.getInteger('participants');
        const prize = interaction.options.getString('prize');

        // Convert duration to milliseconds
        const durationMs = parseDuration(duration);
        if (!durationMs) {
            return interaction.reply({ content: 'Invalid duration format. Use formats like 1d, 2h, or 30m.', ephemeral: true });
        }

        await interaction.reply({
            content: `🎉 **${title}**\n${description}\n\n🏆 **Prize:** ${prize}\n⏳ **Duration:** ${duration}\n👥 **Max Participants:** ${participants}\n\nReact with 🎉 to join!`,
            ephemeral: false,
        });

        const message = await interaction.fetchReply();
        await message.react('🎉');

        // Set timeout to end the giveaway
        setTimeout(async () => {
            const reacts = await message.reactions.cache.get('🎉')?.users.fetch();
            const entries = reacts?.filter((user) => !user.bot).randomKey(participants); // Limit participants
            const winner = entries?.length ? entries.join(', ') : 'No valid participants!';

            interaction.followUp(`✨ The giveaway for **${title}** has ended! Congratulations to ${winner}!`);
        }, durationMs);
    }
});

// Utility function to parse duration
function parseDuration(duration) {
    const match = duration.match(/^(\\d+)([dhm])$/);
    if (!match) return null;

    const value = parseInt(match[1], 10);
    const unit = match[2];

    switch (unit) {
        case 'd': return value * 24 * 60 * 60 * 1000; // Days
        case 'h': return value * 60 * 60 * 1000; // Hours
        case 'm': return value * 60 * 1000; // Minutes
        default: return null;
    }
}

client.login(TOKEN);