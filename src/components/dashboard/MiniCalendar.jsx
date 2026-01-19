import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { clsx } from 'clsx';

export default function MiniCalendar({ tasks = [] }) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const daysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const numDays = daysInMonth(year, month);
  const startDay = firstDayOfMonth(year, month);

  const days = [];
  // Empty slots for days before start of month
  for (let i = 0; i < startDay; i++) {
    days.push(<div key={`empty-${i}`} className="h-8 w-8"></div>);
  }

  // Days of the month
  for (let day = 1; day <= numDays; day++) {
    const dateStr = new Date(year, month, day).toISOString().split('T')[0];
    const isToday = new Date().toDateString() === new Date(year, month, day).toDateString();
    
    // Check if there are tasks for this day
    const hasTasks = tasks.some(task => {
        if (!task.dueDate) return false;
        return new Date(task.dueDate).toISOString().split('T')[0] === dateStr;
    });

    const tasksForDay = tasks.filter(task => {
        if (!task.dueDate) return false;
        return new Date(task.dueDate).toISOString().split('T')[0] === dateStr;
    });

    // Determine status color based on priority of tasks on that day
    const hasUrgent = tasksForDay.some(t => t.priority === 'Urgent');
    const hasHigh = tasksForDay.some(t => t.priority === 'High');
    const hasMedium = tasksForDay.some(t => t.priority === 'Medium');
    const indicatorColor = hasUrgent ? 'bg-red-500' : hasHigh ? 'bg-orange-500' : hasMedium ? 'bg-yellow-500' : 'bg-green-500';

    days.push(
      <div key={day} className="h-8 w-8 flex flex-col items-center justify-center relative cursor-default">
        <span className={clsx(
          "text-xs font-medium w-6 h-6 flex items-center justify-center rounded-full transition-colors",
          isToday 
            ? "bg-blue-600 text-white font-bold" 
            : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
        )}>
          {day}
        </span>
        {hasTasks && (
            <div className={clsx("h-1 w-1 rounded-full mt-0.5", indicatorColor)} />
        )}
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 h-full transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-gray-900 dark:text-white">
            {monthNames[month]} {year}
        </h3>
        <div className="flex space-x-1">
            <button onClick={prevMonth} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg text-gray-400 hover:text-gray-600 transition-colors">
                <ChevronLeft className="h-4 w-4" />
            </button>
            <button onClick={nextMonth} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg text-gray-400 hover:text-gray-600 transition-colors">
                <ChevronRight className="h-4 w-4" />
            </button>
        </div>
      </div>
      
      <div className="grid grid-cols-7 mb-2">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
            <div key={i} className="text-center text-[10px] font-bold text-gray-400 uppercase">
                {d}
            </div>
        ))}
      </div>
      
      <div className="grid grid-cols-7 gap-y-1">
        {days}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-50 dark:border-gray-800">
        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
            <span>Tasks this month</span>
            <span className="font-semibold text-gray-900 dark:text-white">
                {tasks.filter(t => {
                    const createdDate = new Date(t.createdAt);
                    return createdDate.getMonth() === month && createdDate.getFullYear() === year;
                }).length}
            </span>
        </div>
      </div>
    </div>
  );
}
