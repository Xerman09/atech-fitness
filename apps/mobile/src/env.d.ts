declare namespace NodeJS {
  interface ProcessEnv {
    EXPO_PUBLIC_API_URL?: string;
    EXPO_PUBLIC_WS_URL?: string;
    EXPO_PUBLIC_WEB_URL?: string;
    EXPO_PUBLIC_MAPLIBRE_STYLE_URL?: string;
  }
}

declare const process: {
  env: NodeJS.ProcessEnv;
};
