import { redirect } from 'next/navigation';
import { getSupabaseServerClient } from '@/lib/supabaseClient';

export async function requireSession() {
  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    redirect('/login');
  }

  return data.user;
}

export async function getUserMemberships(userId: string) {
  const supabase = await getSupabaseServerClient();
  const { data, error } = await supabase
    .from('memberships')
    .select('project_id, role')
    .eq('user_id', userId);

  if (error) {
    throw new Error('No se pudieron cargar membresías.');
  }

  return data;
}
