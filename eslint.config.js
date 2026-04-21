import globals from 'globals';
import pluginJs from '@eslint/js';
import tseslint from 'typescript-eslint';
import pluginReactConfig from 'eslint-plugin-react/configs/recommended.js';
import eslintConfigPrettier from 'eslint-config-prettier';

export default [
  { languageOptions: { globals: globals.browser } },
  pluginJs.configs.recommended,
  ...tseslint.configs.recommended,
  pluginReactConfig,
  eslintConfigPrettier,
  {
    // Reduce noise for this large legacy TypeScript + React repo.
    // Many rules are intentionally relaxed here so linting is actionable
    // and non-blocking while incremental fixes are applied.
    rules: {
      'react/jsx-uses-react': 'off',
      'react/react-in-jsx-scope': 'off',

      // Disable noisy rules that produce a large volume of warnings/errors
      // until the codebase is gradually cleaned up.
      'react/prop-types': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/ban-types': 'off',
      'react/display-name': 'off',
      'react/no-unescaped-entities': 'off',
      'no-empty': 'off',
    },
  },
];
