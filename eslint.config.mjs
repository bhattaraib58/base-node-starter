import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import jsdoc from 'eslint-plugin-jsdoc';

const responseMethods = new Set([
  'json',
  'jsonp',
  'send',
  'sendStatus',
  'sendFile',
  'download',
  'redirect',
  'render',
  'end',
  'error'
]);

const blankBeforeResponse = {
  meta: { type: 'layout', fixable: 'whitespace', schema: [] },
  create(context) {
    const { sourceCode } = context;
    return {
      ExpressionStatement(node) {
        const call = node.expression;
        if (call.type !== 'CallExpression' || !responseMethods.has(call.callee.property?.name)) {
          return;
        }

        let receiver = call.callee.object;
        while (receiver.type === 'CallExpression' && receiver.callee.type === 'MemberExpression') {
          receiver = receiver.callee.object;
        }

        if (receiver.type !== 'Identifier' || receiver.name !== 'res') {
          return;
        }

        const statements = node.parent.type === 'SwitchCase' ? node.parent.consequent : node.parent.body;
        const index = Array.isArray(statements) ? statements.indexOf(node) : -1;
        if (index < 1) {
          return;
        }

        const previous = statements[index - 1];
        const comments = sourceCode.getCommentsBefore(node);
        const tokens = [previous, ...comments, node];
        if (tokens.some((token, i) => i > 0 && token.loc.start.line > tokens[i - 1].loc.end.line + 1)) {
          return;
        }

        const anchor = tokens.slice(0, -1).findLast((token) => token.loc.start.line === previous.loc.end.line);
        context.report({
          node,
          message: 'Expected a blank line before sending a response.',
          fix: (fixer) => fixer.insertTextAfter(anchor, anchor.loc.end.line === node.loc.start.line ? '\n\n' : '\n')
        });
      }
    };
  }
};

export default [
  {
    ignores: ['public/api-docs', 'node_modules', 'dist', 'build', '**/*{.,-}min.js', '**/*{.,-}min.css']
  },

  js.configs.recommended,

  {
    files: ['**/*.js'],
    plugins: {
      jsdoc
    },
    languageOptions: {
      ecmaVersion: 2025,
      sourceType: 'module',
      globals: {
        module: 'readonly',
        require: 'readonly',
        process: 'readonly',
        __dirname: 'readonly',

        describe: 'readonly',
        it: 'readonly',
        before: 'readonly',
        after: 'readonly'
      }
    },

    rules: {
      // Possible Errors
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      'no-undef': 'error',
      'no-unreachable': 'error',

      // Best Practices
      eqeqeq: ['error', 'always'],
      curly: ['error', 'all'],
      'no-eval': 'error',
      'no-implied-eval': 'error',

      // Variables
      'no-use-before-define': ['error', { functions: false }],

      // ES6+
      'arrow-spacing': ['error', { before: true, after: true }],
      'no-var': 'error',
      'prefer-const': 'error',
      'object-shorthand': ['error', 'always'],

      camelcase: ['error', { properties: 'never' }],
      'no-console': ['error', { allow: ['warn', 'error'] }],

      'jsdoc/require-jsdoc': [
        'error',
        {
          require: {
            FunctionDeclaration: true,
            MethodDefinition: false,
            ClassDeclaration: false,
            ArrowFunctionExpression: true,
            FunctionExpression: false
          }
        }
      ],

      // optional but recommended
      'jsdoc/require-description': 'warn',
      'jsdoc/require-param': 'warn',
      'jsdoc/require-returns': 'warn'
    }
  },
  prettier,
  {
    files: ['**/*.js'],
    plugins: { local: { rules: { 'blank-before-response': blankBeforeResponse } } },
    rules: {
      'padding-line-between-statements': ['error', { blankLine: 'always', prev: '*', next: 'return' }],
      'local/blank-before-response': 'error'
    }
  }
];
