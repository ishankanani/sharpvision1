-- Sharpvisions schema (PostgreSQL / Neon)
CREATE TABLE IF NOT EXISTS plan (
  id text PRIMARY KEY, name text UNIQUE NOT NULL, price int DEFAULT 0,
  cycle text DEFAULT 'yearly', features text[] DEFAULT '{}', "isPublic" boolean DEFAULT true,
  "createdAt" timestamptz DEFAULT now(), "updatedAt" timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS school (
  id text PRIMARY KEY, name text NOT NULL, city text DEFAULT '', plan text DEFAULT '',
  "planId" text, status text DEFAULT 'trial', "renewsAt" timestamptz,
  "rolePermissions" text DEFAULT '{"teacher":[],"student":[],"parent":[]}',
  "createdAt" timestamptz DEFAULT now(), "updatedAt" timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS "user" (
  id text PRIMARY KEY, name text NOT NULL, email text UNIQUE NOT NULL, password text NOT NULL,
  role text NOT NULL, "schoolId" text, "linkedStudentId" text,
  "createdAt" timestamptz DEFAULT now(), "updatedAt" timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS student (
  id text PRIMARY KEY, "schoolId" text NOT NULL, name text NOT NULL, "className" text DEFAULT '',
  "classId" text, roll text DEFAULT '', guardian text DEFAULT '',
  "attendancePct" int DEFAULT 100, average int DEFAULT 0,
  "createdAt" timestamptz DEFAULT now(), "updatedAt" timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS fee (
  id text PRIMARY KEY, "schoolId" text NOT NULL, "studentId" text NOT NULL, term text DEFAULT '',
  amount int DEFAULT 0, paid int DEFAULT 0, status text DEFAULT 'due',
  "createdAt" timestamptz DEFAULT now(), "updatedAt" timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS attendance (
  id text PRIMARY KEY, "schoolId" text NOT NULL, "classId" text, "subjectId" text,
  "studentId" text NOT NULL, date timestamptz DEFAULT now(), "dateKey" text NOT NULL,
  present boolean DEFAULT true, "markedBy" text DEFAULT '', "createdAt" timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS announcement (
  id text PRIMARY KEY, "schoolId" text, title text NOT NULL, body text DEFAULT '',
  author text DEFAULT '', emoji text DEFAULT '', "createdAt" timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS exam (
  id text PRIMARY KEY, "schoolId" text NOT NULL, title text NOT NULL, "className" text DEFAULT '',
  "classId" text, date timestamptz, subjects text[] DEFAULT '{}', published boolean DEFAULT false,
  "createdAt" timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS mark (
  id text PRIMARY KEY, "schoolId" text NOT NULL, "examId" text NOT NULL, "studentId" text NOT NULL,
  scores text DEFAULT '[]', "createdAt" timestamptz DEFAULT now(), "updatedAt" timestamptz DEFAULT now(),
  UNIQUE ("examId", "studentId")
);
CREATE TABLE IF NOT EXISTS message (
  id text PRIMARY KEY, "schoolId" text NOT NULL, "fromId" text NOT NULL, "fromName" text DEFAULT '',
  "toId" text NOT NULL, "toName" text DEFAULT '', body text DEFAULT '', "createdAt" timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS resource (
  id text PRIMARY KEY, "schoolId" text NOT NULL, type text NOT NULL, fields text DEFAULT '{}',
  "createdBy" text DEFAULT '', "createdAt" timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS schoolclass (
  id text PRIMARY KEY, "schoolId" text NOT NULL, name text NOT NULL, grade text DEFAULT '',
  section text DEFAULT '', "classTeacherId" text, "createdAt" timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS subject (
  id text PRIMARY KEY, "schoolId" text NOT NULL, name text NOT NULL, code text DEFAULT '',
  "createdAt" timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS teachingassignment (
  id text PRIMARY KEY, "schoolId" text NOT NULL, "classId" text NOT NULL, "subjectId" text NOT NULL,
  "teacherId" text NOT NULL, "createdAt" timestamptz DEFAULT now(),
  UNIQUE ("classId", "subjectId")
);
CREATE TABLE IF NOT EXISTS period (
  id text PRIMARY KEY, "schoolId" text NOT NULL, "classId" text NOT NULL, day text NOT NULL,
  "periodNo" int NOT NULL, "startTime" text DEFAULT '', "endTime" text DEFAULT '',
  "subjectId" text, "teacherId" text, "createdAt" timestamptz DEFAULT now(),
  UNIQUE ("classId", day, "periodNo")
);
CREATE TABLE IF NOT EXISTS payment (
  id text PRIMARY KEY, "schoolId" text NOT NULL, "feeId" text NOT NULL, "studentId" text,
  "studentName" text DEFAULT '', "className" text DEFAULT '', term text DEFAULT '',
  amount int DEFAULT 0, total int DEFAULT 0, "balanceAfter" int DEFAULT 0,
  "receiptNo" text, "takenBy" text DEFAULT '', "createdAt" timestamptz DEFAULT now()
);
