# RouteIQ shared UI

Import `@routeiq/ui/theme.css` once in the client global stylesheet. The theme defines the shared color tokens, while exported components use Tailwind utility classes for their styling. Feature modules should use these primitives instead of introducing duplicate controls.

## Visual tokens

- Font: Inter, with Segoe UI and Arial fallbacks.
- Primary: `#503BFF`; hover: `#4029EC`.
- App background: `#F6F8FC`; surface: `#FFFFFF`.
- Main text: `#101B36`; secondary text: `#35476A`; muted text: `#7182A2`.
- Borders: `#DCE4F0`.
- Spacing and type: compact dashboard scale, 11px labels, 13px body/control text, 14px default text, 16px card headings, and 24px page headings.
- Corners: 6px small controls, 10px inputs and buttons, 12px cards.

Set `data-theme="dark"` on the document root to use the included dark theme. Components and Tailwind semantic colors read from the same CSS variables.

## Components

The package exports `Button`, `Badge`, `Card` and its layout parts, `Input`, `Select`, and `cn` for composing optional class names. Import components and `cn` from `@routeiq/ui`.

Run the client and visit `/ui-preview` to see the shared components and their supported variants in the browser.

`Button` accepts native button props plus `variant`, `size` (`sm`, `md`, `lg`, or `icon`), `icon`, and `iconPosition` (`left` or `right`). For an icon-only button, use `size="icon"`, provide `icon`, and set an accessible name with `aria-label`.

`Input` accepts the native input props plus optional `label`, `helperText`, `error`, `icon`, `iconPosition` (`left` or `right`), and `size` (`sm`, `md`, or `lg`). Labels and helper/error text are associated accessibly with the input; `className` is applied to the native input. Use `htmlSize` when you need the native HTML `size` attribute.
