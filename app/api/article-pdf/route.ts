import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import os from "os";
import {
  isGithubStorageConfigured,
  readFileFromDataBranch,
  writeFileToDataBranch,
} from "@/lib/githubStorage";

const TMP_PDF_DIR = path.join(os.tmpdir(), "manthan-article-pdfs");
const LOCAL_PDF_DIR = path.join(process.cwd(), "public", "uploads", "articles");

interface StoredPdfPayload {
  articleId: string;
  fileName: string;
  mimeType: string;
  dataUrl: string;
  updatedAt: number;
}

declare global {
  // eslint-disable-next-line no-var
  var __ARTICLE_PDFS__: Record<string, StoredPdfPayload> | undefined;
}

function getMemStore(): Record<string, StoredPdfPayload> {
  if (!globalThis.__ARTICLE_PDFS__) {
    globalThis.__ARTICLE_PDFS__ = {};
  }
  return globalThis.__ARTICLE_PDFS__;
}

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

function dataUrlToBuffer(dataUrl: string): { buffer: Buffer; mimeType: string } {
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (match) {
    return {
      mimeType: match[1] || "application/pdf",
      buffer: Buffer.from(match[2], "base64"),
    };
  }
  return {
    mimeType: "application/pdf",
    buffer: Buffer.from(dataUrl.replace(/^data:[^,]+,/, ""), "base64"),
  };
}

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") || "";
    let articleId = "";
    let fileName = "manuscript.pdf";
    let mimeType = "application/pdf";
    let dataUrl = "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      articleId = sanitizeId(String(formData.get("articleId") || ""));
      const file = formData.get("file") as File | null;
      if (file) {
        fileName = file.name || fileName;
        mimeType = file.type || mimeType;
        const bytes = await file.arrayBuffer();
        dataUrl = `data:${mimeType};base64,${Buffer.from(bytes).toString("base64")}`;
      }
    } else {
      const body = await req.json();
      articleId = sanitizeId(String(body.articleId || ""));
      fileName = String(body.fileName || fileName);
      dataUrl = String(body.dataUrl || "");
      const parsed = dataUrlToBuffer(dataUrl);
      mimeType = parsed.mimeType;
    }

    if (!articleId || !dataUrl) {
      return NextResponse.json(
        { success: false, error: "articleId and file content are required" },
        { status: 400 }
      );
    }

    const record: StoredPdfPayload = {
      articleId,
      fileName,
      mimeType,
      dataUrl,
      updatedAt: Date.now(),
    };
    const serialized = JSON.stringify(record);

    // 1. In-memory cache
    getMemStore()[articleId] = record;

    // 2. OS tmp cache
    try {
      if (!fs.existsSync(TMP_PDF_DIR)) fs.mkdirSync(TMP_PDF_DIR, { recursive: true });
      await fs.promises.writeFile(
        path.join(TMP_PDF_DIR, `article-${articleId}.json`),
        serialized,
        "utf-8"
      );
    } catch {}

    // 3. Local project disk (when not on Vercel read-only filesystem)
    if (!process.env.VERCEL) {
      try {
        if (!fs.existsSync(LOCAL_PDF_DIR)) fs.mkdirSync(LOCAL_PDF_DIR, { recursive: true });
        await fs.promises.writeFile(
          path.join(LOCAL_PDF_DIR, `article-${articleId}.json`),
          serialized,
          "utf-8"
        );
      } catch {}
    }

    // 4. Persistent GitHub data branch
    let persistedToCloud = false;
    if (isGithubStorageConfigured()) {
      persistedToCloud = await writeFileToDataBranch(
        `article-pdfs/article-${articleId}.json`,
        serialized,
        `chore(data): save PDF for article #${articleId}`
      );
    }

    return NextResponse.json({
      success: true,
      pdfUrl: `/api/article-pdf?id=${articleId}`,
      persistedToCloud,
    });
  } catch (error) {
    console.error("Error saving article PDF:", error);
    return NextResponse.json(
      { success: false, error: "Failed to store article PDF" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  const rawId = req.nextUrl.searchParams.get("id") || "";
  const articleId = sanitizeId(rawId);
  if (!articleId) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  let record: StoredPdfPayload | null = getMemStore()[articleId] || null;

  // Check OS tmp
  if (!record) {
    try {
      const tmpPath = path.join(TMP_PDF_DIR, `article-${articleId}.json`);
      if (fs.existsSync(tmpPath)) {
        record = JSON.parse(await fs.promises.readFile(tmpPath, "utf-8"));
      }
    } catch {}
  }

  // Check local disk
  if (!record) {
    try {
      const localPath = path.join(LOCAL_PDF_DIR, `article-${articleId}.json`);
      if (fs.existsSync(localPath)) {
        record = JSON.parse(await fs.promises.readFile(localPath, "utf-8"));
      }
    } catch {}
  }

  // Check GitHub persistent data branch
  if (!record && isGithubStorageConfigured()) {
    const cloudFile = await readFileFromDataBranch(`article-pdfs/article-${articleId}.json`);
    if (cloudFile) {
      try {
        record = JSON.parse(cloudFile.buffer.toString("utf-8"));
        if (record) {
          getMemStore()[articleId] = record;
          try {
            if (!fs.existsSync(TMP_PDF_DIR)) fs.mkdirSync(TMP_PDF_DIR, { recursive: true });
            await fs.promises.writeFile(
              path.join(TMP_PDF_DIR, `article-${articleId}.json`),
              JSON.stringify(record),
              "utf-8"
            );
          } catch {}
        }
      } catch {}
    }
  }

  if (!record || !record.dataUrl) {
    return NextResponse.json({ error: "Article PDF not found" }, { status: 404 });
  }

  const { buffer, mimeType } = dataUrlToBuffer(record.dataUrl);
  const safeFileName = (record.fileName || `article-${articleId}.pdf`).replace(/["\r\n]/g, "");
  const isWord =
    safeFileName.toLowerCase().endsWith(".docx") ||
    safeFileName.toLowerCase().endsWith(".doc") ||
    mimeType.includes("word");

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": mimeType || "application/pdf",
      "Content-Disposition": `${isWord ? "attachment" : "inline"}; filename="${safeFileName}"`,
      "Cache-Control": "public, max-age=300",
    },
  });
}
