'use strict';
const plugin = require('../../index.js');
const assert = require('assert').strict;

describe('export plugin object', () => {
  it('should export rules', () => {
    assert(plugin.rules);
    assert(typeof plugin.rules['detect-unsafe-regex'] === 'object');
  });

  it('should export configs', () => {
    assert(plugin.configs);
    assert(plugin.configs['recommended']);
    assert(plugin.configs['recommended-legacy']);
    assert(plugin.configs['recommended-error']);
  });

  it('should set every recommended rule to error in recommended-error', () => {
    const recommended = plugin.configs['recommended'].rules;
    const strict = plugin.configs['recommended-error'].rules;
    assert.deepEqual(Object.keys(strict), Object.keys(recommended));
    for (const level of Object.values(strict)) {
      assert.equal(level, 'error');
    }
    assert.equal(plugin.configs['recommended-error'].plugins.security, plugin);
  });
});
