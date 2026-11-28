BEGIN;

CREATE TABLE public.registrations (
  id uuid PRIMARY KEY,
  full_name text NOT NULL,
  email text NOT NULL UNIQUE,
  mobile text NOT NULL UNIQUE CHECK (mobile ~ '^[6-9][0-9]{9}$'),
  college text NOT NULL,
  degree text NOT NULL,
  department text NOT NULL,
  study_year text NOT NULL CHECK (study_year IN ('1', '2', '3', '4', '5', '6+')),
  program_duration text NOT NULL CHECK (program_duration IN ('4', '8')),
  technical_interests text NOT NULL,
  programming_languages text NOT NULL,
  previous_projects text NOT NULL DEFAULT '',
  motivation text NOT NULL DEFAULT '',
  consent boolean NOT NULL CHECK (consent),
  created_at timestamptz NOT NULL DEFAULT now(),
  registration_status text NOT NULL DEFAULT 'new'
    CHECK (registration_status IN ('new', 'contacted', 'confirmed', 'closed'))
);

CREATE INDEX registrations_created_at_idx ON public.registrations (created_at DESC);

CREATE TABLE public.registration_rate_limits (
  id text PRIMARY KEY,
  bucket_start bigint NOT NULL,
  attempts integer NOT NULL
);

CREATE INDEX registration_rate_limits_window_idx ON public.registration_rate_limits (bucket_start);

ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registration_rate_limits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.registrations, public.registration_rate_limits FROM anon, authenticated;

COMMIT;
