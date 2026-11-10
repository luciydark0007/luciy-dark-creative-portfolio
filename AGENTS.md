<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Portfolio project transformations live in `src/lib/portfolio.ts` so default and uploaded cards share editing and deletion behavior; signed-in edits are private account data, while guest edits stay browser-local and never auto-import into accounts.
- Use one root AccountProvider for verified session state and useAccountField for scope-isolated portfolio/chat persistence, so switching accounts cannot restore another person's data.
- Use the shared `src/components/ui/button.tsx` primitive for new controls and Radix Dialog for project editing and deletion to preserve keyboard and focus behavior.
- Keep public service descriptions and contact details in `src/lib/portfolio-info.ts`, shared by the homepage and chatbot instructions, so visitor answers stay aligned with the site.
- The site-wide dark studio backdrop lives in `src/components/StudioBackground.tsx`, rendered once in `src/routes/__root.tsx`; route pages must not paint their own full-page background layer.
