import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import os from "os";
import {
  isGithubStorageConfigured,
  readFileFromDataBranch,
  writeFileToDataBranch,
} from "@/lib/githubStorage";

const DATA_FILE_PATH = path.join(process.cwd(), "data", "journal-storage.json");
const TMP_FILE_PATH = path.join(os.tmpdir(), "manthan-journal-storage.json");

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
  "Pragma": "no-cache",
  "Expires": "0",
  "Surrogate-Control": "no-store",
};

declare global {
  // eslint-disable-next-line no-var
  var __JOURNAL_DATA__: Record<string, any> | undefined;
}

function readLocalStoredData(): Record<string, any> {
  let data: Record<string, any> = {};

  // 1. Read from bundled project data directory if present
  try {
    if (fs.existsSync(DATA_FILE_PATH)) {
      const fileData = fs.readFileSync(DATA_FILE_PATH, "utf-8");
      const parsed = JSON.parse(fileData);
      data = { ...data, ...parsed };
    }
  } catch {}

  // 2. Read from OS temp fallback if present
  try {
    if (fs.existsSync(TMP_FILE_PATH)) {
      const tmpData = fs.readFileSync(TMP_FILE_PATH, "utf-8");
      const parsed = JSON.parse(tmpData);
      if (parsed && typeof parsed === "object") {
        const localTs = data.timestamp || 0;
        const tmpTs = parsed.timestamp || 0;
        if (tmpTs >= localTs) {
          data = { ...data, ...parsed };
        }
      }
    }
  } catch {}

  // 3. Overlay in-memory global cache if newer or equal
  if (globalThis.__JOURNAL_DATA__) {
    const curTs = data.timestamp || 0;
    const memTs = globalThis.__JOURNAL_DATA__.timestamp || 0;
    if (memTs >= curTs) {
      data = { ...data, ...globalThis.__JOURNAL_DATA__ };
    }
  }

  return data;
}

function slimArticlesForStorage(articles: any[]): any[] {
  if (!Array.isArray(articles)) return articles;
  return articles.map((art) => {
    if (!art || typeof art !== "object") return art;
    // If the article already has a hosted pdfUrl, don't duplicate multi-MB base64 inside journal-storage.json
    if (art.pdfUrl && typeof art.fileData === "string" && art.fileData.length > 50_000) {
      const { fileData: _omitted, ...rest } = art;
      return rest;
    }
    return art;
  });
}

export async function GET(req: NextRequest) {
  const persistentCloud = isGithubStorageConfigured();
  if (req.nextUrl.searchParams.get("status") === "1") {
    return NextResponse.json(
      {
        success: true,
        persistentCloud,
        storageMode: persistentCloud
          ? "github-cloud"
          : process.env.VERCEL
          ? "ephemeral-tmp"
          : "local-disk",
      },
      { headers: NO_CACHE_HEADERS }
    );
  }

  try {
    let data = readLocalStoredData();

    // Check persistent GitHub data branch and adopt whichever copy has the newer timestamp
    if (persistentCloud) {
      const cloudFile = await readFileFromDataBranch("data/journal-storage.json");
      if (cloudFile) {
        try {
          const cloudParsed = JSON.parse(cloudFile.buffer.toString("utf-8"));
          const localTs = data.timestamp || 0;
          const cloudTs = cloudParsed.timestamp || 0;
          if (cloudParsed && typeof cloudParsed === "object" && cloudTs >= localTs) {
            data = { ...data, ...cloudParsed };
            globalThis.__JOURNAL_DATA__ = data;
            try {
              fs.writeFileSync(TMP_FILE_PATH, JSON.stringify(data, null, 2), "utf-8");
            } catch {}
          }
        } catch {}
      }
    }

    if (data && Object.keys(data).length > 0) {
      return NextResponse.json(
        {
          success: true,
          data,
          timestamp: data.timestamp || 0,
          persistentCloud,
        },
        { headers: NO_CACHE_HEADERS }
      );
    }
  } catch (error) {
    console.error("Error reading journal data:", error);
  }

  return NextResponse.json(
    { success: false, message: "Storage file not yet populated", persistentCloud },
    { headers: NO_CACHE_HEADERS }
  );
}

export async function POST(req: NextRequest) {
  try {
    const payload = await req.json();
    let currentData = readLocalStoredData();
    const persistentCloud = isGithubStorageConfigured();

    // Ensure we merge against latest cloud state if present so partial updates don't drop articles
    if (persistentCloud) {
      const cloudFile = await readFileFromDataBranch("data/journal-storage.json");
      if (cloudFile) {
        try {
          const cloudParsed = JSON.parse(cloudFile.buffer.toString("utf-8"));
          if ((cloudParsed?.timestamp || 0) > (currentData.timestamp || 0)) {
            currentData = { ...currentData, ...cloudParsed };
          }
        } catch {}
      }
    }

    const sanitizedPayload = { ...payload };
    if (Array.isArray(sanitizedPayload.articles)) {
      sanitizedPayload.articles = slimArticlesForStorage(sanitizedPayload.articles);
    }

    const timestamp = sanitizedPayload.timestamp || Date.now();
    const merged = { ...currentData, ...sanitizedPayload, timestamp };

    // 1. Update in-memory global cache
    globalThis.__JOURNAL_DATA__ = merged;

    const jsonString = JSON.stringify(merged, null, 2);

    // 2. Persist to local project data directory (when writable)
    if (!process.env.VERCEL) {
      try {
        const dir = path.dirname(DATA_FILE_PATH);
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true });
        }
        fs.writeFileSync(DATA_FILE_PATH, jsonString, "utf-8");
      } catch {}
    }

    // 3. Persist to OS temp directory
    try {
      fs.writeFileSync(TMP_FILE_PATH, jsonString, "utf-8");
    } catch {}

    // 4. Persist to GitHub dedicated data branch (survives all Vercel deploys & restarts!)
    let persistedToCloud = false;
    if (persistentCloud) {
      persistedToCloud = await writeFileToDataBranch(
        "data/journal-storage.json",
        jsonString,
        `chore(data): sync journal state (${Array.isArray(merged.articles) ? merged.articles.length : 0} articles)`
      );
    }

    return NextResponse.json(
      { success: true, data: merged, timestamp, persistentCloud, persistedToCloud },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (error) {
    console.error("Error saving journal data:", error);
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}
