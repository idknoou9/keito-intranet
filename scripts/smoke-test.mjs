import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

function parseEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const raw = fs.readFileSync(filePath, 'utf8');
  const vars = {};

  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const index = trimmed.indexOf('=');
    if (index === -1) continue;

    const key = trimmed.slice(0, index).trim();
    let value = trimmed.slice(index + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }

    vars[key] = value;
  }

  return vars;
}

function getEnv() {
  const cwd = process.cwd();
  const local = parseEnvFile(path.join(cwd, '.env.local'));
  return {
    ...local,
    ...process.env,
  };
}

async function main() {
  const env = getEnv();

  const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const workerBaseUrl = env.NEXT_PUBLIC_WORKER_BASE_URL;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Faltan NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_ANON_KEY.');
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  console.log('1) Probando lectura Supabase...');
  const projects = await supabase.from('projects').select('id, code').limit(1);
  if (projects.error) {
    console.log(`   Supabase respondió con error (RLS o permisos): ${projects.error.message}`);
  } else {
    console.log(`   OK lectura Supabase. Filas retornadas: ${projects.data?.length ?? 0}`);
  }

  const testEmail = env.SUPABASE_TEST_EMAIL;
  const testPassword = env.SUPABASE_TEST_PASSWORD;

  if (!testEmail || !testPassword) {
    console.log('2) Auth + R2 smoke test omitido (faltan SUPABASE_TEST_EMAIL y SUPABASE_TEST_PASSWORD).');
    return;
  }

  console.log('2) Iniciando sesión de prueba...');
  const signIn = await supabase.auth.signInWithPassword({
    email: testEmail,
    password: testPassword,
  });

  if (signIn.error || !signIn.data.session?.access_token) {
    throw new Error(`No fue posible autenticar usuario de prueba: ${signIn.error?.message ?? 'sin token'}`);
  }

  const accessToken = signIn.data.session.access_token;
  console.log('   OK autenticación de prueba.');

  const smokeProjectId = env.SMOKE_PROJECT_ID;
  const smokeProjectCode = env.SMOKE_PROJECT_CODE;

  if (!workerBaseUrl || !smokeProjectId || !smokeProjectCode) {
    console.log('3) R2 smoke test omitido (faltan NEXT_PUBLIC_WORKER_BASE_URL, SMOKE_PROJECT_ID o SMOKE_PROJECT_CODE).');
    return;
  }

  console.log('3) Solicitando signed URL de subida...');
  const uploadUrlResponse = await fetch(`${workerBaseUrl}/upload-url`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      projectId: smokeProjectId,
      projectCode: smokeProjectCode,
      module: 'laboratorio',
      fileName: `smoke-${Date.now()}.txt`,
      mimeType: 'text/plain',
      fileSize: 18,
    }),
  });

  if (!uploadUrlResponse.ok) {
    const text = await uploadUrlResponse.text();
    throw new Error(`upload-url falló (${uploadUrlResponse.status}): ${text}`);
  }

  const uploadUrlPayload = await uploadUrlResponse.json();
  const signedUploadUrl = uploadUrlPayload?.data?.url;
  const uploadedKey = uploadUrlPayload?.data?.key;
  if (!signedUploadUrl || !uploadedKey) {
    throw new Error('Respuesta inválida de upload-url.');
  }

  console.log('   Subiendo archivo a R2...');
  const putResult = await fetch(signedUploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': 'text/plain',
    },
    body: 'smoke-test-content',
  });

  if (!putResult.ok) {
    throw new Error(`PUT signed-upload falló con estado ${putResult.status}`);
  }

  console.log('   OK subida R2. Solicitando signed URL de descarga...');
  const downloadUrlResponse = await fetch(`${workerBaseUrl}/download-url`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      projectId: smokeProjectId,
      fileKey: uploadedKey,
    }),
  });

  if (!downloadUrlResponse.ok) {
    const text = await downloadUrlResponse.text();
    throw new Error(`download-url falló (${downloadUrlResponse.status}): ${text}`);
  }

  const downloadUrlPayload = await downloadUrlResponse.json();
  const signedDownloadUrl = downloadUrlPayload?.data?.url;
  if (!signedDownloadUrl) {
    throw new Error('Respuesta inválida de download-url.');
  }

  const downloadResult = await fetch(signedDownloadUrl);
  if (!downloadResult.ok) {
    throw new Error(`GET signed-download falló con estado ${downloadResult.status}`);
  }

  const downloaded = await downloadResult.text();
  console.log(`   OK descarga R2. Contenido: ${downloaded}`);
  console.log('Smoke test completado correctamente.');
}

main().catch((error) => {
  console.error(`Smoke test con error: ${error.message}`);
  process.exitCode = 1;
});
