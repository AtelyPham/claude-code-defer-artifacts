# defer-artifacts

A Claude Code mod that cuts what the artifacts feature costs at session start.

Artifacts come from a bundled MCP server, `claude-artifacts`. With artifacts on, a session starts at 27.2k tokens instead of 19.4k (measured with `/context` in interactive sessions on v2.1.353):

- 6.2k for 7 tool schemas loaded upfront (guide, publish_version, publish_files, edit_version, read_artifact, get_artifact, list_artifacts). The other 35 tools are already deferred.
- About 1k for the server instructions. They also tell Claude to publish without being asked, "even when the request is phrased as a question".

`ENABLE_TOOL_SEARCH=true` and `CLAUDE_CODE_SPARE_DEFER_ALL_MCP=1` change neither.

## What it does

1. Marks every `mcp__claude-artifacts__*` tool deferred, so its schema loads through ToolSearch only when Claude needs it. Measured: 27.2k to 21.1k.
2. Replaces the `## claude-artifacts` server instructions (about 2.9k characters) with a 6-line version that says to publish only when the user asks for an artifact or for a page to view or share. Instructions from other MCP servers are left alone.

`/context` still reports 1.3k for the instructions, because it measures the server's raw text. Logging the attachment shows the model receives the short text. Estimated real total: about 20.4k, about 1k over artifacts off.

## The trim changes publish behaviour

Tested in interactive sessions with both parts on, and with the defer alone:

| Prompt | Defer only | Defer and trim |
| --- | --- | --- |
| "Build me a dashboard of these monthly sales that I can share with my team: Jan 120, Feb 150, Mar 90." | Found the tools through ToolSearch, published | Found the tools through ToolSearch, published |
| "Can you write up a short plan for moving our cron jobs to systemd timers? My team will review it." | Tried to publish | Wrote a file, never touched artifacts |

With the trim on, Claude publishes when you ask for an artifact or a shareable page, and otherwise answers in the chat or writes files. If you want the stock behaviour of publishing on its own, turn the trim off.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install defer-artifacts --marketplace AtelyPham/claude-code-defer-artifacts
```

Answer `y` to add the marketplace, then pick a scope. From a shell:

```
claude plugin install defer-artifacts --marketplace AtelyPham/claude-code-defer-artifacts
```

Artifacts must be on: `enableArtifact` not set to false in `~/.claude/settings.json`.

## Options

`trimInstructions` (default on): replace the server instructions with the short version. Turn it off in `/config`, or in `~/.claude/settings.json`:

```json
{ "pluginConfigs": { "defer-artifacts": { "options": { "trimInstructions": false } } } }
```

The tools stay deferred either way.

## Testing

```
claude plugin validate plugins/defer-artifacts
claude plugin test plugins/defer-artifacts
```

Denying publish_version, publish_files and edit_version does not stop Claude from publishing in a manual test: it uses the type-based tools instead (create_from_type and the file and database write tools). To test without creating artifacts, deny every `mcp__claude-artifacts__*` tool except guide, list and read.

## Related

- Upstream issues on the cost: anthropics/claude-code#91395, #102032, #102898, #83363.
- [zhebil/claude-code-plugins defer-artifact](https://github.com/zhebil/claude-code-plugins/tree/main/plugins/defer-artifact), which targets the older built-in `Artifact` tool.

## License

MIT
