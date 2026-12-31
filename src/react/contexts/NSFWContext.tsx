"use client";

import React, { createContext, useContext, useState } from "react";

interface NSFWContextValue {
  nsfw: boolean;
  toggleNsfw: () => void;
}

// 1. Create the context
export const NSFWContext = createContext<NSFWContextValue>({
  nsfw: false,
  toggleNsfw: () => {},
});

// 2. Create a provider component
export function NSFWProvider({ children }: { children: React.ReactNode }) {
  const [nsfw, setNsfw] = useState(true);

  const toggleNsfw = () => {
    setNsfw((prev) => !prev);
  };

  return (
    <NSFWContext.Provider value={{ nsfw, toggleNsfw }}>
      {children}
    </NSFWContext.Provider>
  );
}

// 3. Custom hook for convenience (optional but common pattern)
export function useNSFW() {
  const context = useContext(NSFWContext);
  if (!context) {
    throw new Error("useNSFW must be used within a NSFWProvider");
  }
  return context;
}
