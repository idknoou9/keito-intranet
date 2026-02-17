import { z } from 'zod';
import { env } from '@/lib/env';
import type { SignedUrlPayload, WorkerResponse } from '@/types/models';

const requestSchema = z.object({
  projectId: z.string().uuid(),
  projectCode: z.string().min(3),
  module: z.string().min(2),
  fileName: z.string().min(1),
  mimeType: z.string().min(1),
  fileSize: z.number().int().positive().max(40_000_000),
});

async function callWorker<T>(path: string, token: string, body?: Record<string, unknown>) {
  const response = await fetch(`${env.NEXT_PUBLIC_WORKER_BASE_URL}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Worker error: ${response.status}`);
  }

  return (await response.json()) as WorkerResponse<T>;
}

export async function requestUploadUrl(input: z.infer<typeof requestSchema>, token: string) {
  const parsed = requestSchema.parse(input);
  return callWorker<SignedUrlPayload>('/upload-url', token, parsed);
}

export async function requestDownloadUrl(fileKey: string, projectId: string, token: string) {
  return callWorker<SignedUrlPayload>('/download-url', token, { fileKey, projectId });
}
