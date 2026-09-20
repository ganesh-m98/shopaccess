/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_BACKEND?: 'api' | 'local';
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
