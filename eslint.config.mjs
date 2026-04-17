import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
  ]),
  {
    rules: {
      // Reading localStorage and calling setState in useEffect on mount is the
      // canonical Next.js pattern for client-only hydration. Disable the rule
      // that incorrectly flags this as a cascading-render risk.
      'react-hooks/set-state-in-effect': 'off',
    },
  },
]);

export default eslintConfig;
