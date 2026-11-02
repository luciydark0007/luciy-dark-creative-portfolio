CREATE TABLE public.complaints (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  category text NOT NULL,
  subject text NOT NULL,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT complaints_name_len CHECK (char_length(name) BETWEEN 1 AND 100),
  CONSTRAINT complaints_email_len CHECK (char_length(email) BETWEEN 3 AND 255),
  CONSTRAINT complaints_subject_len CHECK (char_length(subject) BETWEEN 1 AND 150),
  CONSTRAINT complaints_message_len CHECK (char_length(message) BETWEEN 10 AND 3000),
  CONSTRAINT complaints_category CHECK (category IN ('service','delivery','quality','communication','other'))
);
GRANT INSERT ON public.complaints TO anon;
GRANT ALL ON public.complaints TO service_role;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can submit a complaint" ON public.complaints FOR INSERT TO anon WITH CHECK (status = 'new');