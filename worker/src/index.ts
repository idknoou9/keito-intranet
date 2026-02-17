import { createClient } from '@supabase/supabase-js';
import { jwtVerify, createRemoteJWKSet } from 'jose';
import { z } from 'zod';

interface Env {
  R2_BUCKET: R2Bucket;
  SUPABASE_URL: string;
  SUPABASE_ANON_KEY: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
  SUPABASE_JWKS_URL: string;
  SIGNED_URL_TTL_SECONDS: string;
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

async function verifyJwt(token: string, env: Env) {
  const jwks = createRemoteJWKSet(new URL(env.SUPABASE_JWKS_URL));
  const { payload } = await jwtVerify(token, jwks);
  const userId = payload.sub;
  if (!userId) throw new Error('Token inválido');
  return userId;
}

function jsonResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const requestId = crypto.randomUUID();

    try {
      const auth = request.headers.get('authorization');
      if (!auth?.startsWith('Bearer ')) {
        return jsonResponse({ success: false, requestId, error: 'Unauthorized' }, 401);
      }

      const token = auth.replace('Bearer ', '').trim();
      const userId = await verifyJwt(token, env);

      const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
        auth: { persistSession: false },
      });

      if (request.method === 'POST' && new URL(request.url).pathname === '/upload-url') {
        const body = uploadSchema.parse(await request.json());

        const membership = await supabase
          .from('memberships')
          .select('id, role')
          .eq('project_id', body.projectId)
          .eq('user_id', userId)
          .maybeSingle();

        if (!membership.data) {
          return jsonResponse({ success: false, requestId, error: 'Forbidden' }, 403);
        }

        const fileKey = buildStoragePath(body.projectCode, body.module, body.fileName, crypto.randomUUID());
        const expiresIn = Number(env.SIGNED_URL_TTL_SECONDS || 300);

        const signed = await env.R2_BUCKET.createPresignedUrl({
          method: 'PUT',
          expiresIn,
          key: fileKey,
        });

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

        return jsonResponse({ success: true, requestId, data: { url: signed.toString(), expiresIn, key: fileKey } });
      }

      if (request.method === 'POST' && new URL(request.url).pathname === '/download-url') {
        const body = downloadSchema.parse(await request.json());

        const membership = await supabase
          .from('memberships')
          .select('id')
          .eq('project_id', body.projectId)
          .eq('user_id', userId)
          .maybeSingle();

        if (!membership.data) {
          return jsonResponse({ success: false, requestId, error: 'Forbidden' }, 403);
        }

        const expiresIn = Number(env.SIGNED_URL_TTL_SECONDS || 300);

        const signed = await env.R2_BUCKET.createPresignedUrl({
          method: 'GET',
          expiresIn,
          key: body.fileKey,
        });

        await supabase.from('file_access_logs').insert({
          project_id: body.projectId,
          file_key: body.fileKey,
          action: 'download',
          created_by: userId,
          updated_by: userId,
          updated_at: new Date().toISOString(),
        });

        return jsonResponse({ success: true, requestId, data: { url: signed.toString(), expiresIn, key: body.fileKey } });
      }

      return jsonResponse({ success: false, requestId, error: 'Not found' }, 404);
    } catch (error) {
      return jsonResponse({ success: false, requestId, error: (error as Error).message }, 400);
    }
  },
};
