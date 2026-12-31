-- SPDX-License-Identifier: AGPL-3.0-only

-- Weak password gate (ADR 0039 / 04). One row means email login reported
-- weakPassword. Authenticated users may read and insert their own row.
-- They cannot update or delete it. Clear goes through
-- clear_weak_password_gate after Password reset.

CREATE TABLE public.weak_password_gates (
  user_id uuid PRIMARY KEY REFERENCES public.users (id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.weak_password_gates IS
  'Set after email login when Auth reports weakPassword. Cleared only after Password reset.';

ALTER TABLE public.weak_password_gates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own weak password gate"
  ON public.weak_password_gates FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can insert own weak password gate"
  ON public.weak_password_gates FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

REVOKE ALL ON TABLE public.weak_password_gates FROM anon, authenticated;
GRANT SELECT, INSERT ON TABLE public.weak_password_gates TO authenticated;
GRANT ALL ON TABLE public.weak_password_gates TO service_role;
