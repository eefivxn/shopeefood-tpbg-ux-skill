import type { Dispatch, ReactNode } from 'react';
import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { createStateFromStorage, savePersistedState, toPersisted } from '../state/persistence';
import type { AppAction } from '../state/reducer';
import { appReducer } from '../state/reducer';
import type { AppState, PersistedState } from '../types/state';
import { getBrowserStorage } from './browserStorage';

export interface AppContextValue {
  readonly state: AppState;
  readonly dispatch: Dispatch<AppAction>;
}

export const AppContext = createContext<AppContextValue | null>(null);

export function AppStateProvider({ children }: { readonly children: ReactNode }): JSX.Element {
  const storage = useMemo(() => getBrowserStorage(), []);
  const [state, dispatch] = useReducer(appReducer, storage, createStateFromStorage);
  const serialized = JSON.stringify(toPersisted(state));

  useEffect(() => {
    savePersistedState(storage, JSON.parse(serialized) as PersistedState);
  }, [storage, serialized]);

  const value = useMemo(() => ({ state, dispatch }), [state, dispatch]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppState(): AppContextValue {
  const context = useContext(AppContext);
  if (context === null) {
    throw new Error('useAppState must be used within an AppStateProvider');
  }
  return context;
}
