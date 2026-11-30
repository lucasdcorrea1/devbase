export interface DockerContainer {
  ID: string;
  Names: string;
  Image: string;
  Status: string;
  State: string;
  Ports: string;
  CreatedAt: string;
  RunningFor: string;
}

export interface GithubRepo {
  name: string;
  description: string | null;
  updatedAt: string;
  primaryLanguage: { name: string } | null;
  isPrivate: boolean;
  stargazerCount: number;
  forkCount: number;
  url: string;
}

export interface LocalProject {
  name: string;
  path: string;
  gitRemote: string | null;
  lastCommit: string | null;
}

export interface Settings {
  expoProjectPath: string;
  devProjectsRoot: string;
  githubUsername: string;
}

export type Page = 'repos' | 'docker' | 'expo' | 'settings';
