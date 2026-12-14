import React, { useState } from 'react';
import {
  ArrowLeft,
  ExternalLink,
  FileCode2,
  Folder,
  GitCommit,
  GitFork,
  GitPullRequest,
  Github,
  AlertCircle,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { useOS } from '../OSContext';
import { RealGitHubRepo } from '../osTypes';

interface GhContentItem {
  name: string;
  path: string;
  type: 'file' | 'dir';
  size?: number;
  download_url?: string | null;
  html_url: string;
}

interface GhCommitItem {
  sha: string;
  html_url: string;
  commit: { message: string; author?: { name?: string; date?: string } };
}

interface GhIssueItem {
  id: number;
  number: number;
  title: string;
  state: string;
  html_url: string;
  created_at: string;
  pull_request?: unknown;
}

const GITHUB_OAUTH_URL =
  (import.meta as unknown as { env?: Record<string, string | undefined> }).env
    ?.VITE_GITHUB_OAUTH_URL || '';

export const GitHubIntegration: React.FC = () => {
  const {
    githubUser,
    githubRepos,
    githubEvents,
    githubLoading,
    githubError,
    connectGitHubPublic,
    disconnectGitHub,
  } = useOS();

  const [usernameInput, setUsernameInput] = useState('');
  const [selectedRepo, setSelectedRepo] = useState<RealGitHubRepo | null>(null);
  const [repoTab, setRepoTab] = useState<'files' | 'commits' | 'issues' | 'pulls'>('files');
  const [repoPath, setRepoPath] = useState('');
  const [repoFiles, setRepoFiles] = useState<GhContentItem[]>([]);
  const [viewingFile, setViewingFile] = useState<{ name: string; content: string } | null>(null);
  const [repoCommits, setRepoCommits] = useState<GhCommitItem[]>([]);
  const [repoIssues, setRepoIssues] = useState<GhIssueItem[]>([]);
  const [repoPulls, setRepoPulls] = useState<GhIssueItem[]>([]);
  const [repoLoading, setRepoLoading] = useState(false);
  const [repoError, setRepoError] = useState<string | null>(null);

  const loadRepoData = async (repo: RealGitHubRepo, path = '') => {
    setSelectedRepo(repo);
    setRepoPath(path);
    setViewingFile(null);
    setRepoLoading(true);
    setRepoError(null);
    try {
      const contentsUrl = `https://api.github.com/repos/${repo.full_name}/contents${
        path ? `/${path}` : ''
      }`;
      const [cRes, cmRes, isRes, prRes] = await Promise.all([
        fetch(contentsUrl),
        path === '' ? fetch(`https://api.github.com/repos/${repo.full_name}/commits?per_page=10`) : Promise.resolve(null),
        path === '' ? fetch(`https://api.github.com/repos/${repo.full_name}/issues?state=all&per_page=10`) : Promise.resolve(null),
        path === '' ? fetch(`https://api.github.com/repos/${repo.full_name}/pulls?state=all&per_page=10`) : Promise.resolve(null),
      ]);

      if (!cRes.ok) throw new Error(`GitHub API returned ${cRes.status}`);
      const contentsData = await cRes.json();
      if (Array.isArray(contentsData)) {
        const sorted = (contentsData as GhContentItem[]).sort((a, b) =>
          a.type === b.type ? a.name.localeCompare(b.name) : a.type === 'dir' ? -1 : 1
        );
        setRepoFiles(sorted);
      }

      if (cmRes && cmRes.ok) setRepoCommits((await cmRes.json()) as GhCommitItem[]);
      if (isRes && isRes.ok) {
        const raw = (await isRes.json()) as GhIssueItem[];
        setRepoIssues(raw.filter((i) => !i.pull_request));
      }
      if (prRes && prRes.ok) setRepoPulls((await prRes.json()) as GhIssueItem[]);
    } catch (e) {
      setRepoError(e instanceof Error ? e.message : 'Unable to load repository details.');
    } finally {
      setRepoLoading(false);
    }
  };

  const openRepoFile = async (item: GhContentItem) => {
    if (!selectedRepo) return;
    if (item.type === 'dir') {
      await loadRepoData(selectedRepo, item.path);
      return;
    }
    setRepoLoading(true);
    setRepoError(null);
    try {
      const res = await fetch(
        `https://api.github.com/repos/${selectedRepo.full_name}/contents/${item.path}`
      );
      if (!res.ok) throw new Error(`Failed to fetch file (${res.status})`);
      const data = (await res.json()) as { content?: string; encoding?: string };
      const decoded =
        data.content && data.encoding === 'base64'
          ? decodeURIComponent(escape(window.atob(data.content.replace(/\n/g, ''))))
          : '(Binary or empty file — view directly on GitHub)';
      setViewingFile({ name: item.name, content: decoded });
    } catch (e) {
      setRepoError(e instanceof Error ? e.message : 'Unable to read source file.');
    } finally {
      setRepoLoading(false);
    }
  };

  if (!githubUser) {
    return (
      <div className="h-full overflow-y-auto p-6 bg-gradient-to-br from-[#FFF8F5] via-[#F7EFFF] to-[#E6F4FF] text-[#303B60] flex flex-col items-center justify-center text-center">
        <div className="w-14 h-14 rounded-2xl bg-[#303B60] text-[#FF9FCB] flex items-center justify-center mb-3 shadow-sm">
          <Github className="w-8 h-8" />
        </div>
        <h3 className="font-pixel text-sm">Connect Your Real GitHub Account</h3>
        <p className="text-xs opacity-75 max-w-md mt-1.5 leading-relaxed">
          Zero fake repositories, zero fake commits, and zero fake contribution graphs. Enter any GitHub username to browse real public repositories, source files, commits, issues, and pull requests via the official GitHub REST API.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            connectGitHubPublic(usernameInput);
          }}
          className="mt-4 w-full max-w-sm flex gap-2"
        >
          <input
            type="text"
            value={usernameInput}
            onChange={(e) => setUsernameInput(e.target.value)}
            placeholder="GitHub username (e.g. octocat)"
            className="flex-1 px-3 py-2 rounded-xl bg-white border border-[#CDBBFF] text-xs focus:outline-none focus:border-[#FF6FAD]"
          />
          <button
            type="submit"
            disabled={githubLoading || !usernameInput.trim()}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF6FAD] to-[#75BDF5] text-white font-pixel text-[10px] disabled:opacity-50"
          >
            {githubLoading ? 'Loading...' : 'Connect GitHub'}
          </button>
        </form>

        {GITHUB_OAUTH_URL && (
          <a
            href={GITHUB_OAUTH_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 px-4 py-2 rounded-xl bg-[#303B60] text-white font-bold text-xs flex items-center gap-1.5"
          >
            <Github className="w-4 h-4" /> Sign in with GitHub OAuth
          </a>
        )}

        {githubError && (
          <div className="mt-3 px-3 py-2 rounded-xl bg-[#FFE4F0] text-[#C4346E] text-xs font-semibold">
            {githubError}
          </div>
        )}

        <div className="mt-6 max-w-md rounded-2xl p-3 bg-white/80 border border-[#D9EEFF] text-[11px] text-left space-y-1">
          <div className="font-bold flex items-center gap-1.5 text-[#303B60]">
            <ShieldCheck className="w-4 h-4 text-[#5CC99F]" />
            Security &amp; OAuth Policy
          </div>
          <p className="opacity-75 leading-relaxed">
            No personal access tokens or OAuth secrets are ever stored in frontend code or localStorage. Configure a secure backend OAuth endpoint (`VITE_GITHUB_OAUTH_URL`) for authenticated private-repo sessions.
          </p>
        </div>
      </div>
    );
  }

  // Real Repository Detail Inspector View
  if (selectedRepo) {
    return (
      <div className="h-full flex flex-col bg-[#FFF8F5] text-[#303B60] text-xs">
        <div className="px-4 py-2.5 bg-gradient-to-r from-[#FFEBF4] to-[#E6F4FF] border-b border-[#FF9FCB]/40 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => {
                setSelectedRepo(null);
                setViewingFile(null);
              }}
              className="p-1.5 rounded-xl bg-white border border-[#D9EEFF] hover:bg-[#FFEBF4]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
            <div className="min-w-0">
              <div className="font-mono font-bold truncate">{selectedRepo.full_name}</div>
              <div className="text-[10px] opacity-70">
                ★ {selectedRepo.stargazers_count} · Forks {selectedRepo.forks_count} ·{' '}
                {selectedRepo.language || 'Code'}
              </div>
            </div>
          </div>
          <a
            href={selectedRepo.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 rounded-xl bg-[#303B60] text-white font-pixel text-[9px] flex items-center gap-1"
          >
            Open on GitHub <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <div className="px-4 py-2 bg-white border-b border-[#EFE6F7] flex flex-wrap gap-1.5">
          {(
            [
              ['files', '📁 Files'],
              ['commits', `📝 Commits (${repoCommits.length})`],
              ['issues', `🐞 Issues (${repoIssues.length})`],
              ['pulls', `🔀 PRs (${repoPulls.length})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setRepoTab(id)}
              className={`px-2.5 py-1 rounded-xl font-bold text-[11px] ${
                repoTab === id ? 'bg-[#303B60] text-white' : 'bg-[#F7EFFF]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {repoError && (
            <div className="p-3 rounded-xl bg-[#FFE4F0] text-[#C4346E] font-semibold">
              {repoError}
            </div>
          )}
          {repoLoading && <div className="opacity-65 font-mono">Loading live GitHub data...</div>}

          {!repoLoading && repoTab === 'files' && (
            <>
              {repoPath && (
                <button
                  type="button"
                  onClick={() => {
                    const parent = repoPath.split('/').slice(0, -1).join('/');
                    void loadRepoData(selectedRepo, parent);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#E6F4FF] font-mono text-[11px] font-bold"
                >
                  ← Back ({repoPath})
                </button>
              )}
              {viewingFile ? (
                <div className="rounded-2xl bg-[#161B33] text-[#D9EEFF] overflow-hidden">
                  <div className="px-3 py-2 bg-[#232A4D] flex items-center justify-between font-mono text-[11px]">
                    <span>{viewingFile.name}</span>
                    <button
                      type="button"
                      onClick={() => setViewingFile(null)}
                      className="text-[#FF9FCB] underline"
                    >
                      Back to files
                    </button>
                  </div>
                  <pre className="p-3 overflow-x-auto text-[11px] leading-relaxed whitespace-pre-wrap">
                    {viewingFile.content}
                  </pre>
                </div>
              ) : (
                <div className="space-y-1">
                  {repoFiles.map((item) => (
                    <button
                      key={item.path}
                      type="button"
                      onClick={() => void openRepoFile(item)}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-[#D9EEFF] hover:border-[#FF6FAD] flex items-center justify-between text-left"
                    >
                      <span className="flex items-center gap-2 font-mono font-semibold truncate">
                        {item.type === 'dir' ? (
                          <Folder className="w-4 h-4 text-[#75BDF5]" />
                        ) : (
                          <FileCode2 className="w-4 h-4 text-[#FF6FAD]" />
                        )}
                        {item.name}
                      </span>
                      <span className="text-[10px] opacity-55">
                        {item.type === 'dir' ? 'Folder' : `${item.size ?? 0} B`}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}

          {!repoLoading && repoTab === 'commits' && (
            <div className="space-y-1.5">
              {repoCommits.length === 0 ? (
                <div className="opacity-60">No public commits returned.</div>
              ) : (
                repoCommits.map((cm) => (
                  <a
                    key={cm.sha}
                    href={cm.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 rounded-xl bg-white border border-[#D9EEFF] hover:border-[#FF6FAD] flex items-start justify-between gap-2 block"
                  >
                    <div className="flex items-start gap-2 min-w-0">
                      <GitCommit className="w-4 h-4 text-[#FF6FAD] shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <div className="font-semibold truncate">
                          {cm.commit.message.split('\n')[0]}
                        </div>
                        <div className="text-[10px] opacity-60">
                          {cm.commit.author?.name || 'Author'} · {cm.sha.slice(0, 7)}
                        </div>
                      </div>
                    </div>
                  </a>
                ))
              )}
            </div>
          )}

          {!repoLoading && repoTab === 'issues' && (
            <div className="space-y-1.5">
              {repoIssues.length === 0 ? (
                <div className="opacity-60">No public issues in this repository.</div>
              ) : (
                repoIssues.map((iss) => (
                  <a
                    key={iss.id}
                    href={iss.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 rounded-xl bg-white border border-[#D9EEFF] hover:border-[#FF6FAD] flex items-center justify-between gap-2"
                  >
                    <span className="flex items-center gap-2 font-semibold truncate">
                      <AlertCircle className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" />#{iss.number}{' '}
                      {iss.title}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#F7EFFF] text-[10px] font-bold uppercase">
                      {iss.state}
                    </span>
                  </a>
                ))
              )}
            </div>
          )}

          {!repoLoading && repoTab === 'pulls' && (
            <div className="space-y-1.5">
              {repoPulls.length === 0 ? (
                <div className="opacity-60">No public pull requests in this repository.</div>
              ) : (
                repoPulls.map((pr) => (
                  <a
                    key={pr.id}
                    href={pr.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 rounded-xl bg-white border border-[#D9EEFF] hover:border-[#FF6FAD] flex items-center justify-between gap-2"
                  >
                    <span className="flex items-center gap-2 font-semibold truncate">
                      <GitPullRequest className="w-3.5 h-3.5 text-[#7B5FD3] shrink-0" />#
                      {pr.number} {pr.title}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#E6F4FF] text-[10px] font-bold uppercase">
                      {pr.state}
                    </span>
                  </a>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Real languages aggregated directly from fetched repositories
  const langCounts = githubRepos.reduce<Record<string, number>>((acc, r) => {
    if (r.language) acc[r.language] = (acc[r.language] ?? 0) + 1;
    return acc;
  }, {});
  const topLangs = Object.entries(langCounts).sort((a, b) => b[1] - a[1]);

  return (
    <div className="h-full overflow-y-auto p-4 bg-[#FFF8F5] text-[#303B60] text-xs space-y-4">
      {/* Real Connected GitHub Header */}
      <div className="rounded-2xl p-4 bg-gradient-to-r from-[#FFEBF4] to-[#E6F4FF] border border-[#FF9FCB]/50 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <img
            src={githubUser.avatar_url}
            alt={githubUser.login}
            className="w-12 h-12 rounded-2xl border-2 border-white shadow-sm"
          />
          <div>
            <div className="font-bold text-sm">
              {githubUser.name || githubUser.login}{' '}
              <span className="font-mono text-xs opacity-65">@{githubUser.login}</span>
            </div>
            {githubUser.bio && <div className="text-[11px] opacity-80 max-w-md">{githubUser.bio}</div>}
            <div className="flex gap-3 mt-1 text-[11px] font-semibold opacity-75">
              <span>{githubUser.public_repos} Public Repos</span>
              <span>{githubUser.followers} Followers</span>
              <span>{githubUser.following} Following</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => connectGitHubPublic(githubUser.login)}
            className="p-2 rounded-xl bg-white border border-[#D9EEFF] hover:bg-[#D9EEFF]/40"
            title="Refresh from GitHub API"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${githubLoading ? 'animate-spin' : ''}`} />
          </button>
          <a
            href={githubUser.html_url}
            target="_blank"
            rel="noreferrer"
            className="px-3 py-1.5 rounded-xl bg-[#303B60] text-white font-pixel text-[9px] flex items-center gap-1"
          >
            Profile <ExternalLink className="w-3 h-3" />
          </a>
          <button
            type="button"
            onClick={disconnectGitHub}
            className="px-2.5 py-1.5 rounded-xl bg-[#FFE4F0] text-[#FF6FAD] font-semibold flex items-center gap-1"
          >
            <LogOut className="w-3.5 h-3.5" /> Disconnect
          </button>
        </div>
      </div>

      {/* Real Languages */}
      {topLangs.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-pixel text-[10px] opacity-70 mr-1">LANGUAGES:</span>
          {topLangs.map(([lang, count]) => (
            <span
              key={lang}
              className="px-2.5 py-1 rounded-lg bg-[#D9EEFF] text-[#303B60] font-semibold text-[11px]"
            >
              {lang} ({count})
            </span>
          ))}
        </div>
      )}

      {/* Real Public Repositories (Click any repo to inspect files, code, commits, issues & PRs!) */}
      <div>
        <h4 className="font-pixel text-[10px] text-[#FF6FAD] mb-2">
          PUBLIC REPOSITORIES ({githubRepos.length}) — CLICK TO INSPECT CODE &amp; COMMITS
        </h4>
        {githubRepos.length === 0 ? (
          <div className="p-4 rounded-xl bg-white border border-[#D9EEFF] opacity-65">
            No public repositories found for @{githubUser.login}.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {githubRepos.map((repo) => (
              <button
                key={repo.id}
                type="button"
                onClick={() => void loadRepoData(repo)}
                className="p-3 rounded-2xl bg-white border border-[#D9EEFF] hover:border-[#FF6FAD] transition flex flex-col justify-between gap-2 text-left"
              >
                <div>
                  <div className="font-mono font-bold text-[#303B60] flex items-center justify-between gap-2">
                    <span className="truncate">{repo.name}</span>
                    <span className="text-[10px] text-[#FF6FAD]">Inspect →</span>
                  </div>
                  {repo.description && (
                    <p className="text-[11px] opacity-70 mt-1 line-clamp-2">{repo.description}</p>
                  )}
                </div>
                <div className="flex items-center justify-between text-[10px] opacity-75">
                  <span>{repo.language ?? '—'}</span>
                  <div className="flex items-center gap-2.5">
                    <span className="flex items-center gap-0.5">
                      <Star className="w-3 h-3 text-[#FF6FAD]" /> {repo.stargazers_count}
                    </span>
                    <span className="flex items-center gap-0.5">
                      <GitFork className="w-3 h-3 text-[#75BDF5]" /> {repo.forks_count}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Real Recent Public Activity Events */}
      {githubEvents.length > 0 && (
        <div>
          <h4 className="font-pixel text-[10px] text-[#75BDF5] mb-2">RECENT PUBLIC ACTIVITY</h4>
          <div className="space-y-1.5">
            {githubEvents.slice(0, 6).map((ev) => (
              <div
                key={ev.id}
                className="px-3 py-2 rounded-xl bg-white border border-[#D9EEFF] flex items-center justify-between text-[11px]"
              >
                <span>
                  <strong className="text-[#FF6FAD]">{ev.type.replace('Event', '')}</strong> ·{' '}
                  <span className="font-mono">{ev.repo.name}</span>
                </span>
                <span className="opacity-55">{new Date(ev.created_at).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
