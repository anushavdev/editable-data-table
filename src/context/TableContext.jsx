import { createContext, useContext, useMemo, useReducer } from 'react';
import { createRows, omitKey } from '../utils/tableData';

const initialState = {
  rows: createRows(),
  originalById: {},
  drafts: {},
  history: {}
};

function tableReducer(state, action) {
  switch (action.type) {
    case 'editCell': {
      const { row, key, value } = action;
      const id = row.id;
      const base = state.drafts[id] ?? row;

      return {
        ...state,
        originalById: state.originalById[id]
          ? state.originalById
          : { ...state.originalById, [id]: row },
        drafts: { ...state.drafts, [id]: { ...base, [key]: value } }
      };
    }
    case 'saveRow': {
      const draft = state.drafts[action.id];
      if (!draft) return state;

      return {
        ...state,
        rows: state.rows.map((row) => (row.id === action.id ? draft : row)),
        drafts: omitKey(state.drafts, action.id),
        originalById: omitKey(state.originalById, action.id),
        history: { ...state.history, [action.id]: state.originalById[action.id] ?? draft }
      };
    }
    case 'cancelRow':
      return {
        ...state,
        drafts: omitKey(state.drafts, action.id),
        originalById: omitKey(state.originalById, action.id)
      };
    case 'undoRow': {
      const previous = state.history[action.id];
      if (!previous) return state;

      return {
        ...state,
        rows: state.rows.map((row) => (row.id === action.id ? previous : row)),
        history: omitKey(state.history, action.id)
      };
    }
    case 'saveAll': {
      const drafts = state.drafts;

      return {
        ...state,
        rows: state.rows.map((row) => drafts[row.id] ?? row),
        history: {
          ...state.history,
          ...Object.fromEntries(
            Object.keys(drafts).map((id) => [id, state.originalById[id] ?? drafts[id]])
          )
        },
        drafts: {},
        originalById: {}
      };
    }
    case 'discardAll':
      return { ...state, drafts: {}, originalById: {} };
    default:
      return state;
  }
}

const TableContext = createContext(null);

export function TableProvider({ children }) {
  const [state, dispatch] = useReducer(tableReducer, initialState);
  const value = useMemo(() => ({ state, dispatch }), [state]);

  return <TableContext.Provider value={value}>{children}</TableContext.Provider>;
}

export function useTableStore() {
  const value = useContext(TableContext);
  if (!value) throw new Error('useTableStore must be used inside TableProvider');
  return value;
}
