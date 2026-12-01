/**
 * VIEW BINDING — the only bridge between React and the ViewModel layer.
 *
 * Creates a ViewModel (re-created when `deps` change), subscribes the component
 * to its state, and activates/deactivates it with the component's lifecycle.
 */
import { useEffect, useMemo, useSyncExternalStore, type DependencyList } from 'react';
import type { ViewModel } from '../../viewmodels/core/ViewModel';

export function useViewModel<VM extends ViewModel<object>>(factory: () => VM, deps: DependencyList): VM {
  // `deps` are supplied by the caller, exactly like useMemo.
  const vm = useMemo(factory, deps);
  useSyncExternalStore(vm.subscribe, vm.getSnapshot, vm.getSnapshot);
  useEffect(() => vm.activate(), [vm]);
  return vm;
}
