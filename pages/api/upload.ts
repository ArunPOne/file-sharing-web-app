// pages/api/upload.ts
import multer from "multer";
import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "../../lib/prisma";
import { verifyToken } from "../../lib/auth";
import fs from "fs";
import path from "path";

interface NextApiRequestWithFile extends NextApiRequest {
  file?: Express.Multer.File;
}

// ---- Multer setup ----
const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, unique + "-" + file.originalname);
  },
});

const upload = multer({ storage });

export const config = {
  api: { bodyParser: false },
};

// Promisify multer middleware
function runMiddleware(req: any, res: any, fn: any) {
  return new Promise((resolve, reject) => {
    fn(req, res, (result: any) => {
      if (result instanceof Error) {
        return reject(result);
      }
      return resolve(result);
    });
  });
}

export default async function handler(
  req: NextApiRequestWithFile,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    // Run multer middleware
    await runMiddleware(req, res, upload.single("file"));

    // Verify token
    const auth = req.headers.authorization;
    if (!auth) return res.status(401).json({ error: "Missing auth" });

    const token = auth.split(" ")[1];

    let decoded: any;
    try {
      decoded = verifyToken(token);
    } catch (e: any) {
      return res.status(401).json({ error: "Invalid token", message: e.message });
    }

    const userId = Number(decoded.id);
    if (!userId) return res.status(401).json({ error: "Invalid token payload" });

    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const { originalname, path: filepath, mimetype, size } = req.file;

    const file = await prisma.file.create({
      data: {
        userId,
        s3key: filepath,
        filename: originalname,
        mimetype,
        size,
      },
    });

    return res.json({ success: true, file });
  } catch (err: any) {
    console.error("Upload error:", err);
    return res.status(500).json({
      error: "Upload failed",
      message: err?.message ?? String(err),
    });
  }
}