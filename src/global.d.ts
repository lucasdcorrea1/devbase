import type { DockerContainer, GithubRepo, LocalProject, Settings } from './types';

declare global {
  interface Window {
    devbase: {
      minimize: () => Promise<void>;
      maximize: () => Promise<void>;
      close: () => Promise<void>;

      getSettings: () => Promise<Settings>;
      setSettings: (s: Settings) => Promise<boolean>;

      getAutoStart: () => Promise<boolean>;
      setAutoStart: (enabled: boolean) => Promise<boolean>;

      dockerList: () => Promise<DockerContainer[] | { error: string }>;
      dockerAction: (action: string, id: string) => Promise<{ ok: true } | { error: string }>;

      githubRepos: (username: string) => Promise<GithubRepo[] | { error: string }>;
      listProjects: (rootDir: string) => Promise<LocalProject[] | { error: string }>;

      expoStart: (path: string) => Promise<{ ok: true } | { error: string }>;
      expoStop: () => Promise<{ ok: true }>;
      expoStatus: () => Promise<{ running: boolean }>;
      onExpoOutput: (cb: (data: string) => void) => () => void;
      onExpoStatus: (cb: (status: string) => void) => () => void;

      openVSCode: (dir: string) => Promise<boolean>;
      openExplorer: (dir: string) => Promise<boolean>;
      openTerminal: (dir: string) => Promise<boolean>;
      openGitHub: (url: string) => Promise<boolean>;
      openClaude: (dir: string) => Promise<boolean>;
    };
  }
}
