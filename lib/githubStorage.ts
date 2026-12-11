/**
 * Persistent GitHub Data-Branch Storage Adapter
 *
 * Uses a dedicated GitHub branch (default: "journal-data-store") to store
 * journal-storage.json and uploaded article PDFs permanently across Vercel
 * deployments and serverless container restarts—without triggering main-branch builds.
 */

const GITHUB_REPO = process.env.GITHUB_REPO || "manthaninternational2025-maker/architect-web-main";
const GITHUB_DATA_BRANCH = process.env.GITHUB_DATA_BRANCH || "journal-data-store";
const GITHUB_BASE_BRANCH = process.env.GITHUB_BASE_BRANCH || "main";

export function getGithubToken(): string | undefined {
  const token =
    process.env.GITHUB_TOKEN ||
    process.env.GH_STORAGE_TOKEN ||
    process.env.VERCEL_GITHUB_TOKEN ||
    "";
  return token.trim() || undefined;
}

export function isGithubStorageConfigured(): boolean {
  return Boolean(getGithubToken());
}

function githubHeaders(token: string): Record<string, string> {
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "User-Agent": "Manthan-Journal-Storage",
    "X-GitHub-Api-Version": "2022-11-28",
  };
}

async function ensureDataBranchExists(token: string): Promise<boolean> {
  try {
    const refUrl = `https://api.github.com/repos/${GITHUB_REPO}/git/ref/heads/${GITHUB_DATA_BRANCH}`;
    const check = await fetch(refUrl, {
      headers: githubHeaders(token),
      cache: "no-store",
    });
    if (check.ok) return true;

    // Create branch from main HEAD
    const baseRes = await fetch(
      `https://api.github.com/repos/${GITHUB_REPO}/git/ref/heads/${GITHUB_BASE_BRANCH}`,
      { headers: githubHeaders(token), cache: "no-store" }
    );
    if (!baseRes.ok) return false;
    const baseJson = await baseRes.json();
    const sha = baseJson?.object?.sha;
    if (!sha) return false;

    const createRes = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/git/refs`, {
      method: "POST",
      headers: {
        ...githubHeaders(token),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ref: `refs/heads/${GITHUB_DATA_BRANCH}`,
        sha,
      }),
    });
    return createRes.ok || createRes.status === 422;
  } catch {
    return false;
  }
}

export async function readFileFromDataBranch(
  repoPath: string
): Promise<{ buffer: Buffer; sha: string } | null> {
  const token = getGithubToken();
  if (!token) return null;

  try {
    const cleanPath = repoPath.replace(/^\/+/, "");
    const url = `https://api.github.com/repos/${GITHUB_REPO}/contents/${cleanPath}?ref=${encodeURIComponent(
      GITHUB_DATA_BRANCH
    )}&_t=${Date.now()}`;

    const res = await fetch(url, {
      headers: githubHeaders(token),
      cache: "no-store",
    });
    if (!res.ok) return null;

    const json = await res.json();
    if (!json || typeof json.sha !== "string") return null;

    if (typeof json.content === "string" && json.content.length > 0) {
      const buffer = Buffer.from(json.content.replace(/\n/g, ""), "base64");
      return { buffer, sha: json.sha };
    }

    // Files > 1MB return download_url / git blob API
    if (json.sha) {
      const blobRes = await fetch(
        `https://api.github.com/repos/${GITHUB_REPO}/git/blobs/${json.sha}`,
        { headers: githubHeaders(token), cache: "no-store" }
      );
      if (blobRes.ok) {
        const blobJson = await blobRes.json();
        if (typeof blobJson.content === "string") {
          const buffer = Buffer.from(blobJson.content.replace(/\n/g, ""), "base64");
          return { buffer, sha: json.sha };
        }
      }
    }
    return null;
  } catch {
    return null;
  }
}

export async function writeFileToDataBranch(
  repoPath: string,
  content: Buffer | string,
  commitMessage: string
): Promise<boolean> {
  const token = getGithubToken();
  if (!token) return false;

  try {
    const branchOk = await ensureDataBranchExists(token);
    if (!branchOk) return false;

    const cleanPath = repoPath.replace(/^\/+/, "");
    const base64Content = Buffer.isBuffer(content)
      ? content.toString("base64")
      : Buffer.from(content, "utf-8").toString("base64");

    const apiUrl = `https://api.github.com/repos/${GITHUB_REPO}/contents/${cleanPath}`;

    for (let attempt = 0; attempt < 2; attempt++) {
      let existingSha: string | undefined;
      try {
        const getRes = await fetch(
          `${apiUrl}?ref=${encodeURIComponent(GITHUB_DATA_BRANCH)}&_t=${Date.now()}`,
          { headers: githubHeaders(token), cache: "no-store" }
        );
        if (getRes.ok) {
          const getJson = await getRes.json();
          existingSha = getJson?.sha;
        }
      } catch {}

      const body: Record<string, string> = {
        message: commitMessage,
        content: base64Content,
        branch: GITHUB_DATA_BRANCH,
      };
      if (existingSha) {
        body.sha = existingSha;
      }

      const putRes = await fetch(apiUrl, {
        method: "PUT",
        headers: {
          ...githubHeaders(token),
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      if (putRes.ok) return true;
      if (putRes.status !== 409) return false;
    }

    return false;
  } catch {
    return false;
  }
}
