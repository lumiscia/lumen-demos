import { Config } from "@remotion/cli/config";

// The workload's TypeScript imports its siblings as `.js`, as Node's ESM resolution expects.
Config.overrideWebpackConfig((config) => ({
  ...config,
  resolve: {
    ...config.resolve,
    extensionAlias: { ...config.resolve?.extensionAlias, ".js": [".ts", ".tsx", ".js"] },
  },
}));
Config.setPublicDir("node_modules/@lumen-demos/fonts");
