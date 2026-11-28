<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Editorial architecture
- Keep the editorial shell in EditorialLayout and the four-module home in a dedicated home component; this shares navigation across reading pages without coupling article content to discovery state.
- Keep conversational discovery synchronous and local through discover(), with transient React state; this preview never requires paid AI, persistence or a simulated loader.
- Keep /?view=noticias working alongside /novidades and use /assuntos for the topic index; existing published URLs and paginated links must remain usable.
- Put editorial colors, gradients and shadows in src/styles.css and layout rules in src/styles/editorial.css; components must use semantic tokens and the shared Button.

## Required development workflow
All application code changes must be made directly in the GitHub repository. Do not use the Lovable chat/agent for implementation, fixes, design changes or other code edits. Lovable is used only for sync, preview and deployment. For managed schema/secrets integrations, request explicit user guidance before proceeding; do not silently launch the Lovable agent.
