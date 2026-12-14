import type { CourseItem, ExamItem, IELTSSkill, OSDataSnapshot } from '../types/os'
import { createId, toLocalDateKey, toLocalDateTimeInput } from '../utils/date'

export function createUserExamScheduleSeed(): { courses: CourseItem[]; exams: ExamItem[] } {
  const courses: CourseItem[] = [
    {
      id: 'crs_int1418',
      code: 'INT1418',
      name: 'Hệ cơ sở dữ liệu đa phương tiện',
      credits: 3,
      semester: 'HK1 2026-2027',
      instructor: '',
      targetGrade: 'A',
      notes: 'Sĩ số: 41 · Cơ sở MN',
      resourceIds: [],
    },
    {
      id: 'crs_int13146',
      code: 'INT13146',
      name: 'Xử lý ảnh',
      credits: 3,
      semester: 'HK1 2026-2027',
      instructor: '',
      targetGrade: 'A',
      notes: 'Sĩ số: 54 · Cơ sở MN',
      resourceIds: [],
    },
    {
      id: 'crs_int14189',
      code: 'INT14189',
      name: 'Quản lý dự án phần mềm',
      credits: 3,
      semester: 'HK1 2026-2027',
      instructor: '',
      targetGrade: 'A',
      notes: 'Sĩ số: 13 · Cơ sở MN',
      resourceIds: [],
    },
    {
      id: 'crs_int1342',
      code: 'INT1342',
      name: 'Phân tích và thiết kế hệ thống thông tin',
      credits: 3,
      semester: 'HK1 2026-2027',
      instructor: '',
      targetGrade: 'A',
      notes: 'Sĩ số: 30 · Cơ sở MN',
      resourceIds: [],
    },
    {
      id: 'crs_int14150',
      code: 'INT14150',
      name: 'Nhập môn khoa học dữ liệu',
      credits: 3,
      semester: 'HK1 2026-2027',
      instructor: '',
      targetGrade: 'A',
      notes: 'Sĩ số: 43 · Cơ sở MN',
      resourceIds: [],
    },
    {
      id: 'crs_int14149',
      code: 'INT14149',
      name: 'IoT và ứng dụng',
      credits: 3,
      semester: 'HK1 2026-2027',
      instructor: '',
      targetGrade: 'A',
      notes: 'Sĩ số: 18 · Cơ sở MN',
      resourceIds: [],
    },
    {
      id: 'crs_int13162',
      code: 'INT13162',
      name: 'Lập trình với Python',
      credits: 3,
      semester: 'HK1 2026-2027',
      instructor: '',
      targetGrade: 'A',
      notes: 'Sĩ số: 27 · Cơ sở MN',
      resourceIds: [],
    },
  ]

  const exams: ExamItem[] = [
    {
      id: 'exm_int1418',
      courseId: 'crs_int1418',
      title: 'Hệ cơ sở dữ liệu đa phương tiện',
      dateTime: '2026-12-24T13:00',
      room: '2B32 · Cơ sở MN',
      format: 'Thi kết thúc môn · 100 phút',
      notes: 'Sĩ số: 41',
      resourceIds: [],
    },
    {
      id: 'exm_int13146',
      courseId: 'crs_int13146',
      title: 'Xử lý ảnh',
      dateTime: '2026-12-24T14:45',
      room: '2A27 · Cơ sở MN',
      format: 'Thi kết thúc môn · 100 phút',
      notes: 'Sĩ số: 54',
      resourceIds: [],
    },
    {
      id: 'exm_int14189',
      courseId: 'crs_int14189',
      title: 'Quản lý dự án phần mềm',
      dateTime: '2026-12-25T14:45',
      room: '2B22 · Cơ sở MN',
      format: 'Thi kết thúc môn · 100 phút',
      notes: 'Sĩ số: 13',
      resourceIds: [],
    },
    {
      id: 'exm_int1342',
      courseId: 'crs_int1342',
      title: 'Phân tích và thiết kế hệ thống thông tin',
      dateTime: '2026-12-30T07:30',
      room: '2B21 · Cơ sở MN',
      format: 'Thi kết thúc môn · 100 phút',
      notes: 'Sĩ số: 30',
      resourceIds: [],
    },
    {
      id: 'exm_int14150',
      courseId: 'crs_int14150',
      title: 'Nhập môn khoa học dữ liệu',
      dateTime: '2026-12-31T14:45',
      room: '2A16 · Cơ sở MN',
      format: 'Thi kết thúc môn · 100 phút',
      notes: 'Sĩ số: 43',
      resourceIds: [],
    },
    {
      id: 'exm_int14149',
      courseId: 'crs_int14149',
      title: 'IoT và ứng dụng',
      dateTime: '2027-01-04T14:45',
      room: '2B23 · Cơ sở MN',
      format: 'Thi kết thúc môn · 100 phút',
      notes: 'Sĩ số: 18',
      resourceIds: [],
    },
    {
      id: 'exm_int13162',
      courseId: 'crs_int13162',
      title: 'Lập trình với Python',
      dateTime: '2027-01-05T09:30',
      room: '2B21 · Cơ sở MN',
      format: 'Thi kết thúc môn · 100 phút',
      notes: 'Sĩ số: 27',
      resourceIds: [],
    },
  ]

  return { courses, exams }
}

export const CURRENT_SCHEMA_VERSION = 1

export const IELTS_SKILL_META: Record<IELTSSkill, { label: string; shortLabel: string }> = {
  writing_task_1: { label: 'Writing Task 1', shortLabel: 'WT1' },
  writing_task_2: { label: 'Writing Task 2', shortLabel: 'WT2' },
  reading: { label: 'Reading', shortLabel: 'Reading' },
  listening: { label: 'Listening', shortLabel: 'Listening' },
  speaking: { label: 'Speaking', shortLabel: 'Speaking' },
}

export function createEmptySnapshot(): OSDataSnapshot {
  return {
    version: CURRENT_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    settings: {
      ownerName: 'Daniel',
      tagline: 'Your life. One system.',
      theme: 'dark',
      sidebarCollapsed: false,
      activeSemester: 'HK1 2026-2027',
      currency: 'VND',
      aiProvider: 'rule-based',
    },
    tasks: [],
    resources: [],
    ieltsGoals: [
      { skill: 'writing_task_1', targetBand: 7.0, currentBand: null },
      { skill: 'writing_task_2', targetBand: 7.0, currentBand: null },
      { skill: 'reading', targetBand: 8.0, currentBand: null },
      { skill: 'listening', targetBand: 8.0, currentBand: null },
      { skill: 'speaking', targetBand: 7.0, currentBand: null },
    ],
    ieltsLogs: [],
    ieltsTemplates: [],
    courses: [],
    exams: [],
    assignments: [],
    aiRoadmap: [],
    aiProjects: [],
    researchProjects: [],
    careerProfile: {
      headline: 'AI Engineer Student',
    },
    applications: [],
    habits: [],
    healthLogs: [],
    financeEntries: [],
    alarm: {
      enabled: false,
      time: '06:30',
      daysOfWeek: [1, 2, 3, 4, 5, 6, 0],
      label: 'Thức dậy cùng Daniel OS',
      playlistUrl: '',
      dailyMode: 'daily-shuffle',
      fallbackChime: true,
      snoozeMinutes: 5,
      volume: 85,
      customTracks: [],
    },
    pomodoro: {
      focusMinutes: 45,
      shortBreakMinutes: 10,
      longBreakMinutes: 15,
      cyclesBeforeLongBreak: 3,
      maxContinuousSitMinutes: 45,
      midPostureReminder: true,
      strictBreak: true,
      soundEnabled: true,
      desktopNotifyEnabled: true,
      volume: 80,
      youtubeUrl: '',
      backgroundPreset: 'emerald',
      customBackgroundUrl: '',
      backgroundDim: 62,
    },
    pomodoroStats: [],
  }
}

/**
 * Optional workspace sandbox template for quick testing.
 * Contains ZERO personal information and ZERO fake external document URLs.
 */
export function createSandboxSnapshot(): OSDataSnapshot {
  const now = new Date()
  const plusHours = (h: number) => {
    const d = new Date(now.getTime() + h * 3600 * 1000)
    return toLocalDateTimeInput(d)
  }
  const plusDays = (days: number, hour = 9) => {
    const d = new Date(now)
    d.setDate(d.getDate() + days)
    d.setHours(hour, 0, 0, 0)
    return toLocalDateTimeInput(d)
  }

  const course1Id = createId('crs')
  const course2Id = createId('crs')

  return {
    ...createEmptySnapshot(),
    exportedAt: now.toISOString(),
    tasks: [
      {
        id: createId('tsk'),
        title: 'Luyện IELTS Writing Task 2 — Opinion Essay',
        description: 'Viết 1 bài hoàn chỉnh trong 40 phút và tự chấm tiêu chí Coherence & Lexical Resource.',
        category: 'IELTS',
        priority: 'P1',
        status: 'todo',
        deadline: plusHours(6),
        recurrence: 'none',
        estimatedMinutes: 50,
        subtasks: [
          { id: createId('sub'), title: 'Lập dàn ý 5 phút', done: true },
          { id: createId('sub'), title: 'Viết thân bài & kết bài trong 35 phút', done: false },
          { id: createId('sub'), title: 'Ghi nhận band điểm vào IELTS Hub', done: false },
        ],
        resourceIds: [],
        createdAt: now.toISOString(),
      },
      {
        id: createId('tsk'),
        title: 'Ôn tập Backpropagation & Transformer Attention',
        description: 'Tổng hợp công thức và giải lại 2 bài tập lớn môn Deep Learning.',
        category: 'University',
        priority: 'P0',
        status: 'in_progress',
        deadline: plusDays(1, 20),
        recurrence: 'none',
        estimatedMinutes: 90,
        subtasks: [
          { id: createId('sub'), title: 'Xem lại slide Multi-Head Attention', done: true },
          { id: createId('sub'), title: 'Code thử Scaled Dot-Product Attention', done: false },
        ],
        resourceIds: [],
        courseId: course1Id,
        createdAt: now.toISOString(),
      },
      {
        id: createId('tsk'),
        title: 'Đọc paper Retrieval-Augmented Generation (RAG)',
        description: 'Tóm tắt pipeline chunking + hybrid retrieval cho đồ án.',
        category: 'Research',
        priority: 'P2',
        status: 'todo',
        deadline: plusDays(3, 18),
        recurrence: 'weekly',
        estimatedMinutes: 45,
        subtasks: [],
        resourceIds: [],
        createdAt: now.toISOString(),
      },
    ],
    ieltsGoals: [
      { skill: 'writing_task_1', targetBand: 7.0, currentBand: 6.5 },
      { skill: 'writing_task_2', targetBand: 7.0, currentBand: 6.5 },
      { skill: 'reading', targetBand: 8.0, currentBand: 7.5 },
      { skill: 'listening', targetBand: 8.0, currentBand: 7.5 },
      { skill: 'speaking', targetBand: 7.0, currentBand: 6.5 },
    ],
    ieltsLogs: [
      {
        id: createId('ilg'),
        date: toLocalDateKey(now),
        skill: 'reading',
        topic: 'Passage Academic — Climate Modeling',
        durationMinutes: 60,
        bandScore: 7.5,
        notes: 'Cần cải thiện dạng True/False/Not Given.',
      },
    ],
    courses: [
      {
        id: course1Id,
        code: 'CS401',
        name: 'Deep Learning & Neural Architectures',
        credits: 4,
        semester: 'HK1 2026-2027',
        instructor: 'Giảng viên bộ môn AI',
        targetGrade: 'A',
        notes: 'Trọng tâm: CNN, Transformer, Optimization.',
        resourceIds: [],
      },
      {
        id: course2Id,
        code: 'CS312',
        name: 'Xác suất Thống kê cho Khoa học Dữ liệu',
        credits: 3,
        semester: 'HK1 2026-2027',
        instructor: 'Giảng viên bộ môn Toán',
        targetGrade: 'A',
        notes: 'Ôn phân phối xác suất, MLE, MAP.',
        resourceIds: [],
      },
    ],
    exams: [
      {
        id: createId('exm'),
        courseId: course1Id,
        title: 'Thi cuối kỳ Deep Learning',
        dateTime: plusDays(9, 8),
        room: 'Phòng thi (chỉnh sửa sau)',
        format: 'Tự luận + Bài toán kiến trúc',
        notes: 'Ôn kỹ Loss functions và Attention.',
        resourceIds: [],
      },
      {
        id: createId('exm'),
        courseId: course2Id,
        title: 'Kiểm tra giữa kỳ Xác suất Thống kê',
        dateTime: plusDays(4, 13),
        room: 'Giảng đường (chỉnh sửa sau)',
        format: 'Trắc nghiệm + Tự luận',
        notes: 'Mang máy tính bỏ túi.',
        resourceIds: [],
      },
    ],
    assignments: [
      {
        id: createId('asn'),
        courseId: course1Id,
        title: 'Báo cáo thực nghiệm Fine-tuning ViT',
        deadline: plusDays(5, 23),
        weightPercent: 30,
        status: 'in_progress',
        notes: 'Cần bổ sung bảng ablation study.',
        resourceIds: [],
      },
    ],
    aiRoadmap: [
      {
        id: createId('air'),
        track: 'Python & Math',
        title: 'NumPy Vectorization & Linear Algebra Matrix Calculus',
        notes: 'Nắm vững broadcasting và đạo hàm ma trận.',
        completed: true,
      },
      {
        id: createId('air'),
        track: 'RAG & LLMs',
        title: 'Hybrid Search (BM25 + Dense Embeddings) & Reranking',
        notes: 'Triển khai evaluation pipeline với RAGAS.',
        completed: false,
      },
    ],
    habits: [
      {
        id: createId('hab'),
        name: 'Deep Work 90 phút không xao nhãng',
        targetPerWeek: 5,
        completedDates: [toLocalDateKey(now)],
      },
    ],
  }
}

