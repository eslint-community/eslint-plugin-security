/**
 * Detect invisible characters that can be used to hide malicious code from reviewers
 * @author electrohyun
 */

'use strict';

const invisibleCharsRegexp = /[\u3164\uFFA0]/gu;

/**
 * Detects all the invisible characters in a given source text
 *
 * @param {object} options - Options
 * @param {string} options.sourceText - The source text to search for invisible characters
 * @param {number} options.firstLineOffset - The offset of the first line in the source text
 * @returns {Array<{line: number, column: number}>} - An array of reports, each report is an
 *    object with the line and column of the invisible character
 */
function detectInvisibleCharacters({ sourceText, firstLineOffset }) {
  const sourceTextToSearch = sourceText.toString();

  const lines = sourceTextToSearch.split(/\r\n|[\r\n\u2028\u2029]/);

  return lines.reduce((reports, line, lineIndex) => {
    let match;
    let offset = lineIndex == 0 ? firstLineOffset : 0;

    while ((match = invisibleCharsRegexp.exec(line)) !== null) {
      reports.push({ line: lineIndex, column: offset + match.index });
    }

    return reports;
  }, []);
}

function report({ context, node, tokens, message }) {
  if (!tokens || !Array.isArray(tokens)) {
    return;
  }
  const sourceCode = context.sourceCode || context.getSourceCode();
  tokens.forEach((token) => {
    // The source text and not the value: the value of an identifier is decoded (an escaped `\u3164` is not invisible in the source),
    // the one of a private identifier has no `#`, and the one of a comment has no delimiters
    const reports = detectInvisibleCharacters({ sourceText: sourceCode.getText(token), firstLineOffset: token.loc.start.column });

    reports.forEach((report) => {
      context.report({
        node: node,
        data: {
          text: token.value,
        },
        loc: {
          start: {
            line: token.loc.start.line + report.line,
            column: report.column,
          },
          end: {
            line: token.loc.start.line + report.line,
            column: report.column + 1,
          },
        },
        message,
      });
    });
  });
}

//------------------------------------------------------------------------------
// Rule Definition
//------------------------------------------------------------------------------

module.exports = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Detects invisible characters that have no visible glyph and can be used to hide malicious code.',
      category: 'Possible Security Vulnerability',
      recommended: true,
      url: 'https://github.com/eslint-community/eslint-plugin-security/blob/main/docs/rules/detect-invisible-characters.md',
    },
  },
  create(context) {
    const sourceCode = context.sourceCode || context.getSourceCode();
    return {
      Program: function (node) {
        // Most files have none of these characters: skip the check of each token and comment.
        // `search()` and not `test()`: with the `g` flag, `test()` starts at the `lastIndex` left by a previous match
        if (sourceCode.text.search(invisibleCharsRegexp) === -1) {
          return;
        }
        report({
          context,
          node,
          tokens: node.tokens,
          message: "Detected an invisible character introduced in this code: '{{text}}'.",
        });
        report({
          context,
          node,
          tokens: node.comments,
          message: "Detected an invisible character introduced in this comment: '{{text}}'.",
        });
      },
    };
  },
};
