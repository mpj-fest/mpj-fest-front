import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import { defineConfig, globalIgnores } from "eslint/config";

/**
 * Konfigurasi ESLint (flat config).
 *
 * CATATAN: file ini sebelumnya TIDAK ADA sehingga `npm run lint` selalu gagal
 * ("couldn't find an eslint.config.js"), padahal seluruh dependensinya sudah
 * terpasang.
 *
 * Rule baru dari `eslint-plugin-react-hooks` v7 (era React Compiler) untuk
 * sementara diturunkan ke "warn" agar tidak langsung menghukum pola
 * `useEffect(() => { fetchData() }, [])` yang sudah dipakai di seluruh
 * aplikasi — bisa dinaikkan ke "error" bertahap setelah dibersihkan.
 */
export default defineConfig([
  globalIgnores(["dist", "node_modules", "backups"]),

  {
    files: ["**/*.{js,jsx}"],
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: "latest",
        ecmaFeatures: { jsx: true },
        sourceType: "module",
      },
    },
    rules: {
      ...js.configs.recommended.rules,
      ...reactHooks.configs.recommended.rules,

      "no-unused-vars": ["error", { varsIgnorePattern: "^[A-Z_]" }],
      "react-refresh/only-export-components": [
        "warn",
        { allowConstantExport: true },
      ],

      // Rule baru v7 — jadikan warning dulu (lihat catatan di atas).
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/refs": "warn",
      "react-hooks/purity": "warn",
    },
  },

  {
    // File konfigurasi berjalan di Node, bukan di browser.
    files: ["vite.config.js", "eslint.config.js"],
    languageOptions: { globals: globals.node },
  },
]);
