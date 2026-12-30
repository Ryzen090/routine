import { MyTool, Note, Payment, Task } from "@/types";

export const defaultTasks: Task[] = [
  {
    id: "1",
    title: "Wake Up",
    icon: "🌅",
    startTime: "06:30",
    endTime: "07:00",
    category: "routine",
    completed: false,
    recurring: true,
    priority: "medium",
  },
  {
    id: "2",
    title: "Cleaning",
    icon: "🍳",
    startTime: "07:50",
    endTime: "08:00",
    category: "health",
    completed: false,
    recurring: true,
    priority: "high",
  },
  {
    id: "3",
    title: "Shower",
    icon: "🚿",
    startTime: "08:00",
    endTime: "08:20",
    category: "routine",
    completed: false,
    recurring: true,
    priority: "medium",
  },
  {
    id: "5",
    title: "Commute",
    icon: "🏍️",
    startTime: "08:30",
    endTime: "08:40",
    category: "work",
    completed: false,
    recurring: true,
    priority: "high",
  },
  {
    id: "6",
    title: "Planning",
    icon: "💻",
    startTime: "08:40",
    endTime: "09:00",
    category: "work",
    completed: false,
    recurring: true,
    priority: "high",
  },
  {
    id: "7",
    title: "Lunch",
    icon: "🍱",
    startTime: "12:00",
    endTime: "12:50",
    category: "health",
    completed: false,
    recurring: true,
    priority: "high",
  },
  {
    id: "8",
    title: "Relaxation",
    icon: "🎮",
    startTime: "17:00",
    endTime: "18:00",
    category: "routine",
    completed: false,
    recurring: true,
    priority: "low",
  },
  {
    id: "9",
    title: "Cooking",
    icon: "🍳",
    startTime: "18:00",
    endTime: "19:15",
    category: "routine",
    completed: false,
    recurring: true,
    priority: "medium",
  },
  {
    id: "10",
    title: "Shower",
    icon: "🚿",
    startTime: "18:40",
    endTime: "19:00",
    category: "routine",
    completed: false,
    recurring: true,
    priority: "medium",
  },
  {
    id: "12",
    title: "Trading",
    icon: "📈",
    startTime: "20:30",
    endTime: "21:45",
    category: "learning",
    completed: false,
    recurring: true,
    priority: "medium",
  },

  {
    id: "13",
    title: "Dinner",
    icon: "🍽️",
    startTime: "21:00",
    endTime: "22:00",
    category: "routine",
    completed: false,
    recurring: true,
    priority: "high",
  },
  {
    id: "14",
    title: "Healthy Night",
    icon: "🛏️",
    startTime: "23:30",
    endTime: "23:30",
    category: "routine",
    completed: false,
    recurring: true,
    priority: "high",
  },
];

export const defaultNotes: Note[] = [
  {
    id: "2027-career",
    title: "Career",
    content: "2027 Plan · Income & Career Growth",
    subNotes: [
      {
        id: "2027-career-1",
        content: "Target a salary of $500–700/month.",
        completed: false,
      },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "2027-financial",
    title: "Financial",
    content: "2027 Plan · Saving & Investing",
    subNotes: [
      {
        id: "2027-financial-1",
        content: "Save money monthly.",
        completed: false,
      },
      {
        id: "2027-financial-2",
        content: "Control spending.",
        completed: false,
      },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "2027-trading",
    title: "Trading",
    content: "2027 Plan · Consistency & Risk Control",
    subNotes: [
      {
        id: "2027-trading-2",
        content: "Stop chasing losses and focus on consistency.",
        completed: false,
      },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "2027-health",
    title: "Health",
    content: "2027 Plan · Fitness & Daily Habits",
    subNotes: [
      {
        id: "2027-health-1",
        content: "Do 5–10 push-ups every morning.",
        completed: false,
      },
      {
        id: "2027-health-2",
        content: "Drink more water.",
        completed: false,
      },
      {
        id: "2027-health-4",
        content: "Sleep before 11:30 PM.",
        completed: false,
      },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "2027-personal-growth",
    title: "Personal Growth",
    content: "2027 Plan · Mindset & Discipline",
    subNotes: [
      {
        id: "2027-personal-growth-1",
        content: "Practice English.",
        completed: false,
      },
      {
        id: "2027-personal-growth-2",
        content: "Read 2 daily paragraphs .",
        completed: false,
      },
      {
        id: "2027-personal-growth-3",
        content: "Reduce social media.",
        completed: false,
      },
      {
        id: "2027-personal-growth-4",
        content: "Plan tomorrow.",
        completed: false,
      },
      {
        id: "2027-personal-growth-5",
        content: "Practice drawing.",
        completed: false,
      },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const defaultMyTools: MyTool[] = [
  {
    id: "1",
    title: "Drink Water",
    target: 3,
    current: 0,
    unit: "bottle",
    subItems: [
      { id: "1-1", amount: "1 Bottle", unit: "bottle", completed: false },
      { id: "1-2", amount: "1 Bottle", unit: "bottle", completed: false },
    ],
  },
];

export const defaultPayments: Payment[] = [
  {
    id: "1",
    title: "Salary",
    amount: 438,
    type: "income",
  },
  {
    id: "2",
    title: "Family",
    amount: 200,
    type: "expense",
  },
  {
    id: "3",
    title: "Rent",
    amount: 70,
    type: "expense",
  },
  {
    id: "4",
    title: "Food",
    amount: 90,
    type: "expense",
  },
  {
    id: "5",
    title: "Invest",
    amount: 10,
    type: "expense",
  },
  {
    id: "6",
    title: "Other",
    amount: 25,
    type: "expense",
  },
  {
    id: "7",
    title: "Savings",
    amount: 30,
    type: "expense",
  },
];

export const achievements = [
  {
    id: "first-week",
    title: "First Week Complete",
    description: "Complete 7 days of tasks",
    icon: "Trophy",
    unlocked: false,
    progress: 0,
    target: 7,
  },
  {
    id: "task-master",
    title: "Task Master",
    description: "Complete 100 tasks",
    icon: "CheckCircle",
    unlocked: false,
    progress: 0,
    target: 100,
  },
  {
    id: "consistency-king",
    title: "Consistency King",
    description: "Maintain a 30-day streak",
    icon: "Target",
    unlocked: false,
    progress: 0,
    target: 30,
  },
];

export const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

export const taskCompletedStyles = [
  "bg-orange-50 border-l-4 border-orange-300",
  "bg-teal-50 border-l-4 border-teal-300",
  "bg-purple-50 border-l-4 border-purple-300",
  "bg-green-50 border-l-4 border-green-300",
  "bg-blue-50 border-l-4 border-blue-300",
  "bg-pink-50 border-l-4 border-pink-300",
  "bg-yellow-50 border-l-4 border-yellow-300",
  "bg-indigo-50 border-l-4 border-indigo-300",
];

export const motivationalQuotes = [
  {
    text: "Remember who you are",
  },
];
