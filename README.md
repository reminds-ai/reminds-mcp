# reminds-mcp

[![reminds-mcp MCP server](https://glama.ai/mcp/servers/reminds-ai/reminds-mcp/badges/score.svg)](https://glama.ai/mcp/servers/reminds-ai/reminds-mcp)

Official Model Context Protocol (MCP) server for [reminds](https://reminds-app.com) — an AI card note app built around Record, Link, Review, and Use.

Connect AI coding and writing assistants such as Claude Code, Codex, Claude Desktop, and Antigravity to your personal reminds notes with semantic search, structured Markdown retrieval, and safe fleeting thought capture.

- Integration guide: [reminds MCP & Skill Documentation (EN)](https://reminds-app.com/en/features/mcp) ([简体中文](https://reminds-app.com/features/mcp) · [繁體中文](https://reminds-app.com/zh-tw/features/mcp))
- Free config builder: [MCP Client Config Generator](https://reminds-app.com/en/tools/mcp-config)
- Official Agent Skills: [reminds-ai/reminds-skills](https://github.com/reminds-ai/reminds-skills)

## Tools

| Tool              | Description                                                       | Key Parameters                                                                                                                              |
| ----------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `search_notes`    | Semantic search across personal notes; returns matching note GIDs | `query`, `mode` (`qa` \| `retrieval`), `limit` (1–50), `filters` (`timeRange`, `tags`, `pinned`, `hasAttachments`, `state`, `reviewStatus`) |
| `get_notes`       | Batch fetch note titles and Markdown contents by GID              | `gids` (`number[]`, 1–25 items)                                                                                                             |
| `create_fleeting` | Create a new fleeting thought in HTML format                      | `content` (HTML string)                                                                                                                     |
| `get_fleeting`    | Read the HTML content of a fleeting thought by ID                 | `id` (`number`)                                                                                                                             |

> [!NOTE]
> Write operations only create temporary fleeting thoughts (`create_fleeting`); external AI tools cannot modify or delete permanent card notes.

## Prerequisites

1. Open the reminds desktop app and create an API key under **Settings → Security → Developer → API Key**.
2. Keep the key private and never embed it directly in public repositories.

## Connection Modes

### 1. Local Stdio (`npx`)

Recommended for Claude Code, Codex, and Antigravity with Node.js installed:

```json
{
  "mcpServers": {
    "reminds-mcp": {
      "command": "npx",
      "args": ["-y", "reminds-mcp"],
      "env": {
        "API_KEY": "<YOUR_REMINDS_API_KEY>"
      }
    }
  }
}
```

### 2. Remote HTTP with API Key

Suitable when Node.js is unavailable locally and your client supports non-OAuth HTTP MCP servers:

```json
{
  "mcpServers": {
    "reminds-mcp": {
      "type": "http",
      "url": "https://api.reminds-app.com/v1/mcp",
      "headers": {
        "X-Api-Key": "<YOUR_REMINDS_API_KEY>"
      }
    }
  }
}
```

### 3. Remote HTTP with OAuth

Suitable for clients that support OAuth authentication (such as Claude Desktop). Add a Remote MCP Server with the following URL and sign in when prompted:

```text
https://api.reminds-app.com/v1/mcp
```

## Development

```bash
npm install
npm run lint
npm test
npm run build
```

## Glama Listing

View `reminds-mcp` on the [Glama MCP Server Directory](https://glama.ai/mcp/servers/reminds-ai/reminds-mcp) to browse the server's tools, check its quality score, or test it online with [MCP Inspector](https://glama.ai/mcp/inspector).

## Related Resources

- [reminds Homepage](https://reminds-app.com) ([English](https://reminds-app.com/en))
- [MCP & Agent Skill Integration Guide](https://reminds-app.com/en/features/mcp)
- [Free MCP Client Config Generator](https://reminds-app.com/en/tools/mcp-config)
- [MindPilot Thinking Canvas & AI Agent](https://reminds-app.com/mindpilot)
- [reminds-ai/reminds-skills](https://github.com/reminds-ai/reminds-skills)

## License

[MIT](./LICENSE)
