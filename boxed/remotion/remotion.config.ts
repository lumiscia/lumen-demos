import { Config } from "@remotion/cli/config";

// Sources import their siblings as `.js`, as Node's ESM resolution expects.
Config.overrideWebpackConfig((config) => ({
  ...config,
  resolve: {
    ...config.resolve,
    extensionAlias: { ...config.resolve?.extensionAlias, ".js": [".ts", ".tsx", ".js"] },
  },
}));
// scripts/stage.ts copies the Lumen package's media and the workspace fonts here.
Config.setPublicDir("output/public");
Config.setChromiumOpenGlRenderer("angle");
