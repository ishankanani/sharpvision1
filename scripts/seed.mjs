import bcrypt from "bcryptjs";
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();

import { db, sql } from "../lib/db.js";
import { defaultRolePermissions, ALL_FEATURE_KEYS } from "../lib/features.js";

const hash = (p) => bcrypt.hashSync(p, 10);

async function wipe() {
  const tables = ["payment", "mark", "exam", "attendance", "period", "teachingassignment",
    "message", "resource", "announcement", "fee", "student", "subject", "schoolclass", "user", "school", "plan"];
  const s = sql();
  for (const t of tables) await s`delete from ${s(t)}`;
}

async function run() {
  console.log("Seeding database…");
  await wipe();

  // ---- Plans ----
  const basic = await db.insert("plan", { name: "Basic", price: 9000, cycle: "yearly", isPublic: true,
    features: ["students", "attendance", "fees", "exams"] });
  const standard = await db.insert("plan", { name: "Standard", price: 24000, cycle: "yearly", isPublic: true,
    features: ["students", "attendance", "fees", "exams", "timetable", "materials", "assignments", "messaging", "reports"] });
  const premium = await db.insert("plan", { name: "Premium", price: 48000, cycle: "yearly", isPublic: true,
    features: ALL_FEATURE_KEYS });

  // ---- Super admin ----
  await db.insert("user", { name: "Platform Owner", email: "super@sharpvisions.in", password: hash("super1234"), role: "super", schoolId: null });

  // ---- Schools ----
  const greenwood = await db.insert("school", { name: "Greenwood High", city: "Pune", planId: premium.id, plan: "Premium",
    status: "active", renewsAt: new Date(Date.now() + 365 * 864e5), rolePermissions: defaultRolePermissions(premium.features) });
  const sunrise = await db.insert("school", { name: "Sunrise Academy", city: "Mumbai", planId: standard.id, plan: "Standard",
    status: "active", renewsAt: new Date(Date.now() + 365 * 864e5), rolePermissions: defaultRolePermissions(standard.features) });
  await db.insert("school", { name: "Oakridge School", city: "Surat", planId: basic.id, plan: "Basic",
    status: "trial", renewsAt: new Date(Date.now() + 14 * 864e5), rolePermissions: defaultRolePermissions(basic.features) });

  // ---- Classes (Greenwood) ----
  const c10A = await db.insert("schoolclass", { schoolId: greenwood.id, name: "10-A", grade: "10", section: "A" });
  const c9B = await db.insert("schoolclass", { schoolId: greenwood.id, name: "9-B", grade: "9", section: "B" });

  // ---- Subjects (Greenwood) ----
  const subjNames = ["Mathematics", "Science", "English", "Social Studies", "Computer Science"];
  const subjects = {};
  for (const n of subjNames) subjects[n] = await db.insert("subject", { schoolId: greenwood.id, name: n, code: n.slice(0, 3).toUpperCase() });

  // ---- Students (Greenwood) ----
  const studentDefs = [
    { name: "Aarav Sharma", className: "10-A", classId: c10A.id, roll: "01", guardian: "Rohit Sharma", attendancePct: 96, average: 88 },
    { name: "Diya Patel", className: "10-A", classId: c10A.id, roll: "02", guardian: "Nilesh Patel", attendancePct: 92, average: 91 },
    { name: "Vivaan Mehta", className: "10-A", classId: c10A.id, roll: "03", guardian: "Anil Mehta", attendancePct: 89, average: 79 },
    { name: "Ananya Iyer", className: "10-A", classId: c10A.id, roll: "04", guardian: "Suresh Iyer", attendancePct: 98, average: 94 },
    { name: "Kabir Singh", className: "9-B", classId: c9B.id, roll: "01", guardian: "Harpreet Singh", attendancePct: 85, average: 73 },
    { name: "Ishita Rao", className: "9-B", classId: c9B.id, roll: "02", guardian: "Venkat Rao", attendancePct: 90, average: 82 },
    { name: "Arjun Nair", className: "9-B", classId: c9B.id, roll: "03", guardian: "Manoj Nair", attendancePct: 87, average: 77 },
    { name: "Saanvi Gupta", className: "9-B", classId: c9B.id, roll: "04", guardian: "Vikram Gupta", attendancePct: 94, average: 85 },
  ];
  const students = [];
  for (const d of studentDefs) students.push(await db.insert("student", { schoolId: greenwood.id, ...d }));
  const aarav = students[0];

  // ---- Demo logins (Greenwood) ----
  await db.insert("user", { name: "Greenwood Admin", email: "admin@greenwood.test", password: hash("admin1234"), role: "school_admin", schoolId: greenwood.id });
  const teacher = await db.insert("user", { name: "Meera Joshi", email: "teacher@greenwood.test", password: hash("teacher1234"), role: "teacher", schoolId: greenwood.id });
  await db.insert("user", { name: "Aarav Sharma", email: "student@greenwood.test", password: hash("student1234"), role: "student", schoolId: greenwood.id, linkedStudentId: aarav.id });
  await db.insert("user", { name: "Rohit Sharma", email: "parent@greenwood.test", password: hash("parent1234"), role: "parent", schoolId: greenwood.id, linkedStudentId: aarav.id });
  // Sunrise admin
  await db.insert("user", { name: "Sunrise Admin", email: "admin@sunrise.test", password: hash("admin1234"), role: "school_admin", schoolId: sunrise.id });

  // ---- Teaching assignments ----
  await db.insert("teachingassignment", { schoolId: greenwood.id, classId: c10A.id, subjectId: subjects["Mathematics"].id, teacherId: teacher.id });
  await db.insert("teachingassignment", { schoolId: greenwood.id, classId: c10A.id, subjectId: subjects["Science"].id, teacherId: teacher.id });
  await db.insert("teachingassignment", { schoolId: greenwood.id, classId: c10A.id, subjectId: subjects["English"].id, teacherId: teacher.id });
  await db.insert("teachingassignment", { schoolId: greenwood.id, classId: c9B.id, subjectId: subjects["Mathematics"].id, teacherId: teacher.id });

  // ---- Periods (10-A, Mon–Fri, P1–P4) ----
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  const slots = [["09:00", "09:45"], ["09:45", "10:30"], ["11:00", "11:45"], ["11:45", "12:30"]];
  const rotation = ["Mathematics", "Science", "English", "Social Studies"];
  for (const day of days) {
    for (let i = 0; i < 4; i++) {
      const subj = subjects[rotation[i]];
      await db.insert("period", { schoolId: greenwood.id, classId: c10A.id, day, periodNo: i + 1,
        startTime: slots[i][0], endTime: slots[i][1], subjectId: subj.id, teacherId: teacher.id });
    }
  }

  // ---- Fees ----
  for (const st of students) {
    const amount = 30000;
    const paid = st === aarav ? 30000 : Math.random() > 0.5 ? 15000 : 0;
    const status = paid >= amount ? "paid" : paid > 0 ? "partial" : "due";
    await db.insert("fee", { schoolId: greenwood.id, studentId: st.id, term: "Term 1 2025", amount, paid, status });
  }

  // ---- Exam + marks ----
  const exam = await db.insert("exam", { schoolId: greenwood.id, title: "Half-Yearly 2025", className: "10-A", classId: c10A.id,
    date: new Date(), subjects: ["Mathematics", "Science", "English"], published: true });
  for (const st of students.filter((s) => s.classId === c10A.id)) {
    const scores = ["Mathematics", "Science", "English"].map((subject) => ({ subject, marks: 60 + Math.floor(Math.random() * 38) }));
    await db.insert("mark", { schoolId: greenwood.id, examId: exam.id, studentId: st.id, scores });
  }

  // ---- Announcements ----
  await db.insert("announcement", { schoolId: null, title: "Welcome to Sharpvisions", body: "Your multi-school ERP is live. Explore the demo data across roles.", author: "Platform", emoji: "" });
  await db.insert("announcement", { schoolId: greenwood.id, title: "Half-Yearly exams begin Monday", body: "Timetable is posted. Best of luck to all students.", author: "Greenwood Admin", emoji: "" });
  await db.insert("announcement", { schoolId: greenwood.id, title: "Parent–Teacher meeting", body: "Scheduled for the last Saturday of this month.", author: "Meera Joshi", emoji: "" });

  // ---- Sample resources ----
  await db.insert("resource", { schoolId: greenwood.id, type: "material", fields: { title: "Algebra Notes — Ch.3", subject: "Mathematics", className: "10-A", link: "" }, createdBy: "Meera Joshi" });
  await db.insert("resource", { schoolId: greenwood.id, type: "assignment", fields: { title: "Science Lab Report", subject: "Science", className: "10-A", due: "2025-12-15" }, createdBy: "Meera Joshi" });

  console.log("✓ Seed complete.");
  console.log("\nDemo logins:");
  console.log("  super@sharpvisions.in / super1234   (Super Admin)");
  console.log("  admin@greenwood.test  / admin1234   (School Admin)");
  console.log("  teacher@greenwood.test/ teacher1234 (Teacher)");
  console.log("  student@greenwood.test/ student1234 (Student)");
  console.log("  parent@greenwood.test / parent1234  (Parent)");
}

run().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
