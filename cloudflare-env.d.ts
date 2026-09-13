declare namespace Cloudflare {
  interface Env {
    // Cloudflare D1 Database binding
    DB: D1Database;

    // Cloudflare R2 Bucket binding
    BUCKET: R2Bucket;

    // Optional external AWS S3 or R2 S3 API credentials
    S3_ENDPOINT?: string;
    S3_BUCKET?: string;
    S3_REGION?: string;
    S3_ACCESS_KEY_ID?: string;
    S3_SECRET_ACCESS_KEY?: string;
  }
}

