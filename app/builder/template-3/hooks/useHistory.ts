import { useState, useCallback, useRef } from 'react';

export function useHistory<T>(initialState: T) {
  const [state, setState] = useState(initialState);
  
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const pastRef = useRef<T[]>([]);
  const futureRef = useRef<T[]>([]);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastPushedRef = useRef<T>(initialState);

  const updateFlags = () => {
    setCanUndo(pastRef.current.length > 0);
    setCanRedo(futureRef.current.length > 0);
  };

  const set = useCallback((newState: T | ((prev: T) => T)) => {
    setState(prev => {
      const nextState = typeof newState === 'function' ? (newState as any)(prev) : newState;
      
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        if (JSON.stringify(lastPushedRef.current) !== JSON.stringify(nextState)) {
          pastRef.current.push(lastPushedRef.current);
          if (pastRef.current.length > 50) pastRef.current.shift();
          
          futureRef.current = [];
          lastPushedRef.current = nextState;
          updateFlags();
        }
      }, 800);

      return nextState;
    });
  }, []);

  const undo = useCallback(() => {
    if (pastRef.current.length === 0) return;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    const previous = pastRef.current.pop() as T;
    let hasApplied = false;

    setState(prev => {
      if (!hasApplied) {
        futureRef.current.unshift(prev);
        lastPushedRef.current = previous;
        hasApplied = true;
      }
      return previous;
    });
    
    updateFlags();
  }, []);

  const redo = useCallback(() => {
    if (futureRef.current.length === 0) return;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    const next = futureRef.current.shift() as T;
    let hasApplied = false;

    setState(prev => {
      if (!hasApplied) {
        pastRef.current.push(prev);
        lastPushedRef.current = next;
        hasApplied = true;
      }
      return next;
    });
    
    updateFlags();
  }, []);

  const reset = useCallback((newState: T) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    pastRef.current = [];
    futureRef.current = [];
    lastPushedRef.current = newState;
    setState(newState);
    updateFlags();
  }, []);

  return [state, set, { canUndo, canRedo, undo, redo, reset }] as const;
}
