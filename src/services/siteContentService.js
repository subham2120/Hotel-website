
import { supabase } from './supabase';

// Read one content section
export async function getSiteContent(contentKey) {
  const { data, error } = await supabase
    .from('site_content')
    .select('content')
    .eq('content_key', contentKey)
    .maybeSingle();

  if (error) throw error;
  return data?.content || {};
}

// Read all website content
export async function getAllSiteContent() {
  const { data, error } = await supabase
    .from('site_content')
    .select('*')
    .order('content_key');

  if (error) throw error;

  return Object.fromEntries(
    (data || []).map(item => [item.content_key, item.content])
  );
}

// Create or update content
export async function saveSiteContent(contentKey, content) {
  const { data, error } = await supabase
    .from('site_content')
    .upsert(
      {
        content_key: contentKey,
        content,
        updated_at: new Date().toISOString()
      },
      { onConflict: 'content_key' }
    )
    .select()
    .single();

  if (error) throw error;
  return data;
}
