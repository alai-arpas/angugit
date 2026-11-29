import test from 'node:test';
import assert from 'node:assert/strict';
import {
  completeEasyTask,
  countTasksByUser,
  createEasyTask,
  EASY_TASK_USERS,
  getUserTasks,
  INITIAL_EASY_TASKS,
  parseStoredEasyTasks,
} from './easytask.model';
import { findLiveAppBySectionId, hasLiveApp, LIVE_APPS_REGISTRY } from '../../domain/live-app-registry.model';

test('LIVE_APPS_REGISTRY exposes 02-essentials EasyTask and resolves lookup helpers', () => {
  assert.ok(LIVE_APPS_REGISTRY.length >= 1);
  assert.equal(hasLiveApp('02-essentials'), true);
  assert.equal(hasLiveApp('99-unknown'), false);

  const entry = findLiveAppBySectionId('02-essentials');
  assert.ok(entry);
  assert.equal(entry.appName, 'EasyTask');
  assert.equal(entry.snapshotName, '36-localstorage');
});

test('EasyTask domain helpers filter, add, complete, and count tasks per user', () => {
  assert.equal(EASY_TASK_USERS.length, 6);
  assert.equal(getUserTasks(INITIAL_EASY_TASKS, 'u3').length, 2);
  assert.equal(getUserTasks(INITIAL_EASY_TASKS, 'u2').length, 0);

  const rejected = createEasyTask(INITIAL_EASY_TASKS, 'u2', {
    title: '   ',
    summary: 'Invalid',
    dueDate: '2026-05-01',
  });
  assert.equal(rejected, null);

  const afterAdd = createEasyTask(
    INITIAL_EASY_TASKS,
    'u2',
    {
      title: '  Review Signals  ',
      summary: '  Test computed() and input()  ',
      dueDate: '2026-05-01',
    },
    () => 't-custom',
  );
  assert.ok(afterAdd);
  assert.equal(afterAdd.length, 4);
  assert.equal(afterAdd[0]?.id, 't-custom');
  assert.equal(afterAdd[0]?.title, 'Review Signals');

  const counts = countTasksByUser(afterAdd);
  assert.equal(counts['u1'], 1);
  assert.equal(counts['u2'], 1);
  assert.equal(counts['u3'], 2);

  const afterComplete = completeEasyTask(afterAdd, 't-custom');
  assert.equal(afterComplete.length, 3);
  assert.equal(getUserTasks(afterComplete, 'u2').length, 0);
});

test('parseStoredEasyTasks restores valid JSON and safely falls back on malformed payloads', () => {
  assert.deepEqual(parseStoredEasyTasks(null), [...INITIAL_EASY_TASKS]);
  assert.deepEqual(parseStoredEasyTasks('{broken-json'), [...INITIAL_EASY_TASKS]);
  assert.deepEqual(parseStoredEasyTasks('[{"invalid":true}]'), [...INITIAL_EASY_TASKS]);
  assert.deepEqual(parseStoredEasyTasks('[]'), []);

  const custom = [
    {
      id: 't99',
      userId: 'u4',
      title: 'Deploy app',
      summary: 'Ship v1',
      dueDate: '2026-07-01',
    },
  ];
  assert.deepEqual(parseStoredEasyTasks(JSON.stringify(custom)), custom);
});
