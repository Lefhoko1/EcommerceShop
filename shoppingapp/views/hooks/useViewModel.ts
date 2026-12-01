'use client';

/**
 * VIEW BINDING — the single bridge between React and the ViewModel layer.
 * Creates the ViewModel once per mount, re-renders on state changes, and
 * activates it while the component is visible.
 */
import { useEffect, useState, useSyncExternalStore } from 'react';
import type { ViewModel } from '../../viewmodels/core/ViewModel';

export function useViewModel<VM extends ViewModel<object>>(factory: () => VM): VM {
  const [vm] = useState(factory);
  useSyncExternalStore(vm.subscribe, vm.getSnapshot, vm.getSnapshot);
  useEffect(() => vm.activate(), [vm]);
  return vm;
}
