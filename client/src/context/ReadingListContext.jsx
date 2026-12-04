import { createContext, useContext, useEffect, useReducer } from 'react';

const STORAGE_KEY = 'library_reading_list_v1';

function readInitialList() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK': {
      const book = action.payload;
      if (!book?.id) return state;
      if (state.some((item) => String(item.id) === String(book.id))) {
        return state;
      }
      return [...state, book];
    }
    case 'REMOVE_BOOK': {
      const targetId = action.payload?.id ?? action.payload;
      return state.filter((item) => String(item.id) !== String(targetId));
    }
    case 'CLEAR_LIST':
      return [];
    case 'MERGE_LIST': {
      const incoming = Array.isArray(action.payload) ? action.payload : [];
      const seen = new Set(state.map((item) => String(item.id)));
      const merged = [...state];
      for (const item of incoming) {
        if (item?.id && !seen.has(String(item.id))) {
          seen.add(String(item.id));
          merged.push(item);
        }
      }
      return merged;
    }
    default:
      return state;
  }
}

const ReadingListContext = createContext(null);

export function ReadingListProvider({ children }) {
  const [items, dispatch] = useReducer(readingListReducer, undefined, readInitialList);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const addBook = (book) => dispatch({ type: 'ADD_BOOK', payload: book });
  const removeBook = (id) => dispatch({ type: 'REMOVE_BOOK', payload: id });
  const clearList = () => dispatch({ type: 'CLEAR_LIST' });
  const mergeGuestList = (guestBooks) => dispatch({ type: 'MERGE_LIST', payload: guestBooks });

  return (
    <ReadingListContext.Provider
      value={{
        items,
        count: items.length,
        dispatch,
        addBook,
        removeBook,
        clearList,
        mergeGuestList,
      }}
    >
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const ctx = useContext(ReadingListContext);
  if (!ctx) {
    throw new Error('useReadingList must be used within a ReadingListProvider');
  }
  return ctx;
}
