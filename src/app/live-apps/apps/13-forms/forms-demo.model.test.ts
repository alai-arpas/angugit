import assert from 'node:assert/strict';
import test from 'node:test';
import {
  checkEmailAvailable,
  checkEqualValues,
  checkMustContainQuestionMark,
  RESERVED_DEMO_EMAIL,
} from './forms-demo.model';

test('checkEqualValues detects matching and mismatched password pairs', () => {
  assert.equal(checkEqualValues('angular123', 'angular123'), true);
  assert.equal(checkEqualValues('angular123', 'angular456'), false);
});

test('checkMustContainQuestionMark and checkEmailAvailable enforce custom login rules', () => {
  assert.equal(checkMustContainQuestionMark('secret?99'), true);
  assert.equal(checkMustContainQuestionMark('secret99'), false);
  assert.equal(checkEmailAvailable(RESERVED_DEMO_EMAIL), false);
  assert.equal(checkEmailAvailable('dev@angular.io'), true);
});
