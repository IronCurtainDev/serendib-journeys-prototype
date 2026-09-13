import { eq } from "drizzle-orm";
import { getDb, isDbAvailable, mediaFiles } from "@/db";
import { StorageService } from "@/lib/storage";

export async function GET(
  _request: Request,
  props: { params: Promise<{ key: string[] }> }
) {
  try {
    const params = await props.params;
    if (!params.key || params.key.length === 0) {
      return new Response("Not found", { status: 404 });
    }

    const objectKey = params.key.map(decodeURIComponent).join("/");
    const result = await StorageService.getFile(objectKey);

    if (!result) {
      return new Response("File not found in storage", { status: 404 });
    }

    return new Response(result.data, {
      headers: {
        "Content-Type": result.contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
        "Content-Disposition": `inline; filename="${result.filename}"`,
      },
    });
  } catch (error) {
    console.error("Failed to serve file:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  props: { params: Promise<{ key: string[] }> }
) {
  try {
    const params = await props.params;
    if (!params.key || params.key.length === 0) {
      return Response.json({ error: "Missing key" }, { status: 400 });
    }

    const objectKey = params.key.map(decodeURIComponent).join("/");
    await StorageService.deleteFile(objectKey);

    if (isDbAvailable()) {
      try {
        const db = getDb();
        await db.delete(mediaFiles).where(eq(mediaFiles.key, objectKey));
      } catch (dbErr) {
        console.warn("Could not delete record from D1:", dbErr);
      }
    }

    return Response.json({ success: true, key: objectKey });
  } catch (error) {
    console.error("Failed to delete file:", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Delete failed" },
      { status: 500 }
    );
  }
}
