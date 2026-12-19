import { useState, useCallback, useRef } from 'react';

export function useHistory<T>(initialState: T) {
  const [state, setState] = useState<T>(initialState);

  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const pastRef = useRef<T[]>([]);
  const futureRef = useRef<T[]>([]);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastPushedRef = useRef<T>(initialState);

  const updateFlags = useCallback(() => {
    setCanUndo(pastRef.current.length > 0);
    setCanRedo(futureRef.current.length > 0);
  }, []);

  const set = useCallback((newState: T | ((prev: T) => T)) => {
    setState(prev => {
      const nextState: T =
        typeof newState === 'function'
          ? (newState as (prev: T) => T)(prev)
          : newState;

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(() => {
        if (
          JSON.stringify(lastPushedRef.current) !==
          JSON.stringify(nextState)
        ) {
          pastRef.current.push(lastPushedRef.current);

          if (pastRef.current.length > 50) {
            pastRef.current.shift();
          }

          futureRef.current = [];
          lastPushedRef.current = nextState;

          updateFlags();
        }

        timeoutRef.current = null;
      }, 800);

      return nextState;
    });
  }, [updateFlags]);

  const undo = useCallback(() => {
    if (pastRef.current.length === 0) return;

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    const previous = pastRef.current.pop();

    if (previous === undefined) return;

    setState(prev => {
      futureRef.current.unshift(prev);
      lastPushedRef.current = previous;

      return previous;
    });

    updateFlags();
  }, [updateFlags]);

  const redo = useCallback(() => {
    if (futureRef.current.length === 0) return;

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    const next = futureRef.current.shift();

    if (next === undefined) return;

    setState(prev => {
      pastRef.current.push(prev);
      lastPushedRef.current = next;

      return next;
    });

    updateFlags();
  }, [updateFlags]);

  const reset = useCallback((newState: T) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    pastRef.current = [];
    futureRef.current = [];
    lastPushedRef.current = newState;

    setState(newState);
    updateFlags();
  }, [updateFlags]);

  return [state, set, { canUndo, canRedo, undo, redo, reset }] as const;
}