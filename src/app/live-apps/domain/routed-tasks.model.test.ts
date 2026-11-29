import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildRoutedPath,
  INITIAL_ROUTED_TASKS,
  resolveSortedUserTasks,
  shouldBlockNavigationWithGuard,
} from './routed-tasks.model';

test('buildRoutedPath formats nested routes, query params, and wildcard paths', () => {
  assert.equal(buildRoutedPath({ kind: 'no-task' }), '/');
  assert.equal(
    buildRoutedPath({ kind: 'user-tasks', userId: 'u1', order: 'desc' }),
    '/users/u1/tasks?order=desc',
  );
  assert.equal(buildRoutedPath({ kind: 'new-task', userId: 'u2' }), '/users/u2/tasks/new');
  assert.equal(
    buildRoutedPath({ kind: 'not-found', attemptedPath: '/broken/path' }),
    '/broken/path',
  );
});

test('resolveSortedUserTasks and shouldBlockNavigationWithGuard mirror 14-routing resolver and guard', () => {
  const asc = resolveSortedUserTasks(INITIAL_ROUTED_TASKS, 'u1', 'asc');
  const desc = resolveSortedUserTasks(INITIAL_ROUTED_TASKS, 'u1', 'desc');
  assert.equal(asc[0].id, 't1');
  assert.equal(desc[0].id, 't2');

  assert.equal(shouldBlockNavigationWithGuard(true, true, false), true);
  assert.equal(shouldBlockNavigationWithGuard(true, true, true), false);
  assert.equal(shouldBlockNavigationWithGuard(false, true, false), false);
});
