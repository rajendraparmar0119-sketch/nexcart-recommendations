'use client';
import { Provider } from 'react-redux';
import { store } from '../lib/store';
import { useEffect } from 'react';
import { fetchCurrentUser } from '../lib/features/authSlice';

function AppInitializer({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    store.dispatch(fetchCurrentUser());
  }, []);

  return <>{children}</>;
}

export default function StoreProvider({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <AppInitializer>{children}</AppInitializer>
    </Provider>
  );
}
