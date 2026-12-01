'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';
import { createBrowserStorage } from '../models/data/DocumentStore';
import { createContainer, type AppServices } from './container';

const ServicesContext = createContext<AppServices | null>(null);

/** Creates the service container once per browser tab (memory-backed during server rendering). */
export function ServicesProvider({ children }: { children: ReactNode }) {
  const [services] = useState(() => createContainer(createBrowserStorage()));
  return <ServicesContext.Provider value={services}>{children}</ServicesContext.Provider>;
}

/** Views use this only to hand dependencies to their ViewModel. */
export function useServices(): AppServices {
  const services = useContext(ServicesContext);
  if (!services) throw new Error('useServices must be used inside <ServicesProvider>.');
  return services;
}
