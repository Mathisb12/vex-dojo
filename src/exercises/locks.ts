// ─── Cascading lock helpers ───────────────────────────────────────────────────
// Lessons unlock one at a time within a module, and modules unlock one at a
// time within their tier — finish N to reach N+1. Shared by the sidebar and
// the lesson-path screen so the two views can never disagree on lock state.
//
// What a learner has reached never locks again: a lesson or module is open as
// soon as they have finished any exercise in it or further on. So adding a
// lesson in the middle of the course offers it as "up next" to people who are
// already past it, instead of shutting everything after it.

import type { Lesson, Module } from './types'

export function isLessonComplete(lesson: Lesson, completedIds: Set<string>): boolean {
  return lesson.exercises.length > 0 && lesson.exercises.every(e => completedIds.has(e.id))
}

export function isModuleComplete(mod: Module, completedIds: Set<string>): boolean {
  return mod.lessons.every(l => isLessonComplete(l, completedIds))
}

const anyDone = (lessons: Lesson[], completedIds: Set<string>) =>
  lessons.some(l => l.exercises.some(e => completedIds.has(e.id)))

export function isLessonLocked(mod: Module, lessonIdx: number, completedIds: Set<string>): boolean {
  if (lessonIdx === 0) return false
  if (anyDone(mod.lessons.slice(lessonIdx), completedIds)) return false
  return !isLessonComplete(mod.lessons[lessonIdx - 1], completedIds)
}

export function isModuleLocked(tierModules: Module[], modIdx: number, completedIds: Set<string>): boolean {
  if (modIdx === 0) return false
  if (anyDone(tierModules.slice(modIdx).flatMap(m => m.lessons), completedIds)) return false
  return !isModuleComplete(tierModules[modIdx - 1], completedIds)
}
