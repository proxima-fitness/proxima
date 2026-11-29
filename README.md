# Proxima

Proxima builds your training program, then sends a week of it to Hevy so you can log sets in the app you already use.

You tell Proxima your goals, schedule, equipment, and injuries. Andy builds the program from that. You export a week into Hevy and keep logging there. As you train, Proxima reads your Hevy history and updates the plan.

## Use the live site

Open [proximafitness.com](https://proximafitness.com).

Sign in at [app.proximafitness.com](https://app.proximafitness.com).

Connect Hevy on the site. Export a week to Hevy on the site. Claude does not send a week to Hevy.

## Connect Proxima in Claude

Add Proxima as a connector so Claude can use your Proxima account.

1. Open [Add Proxima in Claude](https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=Proxima&connectorUrl=https%3A%2F%2Fmcp.proximafitness.com%2Ffunctions%2Fv1%2Fmcp).
2. Confirm the name is Proxima and the URL is `https://mcp.proximafitness.com/functions/v1/mcp`.
3. Open a chat, choose the plus button, then Connectors, and turn Proxima on.
4. Sign in when Claude asks.

The connector alone does not load the skill files. Upload the plugin in the next section to get them.

If you use Claude Code, run this in a terminal:

```bash
claude mcp add Proxima https://mcp.proximafitness.com/functions/v1/mcp
```

That command connects the tools. It does not load the skill files.

## Skill files for personal use

These files are in the Proxima Training Coach plugin.

- [Build a program](apps/edge-functions/proxima-training-coach/skills/build-program/SKILL.md)
- [Change a program](apps/edge-functions/proxima-training-coach/skills/mutate-program/SKILL.md)
- [Training advice](apps/edge-functions/proxima-training-coach/skills/training-principles/SKILL.md)
- [Workout history and progress](apps/edge-functions/proxima-training-coach/skills/athlete-context/SKILL.md)

To load them in Claude on the web:

1. Zip the [proxima-training-coach](apps/edge-functions/proxima-training-coach) folder so `.claude-plugin/plugin.json` is at the top of the zip.
2. In Claude, open Customize, then Plugins, then Upload plugin.
3. Open the plugin Connectors tab, connect Proxima, and sign in.

If you use Claude Code, open a terminal in `apps/edge-functions` and run:

```bash
claude --plugin-dir ./proxima-training-coach
```

## License

Proxima is licensed under the [GNU AGPL v3.0](LICENSE). If you run a modified version as a network service, you must publish your source code under the same license.

For a commercial license, email jack@proximafitness.com.

"Proxima Fitness" and the Proxima logo are not covered by this license. Forks must use a different name and branding.

Outside pull requests need a signed [Contributor License Agreement](CLA.md). See [CONTRIBUTING.md](CONTRIBUTING.md).

## Working on the code

Local setup for the app is in [apps/landing/README.md](apps/landing/README.md).

The Proxima MCP server README is [apps/edge-functions/README.md](apps/edge-functions/README.md).
