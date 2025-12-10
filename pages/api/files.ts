// pages/api/files.ts (debug version)
import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "../../lib/prisma";
import { verifyToken } from "../../lib/auth";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const auth = req.headers.authorization;
    if (!auth) return res.status(401).json({ error: "Missing auth" });
    const parts = auth.split(" ");
    if (parts.length !== 2) return res.status(401).json({ error: "Malformed auth header" });
    const token = parts[1];

    let decoded: any;
    try {
      decoded = verifyToken(token);
    } catch (jwtErr) {
      console.error("JWT verify error:", jwtErr);
      return res.status(401).json({ error: "Invalid token", detail: String(jwtErr) });
    }

    const userId = decoded.id;
    if (!userId) return res.status(401).json({ error: "Invalid token payload" });

    if (req.method === "GET") {
      // debug log
      console.log(`[api/files] userId=${userId} fetching files`);
      const files = await prisma.file.findMany({ where: { userId } });
      return res.json({ files });
    }

    res.status(405).end();
  } catch (err: any) {
    // full debug log
    console.error("[api/files] Unexpected error:", err);
    console.error(err?.stack ?? "no stack");
    // Return error message in dev for easier debugging
    return res.status(500).json({ error: "Server error", message: err?.message ?? String(err) });
  }
}
