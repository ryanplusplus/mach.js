'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert');

void describe('ExpectedCallNode', () => {
  let ExpectedCallNode = require('../../src/Tree/ExpectedCallNode.js');

  void it('should be named after it\'s expected call', () => {
    assert.strictEqual(new ExpectedCallNode({
      name: 'foo'
    }).name, 'foo');
  });

  void describe('partialMatch', () => {
    let ExpectedCall = require('../../src/ExpectedCall.js');

    void it('should return true for the expected call\'s mock', () => {
      let mock = { name: 'foo' };
      let node = new ExpectedCallNode(new ExpectedCall(mock, [], true, true));

      assert.strictEqual(node.partialMatch(mock), true);
    });

    void it('should return false for a different mock', () => {
      let node = new ExpectedCallNode(new ExpectedCall({ name: 'foo' }, [], true, true));

      assert.strictEqual(node.partialMatch({ name: 'bar' }), false);
    });

    void it('should return false once the expected call is completed', () => {
      let mock = { name: 'foo' };
      let expectedCall = new ExpectedCall(mock, [], true, true);
      expectedCall.completed = true;
      let node = new ExpectedCallNode(expectedCall);

      assert.strictEqual(node.partialMatch(mock), false);
    });
  });
});
