import { createClient } from '@supabase/supabase-js';
import { jwtVerify, createRemoteJWKSet } from 'jose';
import { z } from 'zod';

type R2ObjectLike = {
  body: ReadableStream | null;
  httpEtag: string;
  writeHttpMetadata: (headers: Headers) => void;
};

type R2BucketLike = {
  put: (
    key: string,
    value: ReadableStream | ArrayBuffer | ArrayBufferView | string | Blob | null,
    options?: { httpMetadata?: { contentType?: string } }
  ) => Promise<void>;
  get: (key: string) => Promise<R2ObjectLike | null>;
};

interface Env {
  R2_BUCKET: R2BucketLike;
  SUPABASE_URL: string;
  SUPABASE_ANON_KEY: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
  SUPABASE_JWKS_URL?: string;
  SIGNED_URL_TTL_SECONDS: string;
  CORS_ALLOW_ORIGINS?: string;
  URL_SIGNING_SECRET: string;
}

type MembershipRole = 'admin' | 'manager' | 'inspector' | 'viewer' | 'contractor';

const roleWeight: Record<MembershipRole, number> = {
  viewer: 1,
  contractor: 2,
  inspector: 3,
  manager: 4,
  admin: 5,
};

function canUpload(role: string | null | undefined) {
  if (!role) return false;
  if (!(role in roleWeight)) return false;
  return roleWeight[role as MembershipRole] >= roleWeight.inspector;
}

const uploadSchema = z.object({
  projectId: z.string().uuid(),
  projectCode: z.string().min(3),
  module: z.string().min(2),
  fileName: z.string().min(1),
  mimeType: z.string().min(1),
  fileSize: z.number().int().positive().max(40_000_000),
});

const downloadSchema = z.object({
  fileKey: z.string().min(1),
  projectId: z.string().uuid(),
});

function buildStoragePath(projectCode: string, module: string, originalName: string, id: string, now = new Date()) {
  const yyyy = String(now.getUTCFullYear());
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const sanitized = originalName.replace(/[^a-zA-Z0-9._-]/g, '-');
  return `obras/${projectCode}/${module}/${yyyy}/${mm}/${id}-${sanitized}`;
}

type SignedAction = 'upload' | 'download';
type SignedToken = {
  action: SignedAction;
  key: string;
  exp: number;
  mimeType?: string;
};

function base64UrlEncode(input: string | Uint8Array) {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : input;
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlDecodeToBytes(input: string) {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(input.length / 4) * 4, '=');
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function timingSafeEqual(a: Uint8Array, b: Uint8Array) {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) result |= a[i] ^ b[i];
  return result === 0;
}

async function hmacSha256(secret: string, message: string) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message));
  return new Uint8Array(signature);
}

async function signToken(payload: SignedToken, env: Env) {
  const token = base64UrlEncode(JSON.stringify(payload));
  const sigBytes = await hmacSha256(env.URL_SIGNING_SECRET, token);
  const sig = base64UrlEncode(sigBytes);
  return { token, sig };
}

async function verifySignedQuery(url: URL, env: Env): Promise<SignedToken> {
  const token = url.searchParams.get('token');
  const sig = url.searchParams.get('sig');
  if (!token || !sig) throw new Error('Missing signature');

  const expected = await hmacSha256(env.URL_SIGNING_SECRET, token);
  const actual = base64UrlDecodeToBytes(sig);
  if (!timingSafeEqual(expected, actual)) throw new Error('Invalid signature');

  const payloadRaw = new TextDecoder().decode(base64UrlDecodeToBytes(token));
  const payload = JSON.parse(payloadRaw) as SignedToken;
  if (!payload?.key || !payload?.action || !payload?.exp) throw new Error('Invalid token');

  const now = Math.floor(Date.now() / 1000);
  if (payload.exp < now) throw new Error('Expired');

  return payload;
}

async function verifyJwt(token: string, env: Env) {
  const supabaseBase = env.SUPABASE_URL.replace(/\/+$/g, '');
  const jwksUrl = (env.SUPABASE_JWKS_URL?.trim() || `${supabaseBase}/auth/v1/.well-known/jwks.json`).trim();
  const jwks = createRemoteJWKSet(new URL(jwksUrl));
  const { payload } = await jwtVerify(token, jwks);
  const userId = payload.sub;
  if (!userId) throw new Error('Token inválido');
  return userId;
}

function getCorsHeaders(request: Request, env: Env) {
  const headers: Record<string, string> = {};
  const origin = request.headers.get('origin');
  if (!origin) return headers;

  const allowListRaw = env.CORS_ALLOW_ORIGINS ?? 'http://localhost:3000,http://127.0.0.1:3000';
  const allowList = allowListRaw
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);

  if (allowList.includes('*')) {
    headers['Access-Control-Allow-Origin'] = '*';
    headers['Access-Control-Allow-Methods'] = 'GET,POST,OPTIONS';
    headers['Access-Control-Allow-Headers'] = 'Authorization,Content-Type';
    return headers;
  }

  if (!allowList.includes(origin)) return headers;

  headers['Access-Control-Allow-Origin'] = origin;
  headers.Vary = 'Origin';
  headers['Access-Control-Allow-Methods'] = 'GET,POST,OPTIONS';
  headers['Access-Control-Allow-Headers'] = 'Authorization,Content-Type';
  return headers;
}

function jsonResponse(data: unknown, request: Request, env: Env, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json',
      ...getCorsHeaders(request, env),
    },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const requestId = crypto.randomUUID();

    try {
      if (request.method === 'OPTIONS') {
        return new Response(null, {
          status: 204,
          headers: {
            ...getCorsHeaders(request, env),
          },
        });
      }

      const url = new URL(request.url);

      if (request.method === 'PUT' && url.pathname === '/signed-upload') {
        const payload = await verifySignedQuery(url, env);
        if (payload.action !== 'upload') {
          return jsonResponse({ success: false, requestId, error: 'Invalid action' }, request, env, 400);
        }

        await env.R2_BUCKET.put(payload.key, request.body ?? null, {
          httpMetadata: {
            contentType: payload.mimeType || request.headers.get('content-type') || undefined,
          },
        });

        return new Response(null, {
          status: 200,
          headers: {
            ...getCorsHeaders(request, env),
          },
        });
      }

      if (request.method === 'GET' && url.pathname === '/signed-download') {
        const payload = await verifySignedQuery(url, env);
        if (payload.action !== 'download') {
          return jsonResponse({ success: false, requestId, error: 'Invalid action' }, request, env, 400);
        }

        const object = await env.R2_BUCKET.get(payload.key);
        if (!object) {
          return jsonResponse({ success: false, requestId, error: 'Not found' }, request, env, 404);
        }

        const headers = new Headers();
        object.writeHttpMetadata(headers);
        headers.set('etag', object.httpEtag);
        headers.set('Cache-Control', 'private, max-age=60');
        for (const [key, value] of Object.entries(getCorsHeaders(request, env))) {
          headers.set(key, value);
        }

        return new Response(object.body, { headers });
      }

      const auth = request.headers.get('authorization');
      if (!auth?.startsWith('Bearer ')) {
        return jsonResponse({ success: false, requestId, error: 'Unauthorized' }, request, env, 401);
      }

      const token = auth.replace('Bearer ', '').trim();
      const userId = await verifyJwt(token, env);

      const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
        auth: { persistSession: false },
      });

      if (request.method === 'POST' && url.pathname === '/upload-url') {
        const body = uploadSchema.parse(await request.json());

        const membership = await supabase
          .from('memberships')
          .select('id, role')
          .eq('project_id', body.projectId)
          .eq('user_id', userId)
          .maybeSingle();

        if (!membership.data || !canUpload(membership.data.role)) {
          return jsonResponse({ success: false, requestId, error: 'Forbidden' }, request, env, 403);
        }

        const fileKey = buildStoragePath(body.projectCode, body.module, body.fileName, crypto.randomUUID());
        const expiresIn = Number(env.SIGNED_URL_TTL_SECONDS || 300);

        const exp = Math.floor(Date.now() / 1000) + expiresIn;
        const { token: signedToken, sig } = await signToken(
          { action: 'upload', key: fileKey, exp, mimeType: body.mimeType },
          env
        );

        const signedUrl = new URL('/signed-upload', url.origin);
        signedUrl.searchParams.set('token', signedToken);
        signedUrl.searchParams.set('sig', sig);

        await supabase.from('storage_metadata').insert({
          project_id: body.projectId,
          file_key: fileKey,
          module: body.module,
          mime_type: body.mimeType,
          file_size: body.fileSize,
          created_by: userId,
          updated_by: userId,
          updated_at: new Date().toISOString(),
        });

        return jsonResponse(
          { success: true, requestId, data: { url: signedUrl.toString(), expiresIn, key: fileKey } },
          request,
          env
        );
      }

      if (request.method === 'POST' && url.pathname === '/download-url') {
        const body = downloadSchema.parse(await request.json());

        const membership = await supabase
          .from('memberships')
          .select('id')
          .eq('project_id', body.projectId)
          .eq('user_id', userId)
          .maybeSingle();

        if (!membership.data) {
          return jsonResponse({ success: false, requestId, error: 'Forbidden' }, request, env, 403);
        }

        const expiresIn = Number(env.SIGNED_URL_TTL_SECONDS || 300);

        const exp = Math.floor(Date.now() / 1000) + expiresIn;
        const { token: signedToken, sig } = await signToken({ action: 'download', key: body.fileKey, exp }, env);

        const signedUrl = new URL('/signed-download', url.origin);
        signedUrl.searchParams.set('token', signedToken);
        signedUrl.searchParams.set('sig', sig);

        await supabase.from('file_access_logs').insert({
          project_id: body.projectId,
          file_key: body.fileKey,
          action: 'download',
          created_by: userId,
          updated_by: userId,
          updated_at: new Date().toISOString(),
        });

        return jsonResponse(
          { success: true, requestId, data: { url: signedUrl.toString(), expiresIn, key: body.fileKey } },
          request,
          env
        );
      }

      return jsonResponse({ success: false, requestId, error: 'Not found' }, request, env, 404);
    } catch (error) {
      return jsonResponse({ success: false, requestId, error: (error as Error).message }, request, env, 400);
    }
  },
};
