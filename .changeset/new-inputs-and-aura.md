---
"@a31labs/rax": minor
---

New components: NumberInput, PasswordInput, Slider (single value or range), OtpInput, Indicator, Highlight and Aura. All are in the root export and on their own subpaths.

The package now ships an MCP server, `rax-mcp`, for coding agents: `claude mcp add rax -- npx -y -p @a31labs/rax rax-mcp`. It answers from the installed version's DESIGN.md, with the tools list_components, get_component, search_components and get_design_rules.
