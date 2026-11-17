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

- Keep agency branding in a validated browser-local record and apply custom colors through semantic theme tokens; this preserves the existing client-side mode without introducing accounts or server storage.
- Use Papa Parse for CSV ingestion and pure campaign helpers for generation/export; quoted fields and delimiter detection should not depend on hand-written parsing.
- Render report preview and print output through the same ClientReport component; branding and estimates must match in both views.
