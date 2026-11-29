import { computed, Injectable, signal } from '@angular/core';
import { HttpTraceEntry, summarizeHttpTraces } from '../domain/http-trace.model';

@Injectable({ providedIn: 'root' })
export class HttpInspectorStore {
  private nextId = 1;
  private readonly tracesState = signal<HttpTraceEntry[]>([]);
  private readonly openState = signal<boolean>(false);

  readonly traces = this.tracesState.asReadonly();
  readonly isOpen = this.openState.asReadonly();
  readonly summary = computed(() => summarizeHttpTraces(this.tracesState()));

  recordTrace(entry: Omit<HttpTraceEntry, 'id' | 'timestamp'>): void {
    const now = new Date();
    const timestamp = now.toTimeString().slice(0, 8);
    const fullEntry: HttpTraceEntry = {
      ...entry,
      id: this.nextId++,
      timestamp,
    };
    this.tracesState.update((current) => [fullEntry, ...current].slice(0, 80));
  }

  toggle(): void {
    this.openState.update((open) => !open);
  }

  open(): void {
    this.openState.set(true);
  }

  close(): void {
    this.openState.set(false);
  }

  clear(): void {
    this.tracesState.set([]);
  }
}
