// pages/api/download/[id].ts
import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "../../../lib/prisma";
import { verifyToken } from "../../../lib/auth";
import fs from "fs";

export const config = {
  api: {
    responseLimit: false, // allow large files
  },
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // --- 1) Extract token: from header OR query ---
    let token: string | undefined;

    if (req.headers.authorization) {
      token = req.headers.authorization.split(" ")[1];
    } else if (req.query.token) {
      token = String(req.query.token);
    }

    if (!token) {
      return res.status(401).json({ error: "Missing auth token" });
    }

    // verify token
    const decoded: any = verifyToken(token);
    const userId = Number(decoded.id);

    // --- 2) Get file metadata ---
    const fileId = Number(req.query.id);
    const file = await prisma.file.findUnique({ where: { id: fileId } });

    if (!file) {
      return res.status(404).json({ error: "File not found" });
    }

    // prevent downloading other users’ files
    if (file.userId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

    // path stored in DB (local path)
    const filePath = file.s3key;

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: "File missing on server" });
    }

    // --- 3) Stream file ---
    res.setHeader("Content-Type", file.mimetype || "application/octet-stream");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${file.filename}"`
    );

    const stream = fs.createReadStream(filePath);
    stream.pipe(res);
  } catch (err: any) {
    console.error("Download error:", err);
    return res
      .status(500)
      .json({ error: "Download failed", message: err?.message });
  }
}
