'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert');

void describe('Same', () => {
  let Same = require('../src/Same.js');

  void it('should have the right value', () => {
    var value = 0;
    assert.strictEqual(new Same(value).value, value);
  });

  void it('should default matcher to _.isEqual', () => {
    var same = new Same(0);

    assert.notStrictEqual(same.matcher, undefined);

    assert.strictEqual(same.matcher.length, 2);
    assert.strictEqual(same.matcher(0, 0), true);
    assert.strictEqual(same.matcher(0, 1), false);
  });

  void it('should have specified matcher', () => {
    var matcher = (a, b) => {
      return a !== b;
    };

    var same = new Same(0, matcher);

    assert.strictEqual(same.matcher.length, 2);
    assert.strictEqual(same.matcher(0, 1), true);
    assert.strictEqual(same.matcher(0, 0), false);
  });

  void it('should stringify nicely', () => {
    assert.strictEqual(new Same(0).toString(), 'Same { value: 0, matcher: (a, b) => eq(a, b) }');
  });

  void it('should stringify array values', () => {
    assert.strictEqual(new Same([1, 2, 3]).toString(), 'Same { value: [1,2,3], matcher: (a, b) => eq(a, b) }');
  });

  void it('should stringify object values', () => {
    assert.strictEqual(new Same({ a: 1 }).toString(), 'Same { value: {"a":1}, matcher: (a, b) => eq(a, b) }');
  });

  void it('should stringify string values with quotes', () => {
    assert.strictEqual(new Same('foo').toString(), 'Same { value: "foo", matcher: (a, b) => eq(a, b) }');
  });

  void it('should not throw when stringifying a circular value', () => {
    let circular = {};
    circular.self = circular;

    assert.strictEqual(new Same(circular).toString(), 'Same { value: [object Object], matcher: (a, b) => eq(a, b) }');
  });
});
