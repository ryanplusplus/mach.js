'use strict';

var Node = require('./Node.js');

/**
 * Represents an {@link ExpectedCall} in the {@link Tree.Tree}.
 * @memberof Tree
 */
class ExpectedCallNode extends Node {
  /**
   * Creates a new {@link ExpectedCallNode}
   * @param {import('../ExpectedCall.js')} expectedCall The expected call for this node.
   */
  constructor(expectedCall) {
    super(expectedCall.name);

    /**
     * {@link ExpectedCall} for this node.
     * @name Tree.ExpectedCallNode#expectedCall
     * @type import('../ExpectedCall.js')
     */
    this.expectedCall = expectedCall;
  }

  /**
   * Determines the the {@link Mock} partially matches the {@link ExpectedCall} in this node.
   * @param {import('../Mock.js').MockFunction} mock Mock that was called.
   * @return {boolean} True if the mock partially matches; otherwise false.
   */
  partialMatch(mock) {
    if(this.expectedCall.completed) {
      return false;
    }

    return this.expectedCall.matchesFunction(mock);
  }
}

module.exports = ExpectedCallNode;
