import test from 'node:test';
import assert from 'node:assert/strict';
import {
  appendSafeLinkQueryParam,
  authenticateDemoUser,
} from './directives-demo.model';

test('authenticateDemoUser maps admin, user, and guest credentials accurately', () => {
  assert.equal(authenticateDemoUser('admin@example.com', 'admin'), 'admin');
  assert.equal(authenticateDemoUser('USER@example.com', 'user'), 'user');
  assert.equal(authenticateDemoUser('admin@example.com', 'wrong'), 'guest');
  assert.equal(authenticateDemoUser('', ''), 'guest');
});

test('appendSafeLinkQueryParam appends ?from=... safely without corrupting URLs', () => {
  assert.equal(
    appendSafeLinkQueryParam('https://angular.dev', 'myapp-docs-link'),
    'https://angular.dev/?from=myapp-docs-link',
  );
  assert.equal(
    appendSafeLinkQueryParam('https://www.google.com/search?q=angular', 'hub'),
    'https://www.google.com/search?q=angular&from=hub',
  );
});
