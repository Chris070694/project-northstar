-- Tagebuch- und Pencil-Seiten werden als JSON im Bucket northstar-media gespeichert.
-- Der Bucket erlaubte bisher nur Bilder, darum schlug das Speichern fehl.
update storage.buckets
set allowed_mime_types = array(
  select distinct unnest(coalesce(allowed_mime_types, '{}') || array['application/json'])
)
where id = 'northstar-media';
