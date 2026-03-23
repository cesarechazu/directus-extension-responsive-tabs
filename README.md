# Directus Responsive Tabs

Responsive group interface for Directus that shows tabs on desktop and switches to a configurable mobile layout on smaller screens.

![Responsive Tabs preview](https://raw.githubusercontent.com/cesarechazu/directus-extension-responsive-tabs/main/img/Tabs.gif)

## Features

- Tabs on desktop
- Configurable mobile mode: `accordion` or `tabs`
- Responsive breakpoint selector
- Automatic section opening when validation errors appear
- Support for opening one or multiple accordion sections
- Default section behavior for first render
- Optional full-width layout

## Requirements

- Directus `^11.0.0`

## Install

```bash
npm install
npm run build
```

For local development:

```bash
npm run dev
```

To link the extension into a Directus project:

```bash
npm run link
```

## Interface

- Interface ID: `responsive-tabs`
- Interface name: `Responsive Tabs`
- Type: `alias`
- Local type: `group`

## Options

![Responsive Tabs options](https://raw.githubusercontent.com/cesarechazu/directus-extension-responsive-tabs/main/img/options.png)

### Mobile Mode

Controls how sections render below the selected breakpoint.

- `Accordion`
- `Tabs`

Default: `Accordion`

### Responsive Breakpoint

Selects the viewport width where the interface switches from desktop tabs to the mobile layout.

- `Below sm (<576px)`
- `Below md (<768px)`
- `Below lg (<992px)`
- `Below xl (<1200px)`
- `Below xxl (<1400px)`

Default: `Below md (<768px)`

### Allow Multiple Sections Open

Keeps multiple sections open at the same time in accordion mode.

Default: `false`

### Default Open Section

Controls the initial open state when there is no previous user-selected state to reuse.

- `First Section`
- `Error Section`
- `None`
- `Full`

Notes:

- `None` and `Full` only apply in mobile accordion mode
- In desktop tabs mode, `Full` falls back to the first section
- If `Open Error Sections` is enabled and validation errors exist, error handling takes priority

Default: `First Section`

### Open Error Sections

Automatically reveals the related section when validation errors appear.

Default: `true`

### Stretch to Full Width

Makes the group fill the available form width.

Default: `false`

## Behavior Notes

- Desktop always renders as tabs
- Mobile rendering depends on `Mobile Mode`
- In accordion mode, validation errors can automatically open the affected section
- In mobile accordion mode, `Full` opens every section on first render

## License

MIT
