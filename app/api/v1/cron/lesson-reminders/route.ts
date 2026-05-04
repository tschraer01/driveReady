import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

// Cron: send lesson reminders 24h before scheduled lessons
export async function GET() {
  const supabase = await createClient()
  const now = new Date()
  const in24h = new Date(now.getTime() + 24 * 60 * 60 * 1000)
  const in25h = new Date(now.getTime() + 25 * 60 * 60 * 1000)

  const { data: lessonsRaw } = await supabase
    .from("lessons")
    .select("id, scheduled_start, students(first_name, last_name, email), instructors(users(first_name, last_name, email))")
    .gte("scheduled_start", in24h.toISOString())
    .lte("scheduled_start", in25h.toISOString())
    .eq("status", "scheduled")

  type LessonWithStudent = {
    id: string; scheduled_start: string
    students: { first_name: string; last_name: string; email: string } | null
  }
  const lessons = lessonsRaw as unknown as LessonWithStudent[] | null

  let sent = 0

  if (lessons && lessons.length > 0 && process.env.RESEND_API_KEY) {
    const { Resend } = await import("resend")
    const resend = new Resend(process.env.RESEND_API_KEY)

    for (const lesson of lessons) {
      const student = lesson.students
      if (!student?.email) continue

      const dateStr = new Date(lesson.scheduled_start).toLocaleString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })

      await resend.emails.send({
        from: "DriveReady <reminders@driveready.app>",
        to: student.email,
        subject: "Reminder: Your driving lesson is tomorrow",
        html: `<p>Hi ${student.first_name}! Just a reminder that you have a driving lesson scheduled for <strong>${dateStr}</strong>. See you there!</p>`,
      })
      sent++
    }
  }

  return NextResponse.json({ sent, total: lessons?.length ?? 0 })
}
