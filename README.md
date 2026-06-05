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
