import type { DailyTask } from '@/types';

interface TaskCardProps {
  task: DailyTask;
}

export function TaskCard({ task }: TaskCardProps) {
  const progressPercent = task.target > 0 ? (task.current / task.target) * 100 : 0;
  const hasMultilineTitle = task.title.length > 30;

  return (
    <div 
      className="bg-white flex items-center"
      style={{
        width: '100%',
        height: hasMultilineTitle ? '129px' : '106px',
        borderRadius: '25px',
        border: '2.29px solid #EFEFEF',
        boxShadow: '0px 3.6px 0px #EFEFEF',
        padding: '22px 23px'
      }}
    >
      <div className="flex-1">
        {/* Task Title */}
        <p 
          className="mb-3"
          style={{ 
            fontWeight: 700,
            fontSize: '19.5px',
            lineHeight: '24px',
            color: '#000000'
          }}
        >
          {task.title}
        </p>
        
        {/* Progress Bar */}
        <div 
          className="relative overflow-hidden"
          style={{
            width: '100%',
            maxWidth: '468px',
            height: '26px',
            borderRadius: '1147px',
            backgroundColor: task.isCompleted ? '#58CC02' : '#E5E5E5'
          }}
        >
          {/* Filled portion */}
          {!task.isCompleted && progressPercent > 0 && (
            <div
              className="absolute top-0 left-0 h-full"
              style={{ 
                width: `${Math.min(progressPercent, 100)}%`,
                backgroundColor: '#58CC02',
                borderRadius: '1147px'
              }}
            />
          )}
          {/* Text */}
          <span 
            className="absolute inset-0 flex items-center justify-center"
            style={{
              fontWeight: 800,
              fontSize: '18.36px',
              lineHeight: '24px',
              color: 'rgba(0, 0, 0, 0.37)'
            }}
          >
            {task.current}/{task.target}
          </span>
        </div>
      </div>

      {/* Reward / Checkmark */}
      <div className="flex items-center ml-4">
        {task.isCompleted ? (
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
            <path 
              d="M6 18L14 26L30 10" 
              stroke="#58CC02" 
              strokeWidth="4" 
              strokeLinecap="round" 
              strokeLinejoin="round"
            />
          </svg>
        ) : task.reward > 0 ? (
          <div className="flex items-center">
            {/* Star icon */}
            <svg width="39" height="40" viewBox="0 0 39 40" fill="none">
              <path 
                d="M19.5 3L24 13.5L35 15L27 23L29 35L19.5 29L10 35L12 23L4 15L15 13.5L19.5 3Z" 
                fill="#FFEC19"
              />
            </svg>
            <span 
              style={{
                fontWeight: 800,
                fontSize: '24px',
                lineHeight: '44px',
                color: '#000000'
              }}
            >
              {task.reward}
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
