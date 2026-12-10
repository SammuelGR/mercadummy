import eslint from '@eslint/js';
import { defineConfig } from 'eslint/config';
import prettierConfig from 'eslint-config-prettier/flat';
import tseslint from 'typescript-eslint';

export default defineConfig(
  { ignores: ['dist/', 'dist-worker/', 'dist-scripts/', 'src/infrastructure/postgres/generated/'] },
  eslint.configs.recommended,
  tseslint.configs.strictTypeChecked,
  tseslint.configs.stylisticTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: { allowDefaultProject: ['prisma.config.ts'] },
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'separate-type-imports' }],
      '@typescript-eslint/no-import-type-side-effects': 'error',
      '@typescript-eslint/no-extraneous-class': ['error', { allowWithDecorator: true }],
    },
  },
  // Dependency rule between layers; see docs/backend/architecture.md.
  restrictImports('src/modules/**', ['apps']),
  restrictImports('src/read-models/**', ['apps', 'modules']),
  restrictImports('src/infrastructure/**', ['apps', 'modules', 'read-models']),
  restrictImports('src/config/**', ['apps', 'modules', 'read-models', 'infrastructure']),
  restrictImports('tools/**', ['src']),
  { files: ['**/*.js'], extends: [tseslint.configs.disableTypeChecked] },
  prettierConfig,
);

/** Forbids files matching `files` from importing the given top-level directories. */
function restrictImports(files, directories) {
  return {
    files: [files],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: directories.map((directory) => ({
            group: [`**/${directory}/**`],
            message: `This layer must not import from ${directory}/ (see docs/backend/architecture.md).`,
          })),
        },
      ],
    },
  };
}
