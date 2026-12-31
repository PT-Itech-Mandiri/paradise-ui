module.exports = {
  preset: "jest-expo",
  // There is no native side in a test. This one picks the files that do without.
  resolver: "react-native-reanimated/jest/resolver.js",
  setupFiles: ["react-native-gesture-handler/jestSetup"],
  setupFilesAfterEnv: ["./tests/setup.ts"],
  testMatch: ["<rootDir>/tests/**/*.test.{ts,tsx}"],
  moduleNameMapper: { "^@/(.*)$": "<rootDir>/$1" },
};
