
import { supabase } from './supabase';

const BUCKET = 'hotel-images';

// Get website images
export async function getSiteImages(page = null) {
  let query = supabase
    .from('site_images')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');

  if (page) {
    query = query.eq('page', page);
  }

  const { data, error } = await query;

  if (error) throw error;
  return data || [];
}

// Upload image to Supabase Storage
export async function uploadSiteImage(file, page, imageKey, altText = '') {
  if (!file) throw new Error('Please select an image');

  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/webp'
  ];

  if (!allowedTypes.includes(file.type)) {
    throw new Error('Only JPG, PNG and WebP images are allowed');
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image must be smaller than 5 MB');
  }

  const extension = file.name.split('.').pop().toLowerCase();
  const filePath = `${page}/${imageKey}-${crypto.randomUUID()}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(filePath, file, {
      cacheControl: '3600',
      contentType: file.type,
      upsert: false
    });

  if (uploadError) throw uploadError;

  const { data: publicData } = supabase.storage
    .from(BUCKET)
    .getPublicUrl(filePath);

  const imageUrl = publicData.publicUrl;

  const { data, error } = await supabase
    .from('site_images')
    .upsert(
      {
        image_key: imageKey,
        page,
        image_url: imageUrl,
        alt_text: altText,
        is_active: true,
        updated_at: new Date().toISOString()
      },
      { onConflict: 'image_key' }
    )
    .select()
    .single();

  if (error) {
    await supabase.storage.from(BUCKET).remove([filePath]);
    throw error;
  }

  return data;
}

// Delete image record and its Storage file
export async function deleteSiteImage(image) {
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const index = image.image_url.indexOf(marker);

  if (index !== -1) {
    const filePath = decodeURIComponent(
      image.image_url.slice(index + marker.length)
    );

    const { error: storageError } = await supabase.storage
      .from(BUCKET)
      .remove([filePath]);

    if (storageError) throw storageError;
  }

  const { error } = await supabase
    .from('site_images')
    .delete()
    .eq('id', image.id);

  if (error) throw error;
}
