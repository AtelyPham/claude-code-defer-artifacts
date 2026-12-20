# defer-artifacts

With artifacts on, every Claude Code session starts about 8k tokens heavier: 7 artifact tool schemas load upfront, plus the artifacts server's instructions. This mod brings that down to about 1k.

It does two things:

- Moves the artifact tools behind ToolSearch, so Claude loads them only when it needs them.
- Replaces the server's long instructions with a short version that publishes only when you ask.

Measured with `/context` on v2.1.353: 27.6k tokens at session start without the mod, 21.5k with it.

## Claude publishes less on its own

The stock instructions tell Claude to publish an artifact without being asked, "even when the request is phrased as a question". With this mod, Claude publishes when you ask for an artifact or a page to view or share. Otherwise it answers in the chat or writes a file.

In my tests, "build me a dashboard of these sales that I can share with my team" still published. "Can you write up a plan for my team to review?" wrote a file instead of publishing.

To keep the stock behaviour, turn off the `trimInstructions` option on the install screen or later in `/config`. The tools stay behind ToolSearch either way.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install defer-artifacts --marketplace AtelyPham/claude-code-defer-artifacts
```

Answer `y` to add the marketplace, then pick a scope. From a shell:

```
claude plugin install defer-artifacts --marketplace AtelyPham/claude-code-defer-artifacts
```

Artifacts must be on: `enableArtifact` must not be `false` in `~/.claude/settings.json`.

## Related

- Upstream issues on this cost: [#91395](https://github.com/anthropics/claude-code/issues/91395), [#102032](https://github.com/anthropics/claude-code/issues/102032), [#102898](https://github.com/anthropics/claude-code/issues/102898), [#83363](https://github.com/anthropics/claude-code/issues/83363)
- [defer-artifact](https://github.com/zhebil/claude-code-plugins/tree/main/plugins/defer-artifact), a similar plugin for the older built-in `Artifact` tool

## License

MIT
