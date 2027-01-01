module.exports = {
  preset: "jest-expo",
  // There is no native side in a test. This one picks the files that do without.
  resolver: "react-native-reanimated/jest/resolver.js",
  setupFiles: ["react-native-gesture-handler/jestSetup"],
  setupFilesAfterEnv: ["./tests/setup.ts"],
  testMatch: ["<rootDir>/tests/**/*.test.{ts,tsx}"],
  // A part is drawn sixteen times, which is slow on a small machine.
  testTimeout: 60_000,
  moduleNameMapper: { "^@/(.*)$": "<rootDir>/$1" },
};
