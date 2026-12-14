export const MAX_LAYOUT_HISTORY = 25;

export interface LayoutHistoryStacks<T> {
  undo: T[];
  redo: T[];
}

export function pushHistorySnapshot<T>(
  stacks: LayoutHistoryStacks<T>,
  snapshot: T
): LayoutHistoryStacks<T> {
  return {
    undo: [...stacks.undo.slice(-(MAX_LAYOUT_HISTORY - 1)), snapshot],
    redo: [],
  };
}

export function stepUndo<T>(
  stacks: LayoutHistoryStacks<T>,
  current: T
): { nextState: T | null; stacks: LayoutHistoryStacks<T> } {
  if (stacks.undo.length === 0) return { nextState: null, stacks };
  const previous = stacks.undo[stacks.undo.length - 1];
  return {
    nextState: previous,
    stacks: {
      undo: stacks.undo.slice(0, -1),
      redo: [...stacks.redo.slice(-(MAX_LAYOUT_HISTORY - 1)), current],
    },
  };
}

export function stepRedo<T>(
  stacks: LayoutHistoryStacks<T>,
  current: T
): { nextState: T | null; stacks: LayoutHistoryStacks<T> } {
  if (stacks.redo.length === 0) return { nextState: null, stacks };
  const next = stacks.redo[stacks.redo.length - 1];
  return {
    nextState: next,
    stacks: {
      undo: [...stacks.undo.slice(-(MAX_LAYOUT_HISTORY - 1)), current],
      redo: stacks.redo.slice(0, -1),
    },
  };
}
