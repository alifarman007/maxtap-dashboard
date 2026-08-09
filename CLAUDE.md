# maxtap-dashboard

## Playwright MCP

The `playwright` MCP server is configured per-project in [.mcp.json](.mcp.json). All of its
artifacts belong in the `mcp ss/` folder (gitignored):

```
mcp ss/
├── page-<timestamp>.png     screenshots
├── page-<timestamp>.yml     accessibility snapshots
├── session-<id>/session.md  session log
└── browser-profile/         persistent browser profile
```

**Rule: when calling `browser_take_screenshot` (or any Playwright MCP tool that accepts a
`filename`), either omit `filename` entirely, or prefix it with `mcp ss/`.**

A bare `filename` is resolved against the workspace root, not `--output-dir`, so it drops the
file loose in the project:

- `browser_take_screenshot {}` → `mcp ss/page-<timestamp>.png` ✅
- `browser_take_screenshot { filename: "mcp ss/login.png" }` ✅
- `browser_take_screenshot { filename: "login.png" }` → `./login.png` ❌
