import ts from "typescript-eslint";
export default [
  { ignores: ["**/dist/**", "playwright-report/**", "test-results/**"] },
  ...ts.configs.recommended,
  {
    rules: {
      "no-debugger": "error",
      "no-restricted-imports": [
        "error",
        { paths: ["form-data", "gridfs-stream", "multer-gridfs-storage"] },
      ],
    },
  },
];
