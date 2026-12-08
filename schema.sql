CREATE TABLE IF NOT EXISTS game_results (
  id                 BIGSERIAL PRIMARY KEY,
  session_id         UUID        NOT NULL UNIQUE,
  student_name       TEXT        NOT NULL,
  tests_planned      INTEGER     NOT NULL,  -- සැලසුම් කළ පරීක්ෂණ
  tests_faced        INTEGER     NOT NULL,  -- මුහුණ දුන් පරීක්ෂණ
  tests_passed       INTEGER     NOT NULL,  -- සාර්ථක පරීක්ෂණ
  duration_seconds   INTEGER     NOT NULL,
  time_limit_seconds INTEGER     NOT NULL,
  time_exceeded      BOOLEAN     NOT NULL,  -- නියමිත කාලය ඉක්මවූවාද
  competency         TEXT        NOT NULL,
  details            JSONB       NOT NULL,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);
