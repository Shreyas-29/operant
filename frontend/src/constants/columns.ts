import { Task } from "@/components/kanban/kanban-board";

export const COLUMNS = (getColumnTasks: (status: string) => Task[]) => [
    {
        id: 'TODO',
        title: 'Not started',
        tasks: getColumnTasks('TODO'),
        bg: 'bg-neutral-50 dark:bg-neutral-900/60',
        badge: 'bg-neutral-200/80 text-neutral-600 dark:bg-neutral-700 dark:text-neutral-300',
        dot: 'bg-neutral-400',
        buttonText: 'text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300',
        buttonBorder: 'border-neutral-300 dark:border-neutral-700'
    },
    {
        id: 'IN_PROGRESS',
        title: 'In progress',
        tasks: getColumnTasks('IN_PROGRESS'),
        bg: 'bg-neutral-50 dark:bg-neutral-900/60',
        badge: 'bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-400',
        dot: 'bg-blue-500',
        buttonText: 'text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300',
        buttonBorder: 'border-neutral-200 dark:border-neutral-800'
    },
    {
        id: 'DONE',
        title: 'Done',
        tasks: getColumnTasks('DONE'),
        bg: 'bg-neutral-50 dark:bg-neutral-900/60',
        badge: 'bg-green-100 text-green-600 dark:bg-green-900/50 dark:text-green-400',
        dot: 'bg-green-500',
        buttonText: 'text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300',
        buttonBorder: 'border-neutral-200 dark:border-neutral-800'
    }
];
