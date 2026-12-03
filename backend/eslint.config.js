export default [{
    files: ["**/*.js"],
    languageOptions: { globals: Object.fromEntries(["console", "process", "Buffer", "URL", "fetch", "structuredClone", "setTimeout"].map(name => [name, "readonly"])) },
    rules: { "no-undef": "error", "no-unused-vars": ["error", { argsIgnorePattern: "^_" }], "no-unreachable": "error", "no-dupe-keys": "error", "no-constant-condition": "error" }
}];
