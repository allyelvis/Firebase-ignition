
export interface GeneratedFile {
  fileName: string;
  language: 'javascript' | 'typescript' | 'json' | 'shell';
  code: string;
}

export enum AppState {
  INITIAL = 'INITIAL',
  LOADING = 'LOADING',
  CODE_READY = 'CODE_READY',
  ERROR = 'ERROR',
}
