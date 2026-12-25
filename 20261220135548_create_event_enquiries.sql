/*
# Create event enquiry intake

1. New Tables
- `event_enquiries`
- `id` (uuid, primary key) — uniquely identifies each enquiry.
- `full_name` (text) — the visitor's name.
- `email` (text) — the visitor's email address.
- `phone` (text) — the visitor's phone number.
- `event_type` (text) — wedding, birthday, special celebration, or other.
- `event_date` (date) — the preferred celebration date.
- `event_location` (text) — where the celebration is expected to take place.
- `guest_count` (integer) — the estimated number of guests.
- `message` (text) — additional details from the visitor.
- `created_at` (timestamptz) — when the enquiry was received.

2. Security
- Row level security is enabled on `event_enquiries`.
- Anonymous visitors may insert new enquiries so the public form works without accounts.
- Authenticated operators may read, update, and delete enquiries when an admin workflow is added.
- No public read access is granted to protect personal enquiry details.
- Grants are limited to the operations used by each role.

3. Important Notes
- This is a single-tenant enquiry inbox and does not require visitor accounts.
- The browser only needs insert access; no enquiry data is returned to the public page.
*/

CREATE TABLE IF NOT EXISTS public.event_enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  event_type text NOT NULL,
  event_date date,
  event_location text NOT NULL,
  guest_count integer,
  message text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.event_enquiries ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.event_enquiries FROM anon, authenticated;
GRANT INSERT ON TABLE public.event_enquiries TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.event_enquiries TO authenticated;
GRANT ALL ON TABLE public.event_enquiries TO service_role;

DROP POLICY IF EXISTS "Public can submit event enquiries" ON public.event_enquiries;
CREATE POLICY "Public can submit event enquiries"
ON public.event_enquiries FOR INSERT
TO anon, authenticated
WITH CHECK (
  char_length(trim(full_name)) BETWEEN 2 AND 120
  AND char_length(trim(email)) BETWEEN 5 AND 254
  AND char_length(trim(phone)) BETWEEN 3 AND 40
  AND char_length(trim(event_type)) BETWEEN 2 AND 80
  AND char_length(trim(event_location)) BETWEEN 2 AND 160
  AND char_length(message) <= 4000
  AND (guest_count IS NULL OR guest_count BETWEEN 1 AND 100000)
);

DROP POLICY IF EXISTS "Operators can read event enquiries" ON public.event_enquiries;
CREATE POLICY "Operators can read event enquiries"
ON public.event_enquiries FOR SELECT
TO authenticated
USING (true);

DROP POLICY IF EXISTS "Operators can update event enquiries" ON public.event_enquiries;
CREATE POLICY "Operators can update event enquiries"
ON public.event_enquiries FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Operators can delete event enquiries" ON public.event_enquiries;
CREATE POLICY "Operators can delete event enquiries"
ON public.event_enquiries FOR DELETE
TO authenticated
USING (true);