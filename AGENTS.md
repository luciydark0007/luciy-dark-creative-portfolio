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

- Portfolio project transformations live in `src/lib/portfolio.ts` so default and uploaded cards share editing and deletion behavior; retain the existing browser-only storage scope unless shared publishing is requested.
- Use the shared `src/components/ui/button.tsx` primitive for new controls and Radix Dialog for project editing and deletion to preserve keyboard and focus behavior.
