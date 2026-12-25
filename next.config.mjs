export default {
  devIndicators: false,
  serverExternalPackages: ["fontkit"],
  outputFileTracingIncludes: {
    "/api/card": [
      "./node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2",
      "./node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2",
    ],
  },
  experimental: { cpus: 2 },
};
