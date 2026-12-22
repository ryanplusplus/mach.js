'use strict';

let Any = require('./Any.js');
let Callback = require('./Callback.js');
let Same = require('./Same.js');

/**
 * Represents an expected call to a {@link Mock}.
 */
class ExpectedCall {
  /**
   * Creates a new {@link ExpectedCall}
   * @param {import('./Mock.js').MockFunction} mock Mock that will be called.
   * @param {object[]} args Arguments that are expected to be used during execution.
   * @param {boolean} required If true the mock is required to be call during execution; other wise it is optional and can be skipped.
   * @param {boolean} checkArgs If true then the arguments passed to the mock should be checked; otherwise they are ignored.
   */
  constructor(mock, args, required, checkArgs) {
    /**
     * {@link Mock} this expected call is based on.
     * @name ExpectedCall#mock
     * @type import('./Mock.js').MockFunction
     */
    this.mock = mock;

    /**
     * Whether or not this expected call was called during execution.
     * @name ExpectedCall#completed
     * @type boolean
     */
    this.completed = false;

    /**
     * Whether or not to check the arguments for this expected call during execution.
     * @name ExpectedCall#checkArgs
     * @type boolean
     */
    this.checkArgs = checkArgs;

    /**
     * Whether or not this expected call is required during execution.
     * @name ExpectedCall#required
     * @type boolean
     */
    this.required = required;

    /**
     * The arguments this expected call expects during execution.
     * @name ExpectedCall#expectedArgs
     * @type object[]
     */
    this.expectedArgs = args;

    /**
     * The arguments this expected call received during execution.
     * @name ExpectedCall#actualArgs
     * @type object[]
     */
    this.actualArgs = undefined;

    /**
     * This expected calls return value.
     * @name ExpectedCall#returnValue
     * @type object
     */
    this.returnValue = undefined;

    /**
     * This expected calls return value.
     * @name ExpectedCall#returnValue
     * @type Error
     */
    this.throwValue = undefined;

    /**
     * If this expected call will invoke a callback this will be the index of
     * that callback in the arguments array that is passed to it at runtime.
     * @type number
     */
    this.callbackIndex = -1;

    /**
     * If this expected call will invoke a callback these are the arguments that will be passed to it.
     * @type {object[]}
     */
    this.callbackArgs = [];

    /**
     * Handle for a callback scheduled but not yet invoked, if any.
     * @type {NodeJS.Immediate|undefined}
     */
    this._callbackTimer = undefined;

    /**
     * Error thrown by the scheduled callback, captured instead of
     * surfacing as an uncaught exception on a later tick.
     * @type {Error|undefined}
     */
    this._callbackError = undefined;
  }

  /**
   * Whether a callback has been scheduled but not yet invoked.
   * @returns {boolean}
   */
  hasPendingCallback() {
    return this._callbackTimer !== undefined;
  }

  /**
   * Error thrown by the most recently invoked callback, if any.
   * @returns {Error|undefined}
   */
  get callbackError() {
    return this._callbackError;
  }

  /**
   * Cancels a scheduled callback that has not yet been invoked.
   */
  cancelPendingCallback() {
    if(this._callbackTimer !== undefined) {
      clearImmediate(this._callbackTimer);
      this._callbackTimer = undefined;
    }
  }

  /**
   * Completes this expected call with the specified arguments.
   * @param {object[]} args Arguments that were used during execution.
   */
  execute(args) {
    this.completed = true;
    this.actualArgs = args;

    if(this.throwValue !== undefined) {
      throw this.throwValue;
    }

    if(this.callbackIndex !== -1) {
      const callback = args && args[this.callbackIndex];

      if(typeof callback !== 'function') {
        throw new Error(
          `expected callback at index ${this.callbackIndex} but received ${callback === undefined ? 'undefined' : typeof callback}`
        );
      }

      const callbackArgs = this.callbackArgs.slice();
      this._callbackError = undefined;
      this._callbackTimer = setImmediate(() => {
        this._callbackTimer = undefined;

        try {
          callback.apply(null, callbackArgs);
        }
        catch(error) {
          this._callbackError = error;
        }
      });
    }

    return this.returnValue;
  }

  /**
   * Checks to see if the specified {@link Mock} is this expected calls mock.
   * @param {import('./Mock.js').MockFunction} mock Mock to compare against this expected calls mock.
   * @returns {boolean} True if the mocks are the same mock; otherwise false.
   */
  matchesFunction(mock) {
    return mock === this.mock;
  }

  /**
   * Checks to see if the specified arguments match this expected calls expected arguments.
   * @param {object[]} args Arguments to compare against this expected calls expected arguments.
   * @returns {boolean} True if the arguments match the expected arguments; otherwise false.
   */
  matchesArguments(args) {
    if(!this.checkArgs) {
      return true;
    }

    if(args.length !== this.expectedArgs.length) {
      return false;
    }

    for(let i = 0; i < args.length; i++) {
      if(this.expectedArgs[i] instanceof Any) {
        continue;
      }

      if(this.expectedArgs[i] instanceof Same) {
        if(!this.expectedArgs[i].matcher(this.expectedArgs[i].value, args[i])) {
          return false;
        }
        else {
          continue;
        }
      }

      if(this.expectedArgs[i] instanceof Callback) {
        if(typeof args[i] !== 'function') {
          return false;
        }
        else {
          continue;
        }
      }

      if(args[i] !== this.expectedArgs[i]) {
        return false;
      }
    }

    return true;
  }

  /**
   * Checks to see if the specified {@link Mock} and arguments match this expected call.
   * @param {import('./Mock.js').MockFunction} mock Mock to compare against this expected calls mock.
   * @param {object[]} args Arguments to compare against this expected calls expected arguments.
   * @returns {boolean} True if the mock and arguments match this expected call; otherwise false.
   */
  matches(mock, args) {
    return this.matchesFunction(mock) && this.matchesArguments(args);
  }

  /**
   * Gets the name of this expected calls mock.
   * @returns {string} The name of this expected calls mock.
   */
  get name() {
    return this.mock.name;
  }
}

module.exports = ExpectedCall;
