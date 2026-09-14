import { eq } from "drizzle-orm";
import { getDb, isDbAvailable, mediaFiles } from "@/db";
import { StorageService } from "@/lib/storage";
import { computeEtag, CACHE_PRESETS } from "@/lib/server-cache";

export async function GET(
  request: Request,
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

    // Compute strong/weak ETag based on object key and byte length
    const etag = computeEtag(`${objectKey}:${result.data.byteLength}`);
    const clientEtag = request.headers.get("if-none-match");

    if (clientEtag && (clientEtag === etag || clientEtag === `W/${etag}` || clientEtag.includes(etag))) {
      return new Response(null, {
        status: 304,
        statusText: "Not Modified",
        headers: {
          "ETag": etag,
          "Cache-Control": CACHE_PRESETS.STATIC_ASSET,
          "Content-Type": result.contentType,
          "X-Cache-Status": "HIT-304",
        },
      });
    }

    return new Response(result.data, {
      headers: {
        "Content-Type": result.contentType,
        "Cache-Control": CACHE_PRESETS.STATIC_ASSET,
        "ETag": etag,
        "Content-Disposition": `inline; filename="${result.filename}"`,
        "X-Cache-Status": "MISS",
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

    return Response.json(
      { success: true, key: objectKey },
      { headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
    );
  } catch (error) {
    console.error("Failed to delete file:", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Delete failed" },
      { status: 500, headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
    );
  }
}
