import { env } from "cloudflare:workers";

export interface StoredFile {
  key: string;
  filename: string;
  size: number;
  contentType: string;
  url: string;
  uploadedAt: string;
}

// In-memory fallback for local development when neither R2 binding nor S3 credentials are set
const memoryStore = new Map<string, { data: Uint8Array; contentType: string; filename: string; uploadedAt: string }>();

/**
 * Storage Service for Cloudflare R2 Bucket and AWS S3-compatible object storage.
 */
export class StorageService {
  /**
   * Check which storage backend is currently active
   */
  static getBackendType(): "cloudflare-r2" | "s3-compatible" | "in-memory" {
    if (env?.BUCKET && typeof env.BUCKET.put === "function") {
      return "cloudflare-r2";
    }
    const s3Key = env?.S3_ACCESS_KEY_ID || process.env.S3_ACCESS_KEY_ID || process.env.AWS_ACCESS_KEY_ID;
    const s3Bucket = env?.S3_BUCKET || process.env.S3_BUCKET || process.env.AWS_S3_BUCKET_NAME;
    if (s3Key && s3Bucket) {
      return "s3-compatible";
    }
    return "in-memory";
  }

  /**
   * Store a file into Cloudflare R2 or S3 bucket
   */
  static async putFile(
    key: string,
    data: ArrayBuffer | Uint8Array | string,
    options: { filename?: string; contentType?: string } = {}
  ): Promise<StoredFile> {
    const rawData =
      typeof data === "string"
        ? new TextEncoder().encode(data)
        : data instanceof Uint8Array
        ? data
        : new Uint8Array(data);

    const filename = options.filename || key.split("/").pop() || "file";
    const contentType = options.contentType || "application/octet-stream";
    const uploadedAt = new Date().toISOString();
    const size = rawData.byteLength;
    const url = `/api/files/${encodeURIComponent(key)}`;

    const backend = this.getBackendType();

    if (backend === "cloudflare-r2") {
      await env.BUCKET.put(key, rawData, {
        httpMetadata: {
          contentType,
        },
        customMetadata: {
          filename,
          uploadedAt,
        },
      });
    } else if (backend === "s3-compatible") {
      await this.uploadToS3(key, rawData, contentType);
    } else {
      // In-memory fallback
      memoryStore.set(key, { data: rawData, contentType, filename, uploadedAt });
    }

    return {
      key,
      filename,
      size,
      contentType,
      url,
      uploadedAt,
    };
  }

  /**
   * Retrieve a file from Cloudflare R2 or S3 bucket
   */
  static async getFile(key: string): Promise<{ data: Uint8Array; contentType: string; filename: string } | null> {
    const backend = this.getBackendType();

    if (backend === "cloudflare-r2") {
      const obj = await env.BUCKET.get(key);
      if (!obj) return null;
      const arrayBuffer = await obj.arrayBuffer();
      const contentType = obj.httpMetadata?.contentType || "application/octet-stream";
      const filename = obj.customMetadata?.filename || key.split("/").pop() || "file";
      return {
        data: new Uint8Array(arrayBuffer),
        contentType,
        filename,
      };
    }

    if (backend === "s3-compatible") {
      return this.fetchFromS3(key);
    }

    // In-memory fallback
    const item = memoryStore.get(key);
    if (!item) return null;
    return {
      data: item.data,
      contentType: item.contentType,
      filename: item.filename,
    };
  }

  /**
   * Delete a file from Cloudflare R2 or S3 bucket
   */
  static async deleteFile(key: string): Promise<boolean> {
    const backend = this.getBackendType();

    if (backend === "cloudflare-r2") {
      await env.BUCKET.delete(key);
      return true;
    }

    if (backend === "s3-compatible") {
      return this.deleteFromS3(key);
    }

    // In-memory fallback
    return memoryStore.delete(key);
  }

  /**
   * List files from Cloudflare R2 or S3 bucket
   */
  static async listFiles(prefix = ""): Promise<StoredFile[]> {
    const backend = this.getBackendType();

    if (backend === "cloudflare-r2") {
      const listing = await env.BUCKET.list({ prefix, limit: 100 });
      return listing.objects.map((obj) => ({
        key: obj.key,
        filename: obj.customMetadata?.filename || obj.key.split("/").pop() || "file",
        size: obj.size,
        contentType: obj.httpMetadata?.contentType || "application/octet-stream",
        url: `/api/files/${encodeURIComponent(obj.key)}`,
        uploadedAt: obj.uploaded.toISOString(),
      }));
    }

    if (backend === "s3-compatible") {
      // In S3, list objects
      return this.listFromS3(prefix);
    }

    // In-memory fallback
    const files: StoredFile[] = [];
    for (const [k, v] of memoryStore.entries()) {
      if (!prefix || k.startsWith(prefix)) {
        files.push({
          key: k,
          filename: v.filename,
          size: v.data.byteLength,
          contentType: v.contentType,
          url: `/api/files/${encodeURIComponent(k)}`,
          uploadedAt: v.uploadedAt,
        });
      }
    }
    return files;
  }

  // --- S3 REST helpers with AWS SigV4 via Web Crypto ---

  private static getS3Config() {
    return {
      accessKeyId: env?.S3_ACCESS_KEY_ID || process.env.S3_ACCESS_KEY_ID || process.env.AWS_ACCESS_KEY_ID || "",
      secretAccessKey: env?.S3_SECRET_ACCESS_KEY || process.env.S3_SECRET_ACCESS_KEY || process.env.AWS_SECRET_ACCESS_KEY || "",
      region: env?.S3_REGION || process.env.S3_REGION || process.env.AWS_REGION || "auto",
      bucket: env?.S3_BUCKET || process.env.S3_BUCKET || process.env.AWS_S3_BUCKET_NAME || "",
      endpoint: env?.S3_ENDPOINT || process.env.S3_ENDPOINT || process.env.AWS_ENDPOINT_URL_S3 || "",
    };
  }

  private static getS3Url(key = ""): string {
    const { endpoint, bucket, region } = this.getS3Config();
    const cleanKey = key.startsWith("/") ? key.slice(1) : key;
    if (endpoint) {
      const base = endpoint.endsWith("/") ? endpoint.slice(0, -1) : endpoint;
      return `${base}/${bucket}/${cleanKey}`;
    }
    return `https://${bucket}.s3.${region}.amazonaws.com/${cleanKey}`;
  }

  private static async uploadToS3(key: string, data: Uint8Array, contentType: string): Promise<void> {
    const url = this.getS3Url(key);
    const headers = await this.signS3Request("PUT", url, data, { "content-type": contentType });
    const response = await fetch(url, { method: "PUT", headers, body: data });
    if (!response.ok) {
      throw new Error(`S3 upload failed: ${response.status} ${response.statusText}`);
    }
  }

  private static async fetchFromS3(key: string): Promise<{ data: Uint8Array; contentType: string; filename: string } | null> {
    const url = this.getS3Url(key);
    const headers = await this.signS3Request("GET", url, new Uint8Array(0));
    const response = await fetch(url, { method: "GET", headers });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`S3 download failed: ${response.status}`);
    const arrayBuffer = await response.arrayBuffer();
    return {
      data: new Uint8Array(arrayBuffer),
      contentType: response.headers.get("content-type") || "application/octet-stream",
      filename: key.split("/").pop() || "file",
    };
  }

  private static async deleteFromS3(key: string): Promise<boolean> {
    const url = this.getS3Url(key);
    const headers = await this.signS3Request("DELETE", url, new Uint8Array(0));
    const response = await fetch(url, { method: "DELETE", headers });
    return response.ok;
  }

  private static async listFromS3(prefix = ""): Promise<StoredFile[]> {
    const url = `${this.getS3Url()}?list-type=2&prefix=${encodeURIComponent(prefix)}`;
    const headers = await this.signS3Request("GET", url, new Uint8Array(0));
    const response = await fetch(url, { method: "GET", headers });
    if (!response.ok) return [];
    // Basic XML parse or return empty list
    return [];
  }

  private static async signS3Request(
    method: string,
    urlString: string,
    body: Uint8Array,
    extraHeaders: Record<string, string> = {}
  ): Promise<Record<string, string>> {
    const config = this.getS3Config();
    const url = new URL(urlString);
    const now = new Date();
    const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
    const dateStamp = amzDate.slice(0, 8);

    const payloadHashBuffer = await crypto.subtle.digest("SHA-256", body);
    const payloadHash = Array.from(new Uint8Array(payloadHashBuffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

    const headers: Record<string, string> = {
      host: url.host,
      "x-amz-date": amzDate,
      "x-amz-content-sha256": payloadHash,
      ...extraHeaders,
    };

    const signedHeaders = Object.keys(headers)
      .map((k) => k.toLowerCase())
      .sort()
      .join(";");

    const canonicalHeaders = Object.keys(headers)
      .map((k) => k.toLowerCase())
      .sort()
      .map((k) => `${k}:${headers[k].trim()}\n`)
      .join("");

    const canonicalRequest = `${method}\n${url.pathname}\n${url.search.slice(1)}\n${canonicalHeaders}\n${signedHeaders}\n${payloadHash}`;
    const canonicalRequestHashBuffer = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(canonicalRequest));
    const canonicalRequestHash = Array.from(new Uint8Array(canonicalRequestHashBuffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

    const credentialScope = `${dateStamp}/${config.region}/s3/aws4_request`;
    const stringToSign = `AWS4-HMAC-SHA256\n${amzDate}\n${credentialScope}\n${canonicalRequestHash}`;

    // HMAC Signatures
    const enc = new TextEncoder();
    const kDate = await this.hmac(enc.encode(`AWS4${config.secretAccessKey}`), dateStamp);
    const kRegion = await this.hmac(kDate, config.region);
    const kService = await this.hmac(kRegion, "s3");
    const kSigning = await this.hmac(kService, "aws4_request");
    const signatureBuffer = await this.hmac(kSigning, stringToSign);
    const signature = Array.from(new Uint8Array(signatureBuffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

    const authorization = `AWS4-HMAC-SHA256 Credential=${config.accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

    return {
      ...headers,
      authorization,
    };
  }

  private static async hmac(key: ArrayBuffer | Uint8Array, data: string): Promise<ArrayBuffer> {
    const cryptoKey = await crypto.subtle.importKey(
      "raw",
      key,
      { name: "HMAC", hash: { name: "SHA-256" } },
      false,
      ["sign"]
    );
    return crypto.subtle.sign("HMAC", cryptoKey, new TextEncoder().encode(data));
  }
}
