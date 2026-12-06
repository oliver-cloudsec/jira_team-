// Reglas de estilo y calidad del código (las recomendadas por Expo).
// Se corre con "npm run lint" y también en el CI.
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const globals = require('globals');

module.exports = defineConfig([
  expoConfig,
  { ignores: ['dist/*', 'node_modules/*'] },
  // En las pruebas existen test, expect y jest sin importarlos.
  { files: ['__tests__/**/*.js', 'jest.setup.js'], languageOptions: { globals: globals.jest } },
]);
