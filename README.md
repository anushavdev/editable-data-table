# Editable Data Table

React + Vite project for a data-intensive editable table with inline editing, sorting, filtering, pagination, and large dataset support.

## Setup

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## GitHub Pages Deployment

Repository:
`https://github.com/anushavdev/editable-data-table.git`

This project is configured for GitHub Pages with:
- Vite base path set to `/editable-data-table/`
- `homepage` set in `package.json`
- `deploy` script using `gh-pages`
- GitHub Actions workflow for automatic deployment on push to `main`

Automatic deployment:

- Push the project to the `main` branch
- In GitHub repository settings, make sure Pages is set to `GitHub Actions`
- The workflow in `.github/workflows/deploy.yml` will build and publish the site

Manual deployment:

```bash
npm install
npm run deploy
```

After deployment, enable GitHub Pages in the repository settings if needed and use:
`https://anushavdev.github.io/editable-data-table/`

## Features

- Inline editing for text fields such as `name`, `email`, `department`, and `status`
- Inline editing for numeric fields such as `salary` and `quantity`
- Per-row `save`, `cancel`, and `undo`
- Multi-column sorting with ascending and descending toggle
- Text and numeric filtering
- Clear filters action
- CSV export
- Unsaved change tracking with before-leave prompt
- Context-based state management

## Large Dataset Handling

- Generates and renders 12,000 rows
- Uses `react-window` virtual scrolling for performance
- Includes pagination fallback

## Tech Stack

- React
- Vite
- Tailwind CSS
- react-window
- Context + reducer

## Project Structure

```text
src/
  components/
    EditableDataTable.jsx
  context/
    TableContext.jsx
  utils/
    csv.js
    tableData.js
    tableHelpers.js
  constants.js
  main.jsx
```

## Notes

- Table data is generated locally for demo purposes
- Filtering and sorting are client-side
- The project is structured to keep table UI, state, and helper logic separate
