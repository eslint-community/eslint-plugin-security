'use strict';

const { format } = require('prettier');
const prettierRC = require('./.prettierrc.json');

/** @type {import('eslint-doc-generator').GenerateOptions} */
const config = {
  ignoreConfig: ['recommended-legacy', 'recommended-error'],
  postprocess: (doc) => format(doc, { ...prettierRC, parser: 'markdown' }),
};

module.exports = config;
