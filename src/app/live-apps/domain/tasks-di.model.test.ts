import assert from 'node:assert/strict';
import test from 'node:test';
import {
  filterDiTasks,
  formatTaskStatusLabel,
  INITIAL_DI_TASKS,
  mapOptionValueToTaskStatus,
} from './tasks-di.model';

test('filterDiTasks filters tasks by open, in-progress, done, and all', () => {
  assert.equal(filterDiTasks(INITIAL_DI_TASKS, 'all').length, 3);
  assert.equal(filterDiTasks(INITIAL_DI_TASKS, 'open').length, 1);
  assert.equal(filterDiTasks(INITIAL_DI_TASKS, 'in-progress').length, 1);
  assert.equal(filterDiTasks(INITIAL_DI_TASKS, 'done').length, 1);
});

test('mapOptionValueToTaskStatus and formatTaskStatusLabel map values cleanly', () => {
  assert.equal(mapOptionValueToTaskStatus('in-progress'), 'IN_PROGRESS');
  assert.equal(mapOptionValueToTaskStatus('done'), 'DONE');
  assert.equal(mapOptionValueToTaskStatus('unknown'), 'OPEN');
  assert.equal(formatTaskStatusLabel('IN_PROGRESS'), 'Working on it');
  assert.equal(formatTaskStatusLabel('DONE'), 'Completed');
});
