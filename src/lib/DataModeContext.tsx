'use client';

import { createContext, useContext, useState, ReactNode } from 'react';

interface DataModeContextType {
  useMockData: boolean;
  toggleDataMode: () => void;
}

const DataModeContext = createContext<DataModeContextType | undefined>(undefined);

export function DataModeProvider({ children }: { children: ReactNode }) {
  const [useMockData, setUseMockData] = useState(true);

  const toggleDataMode = () => {
    setUseMockData((prev) => !prev);
  };

  return (
    <DataModeContext.Provider value={{ useMockData, toggleDataMode }}>
      {children}
    </DataModeContext.Provider>
  );
}

export function useDataMode() {
  const context = useContext(DataModeContext);
  if (context === undefined) {
    throw new Error('useDataMode must be used within a DataModeProvider');
  }
  return context;
}
