import rawSnapshot from './github-snapshot.json';

export type GitHubCategory =
  | 'Core & Wallets'
  | 'SDKs & Tools'
  | 'L2 & BTC R&D'
  | 'Ecosystem';

export const GITHUB_CATEGORIES: readonly GitHubCategory[] = [
  'Core & Wallets',
  'SDKs & Tools',
  'L2 & BTC R&D',
  'Ecosystem',
] as const;

export type GitHubEventType = 'release' | 'pr_merged' | 'pr_open' | 'commit';

export interface GitHubActivityEvent {
  id: string;
  type: GitHubEventType;
  repo: string;
  category: GitHubCategory;
  title: string;
  url: string;
  author: string;
  authorAvatar: string | null;
  branch: string;
  timestamp: string;
  shaOrNumber: string;
}

export interface GitHubRepoRelease {
  tagName: string;
  publishedAt: string;
  prerelease: boolean;
  htmlUrl: string;
}

export interface GitHubRepoSummary {
  fullName: string;
  name: string;
  owner: string;
  category: GitHubCategory;
  description: string;
  htmlUrl: string;
  language: string | null;
  stars: number;
  forks: number;
  pushedAt: string;
  defaultBranch: string;
  activeBranch: string;
  commits30d: number;
  mergedPRs30d: number;
  latestRelease: GitHubRepoRelease | null;
}

export interface SyriusAssetLink {
  name: string;
  url: string;
  size: number;
}

export interface SyriusReleaseInfo {
  tagName: string;
  name: string;
  publishedAt: string;
  prerelease: boolean;
  htmlUrl: string;
  assets: {
    macos: SyriusAssetLink | null;
    windows: SyriusAssetLink | null;
    linux: SyriusAssetLink | null;
    checksums: SyriusAssetLink | null;
  };
}

export interface SyriusReleaseBundle {
  releasesPageUrl: string;
  stable: SyriusReleaseInfo | null;
  prerelease: SyriusReleaseInfo | null;
}

export interface GitHubSnapshotSummary {
  activeReposCount: number;
  commits30d: number;
  mergedPRs30d: number;
  activeContributors30d: number;
  latestReleasesCount: number;
}

export interface GitHubSnapshot {
  generatedAt: string;
  source: string;
  summary: GitHubSnapshotSummary;
  syriusRelease: SyriusReleaseBundle;
  activityFeed: GitHubActivityEvent[];
  repos: GitHubRepoSummary[];
}

export const githubSnapshot: GitHubSnapshot = rawSnapshot as GitHubSnapshot;
