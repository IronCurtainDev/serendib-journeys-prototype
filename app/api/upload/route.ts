import { getDb, isDbAvailable, mediaFiles } from "@/db";
import { StorageService } from "@/lib/storage";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return Response.json({ error: "A valid file is required." }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const key = `uploads/${Date.now()}-${safeName}`;

    // Upload to Cloudflare R2 / S3
    const stored = await StorageService.putFile(key, arrayBuffer, {
      filename: file.name,
      contentType: file.type || "application/octet-stream",
    });

    // Save record to Cloudflare D1 if available
    if (isDbAvailable()) {
      try {
        const db = getDb();
        await db.insert(mediaFiles).values({
          key: stored.key,
          filename: stored.filename,
          contentType: stored.contentType,
          size: stored.size,
          url: stored.url,
        });
      } catch (dbErr) {
        console.warn("Could not save media metadata to D1:", dbErr);
      }
    }

    return Response.json({
      success: true,
      backend: StorageService.getBackendType(),
      file: stored,
    }, { status: 201 });
  } catch (error) {
    console.error("Upload failed:", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "File upload failed." },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const files = await StorageService.listFiles("uploads/");
    return Response.json({
      backend: StorageService.getBackendType(),
      files,
    });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Failed to list files." },
      { status: 500 }
    );
  }
}
