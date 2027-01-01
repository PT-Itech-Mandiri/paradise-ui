// app.json, and the folder the web version is served from. The docs show it under their own address.
module.exports = ({ config }) => ({
  ...config,
  experiments: { baseUrl: process.env.NATIVE_BASE ?? "" },
});
