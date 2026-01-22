import { useApp } from '@/context';
import { Card, ProgressBar } from '@/components/ui';
import { PracticeModeCard } from '@/components/practice';
import { TaskCard } from '@/components/training';

export function Practice() {
  const { dailyTasks } = useApp();

  return (
    <div className="min-h-screen bg-gradient-to-b from-secondary/30 to-secondary/10">
      <div className="p-8 max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-700 mb-2">November's task</h1>
          <div className="flex items-center justify-center gap-2 text-gray-500">
            <span>⏱</span>
            <span>19d</span>
          </div>
        </div>

        {/* Main Progress */}
        <Card className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="font-medium text-gray-700">Extend the shock mode</span>
            <span className="text-2xl">🏆</span>
          </div>
          <ProgressBar current={14} total={100} color="primary" />
        </Card>

        {/* Practice Modes */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <PracticeModeCard
            title="Flash Cards"
            icon="🃏"
            gradient="purple"
          />
          <PracticeModeCard
            title="Word Quiz"
            icon="❓"
            gradient="pink"
          />
        </div>

        {/* Tasks of the Day */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-700">Tasks of the day</h2>
            <span className="text-sm text-gray-400 flex items-center gap-1">
              <span>⏱</span> 13h
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {dailyTasks.slice(0, 3).map((task) => (
              <TaskCard key={task.id} task={task} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
