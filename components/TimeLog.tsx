import React, { useState, useMemo } from 'react';
import { TimeEntry, Project } from '../types';
import { formatTime, calculateDuration, formatDate } from '../utils/time';
import EditModal from './EditModal';
import { EditIcon, TrashIcon } from './Icons';

interface TimeLogProps {
  entries: TimeEntry[];
  projects: Project[];
  onUpdate: (entry: TimeEntry) => void;
  onDelete: (entryId: string) => void;
}

const TimeLog: React.FC<TimeLogProps> = ({ entries, projects, onUpdate, onDelete }) => {
  const [editingEntry, setEditingEntry] = useState<TimeEntry | null>(null);

  const handleSave = (entry: TimeEntry) => {
    onUpdate(entry);
    setEditingEntry(null);
  };
  
  const entriesByDay = useMemo(() => {
    const grouped: { [key: string]: TimeEntry[] } = {};
    entries.forEach(entry => {
        const dateKey = formatDate(entry.startTime);
        if (!grouped[dateKey]) {
            grouped[dateKey] = [];
        }
        grouped[dateKey].push(entry);
    });
    return grouped;
  }, [entries]);

  return (
    <div className="bg-base-200 p-6 rounded-lg shadow-lg">
      <h3 className="text-2xl font-bold mb-4 text-white">Time Log</h3>
      <div className="space-y-4">
        {Object.keys(entriesByDay).length === 0 ? (
          <p className="text-center py-4 text-gray-400">No time entries recorded yet.</p>
        ) : (
          Object.entries(entriesByDay).map(([date, dayEntries]) => (
            <div key={date}>
              <h4 className="font-semibold text-lg text-gray-300 mb-2 sticky top-0 bg-base-200 py-2 border-b border-base-300">{date}</h4>
              <div className="space-y-3">
                {dayEntries.map(entry => (
                  <div key={entry.id} className="bg-base-300 p-4 rounded-md flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-white">{entry.project.name}</p>
                      <p className="text-sm text-gray-400">
                        {formatTime(entry.startTime)} - {entry.endTime ? formatTime(entry.endTime) : 'Running...'}
                      </p>
                    </div>
                    <div className="flex items-center space-x-3">
                       <p className="font-mono text-lg text-brand-light">
                          {entry.endTime ? calculateDuration(entry.startTime, entry.endTime) : '...'}
                       </p>
                       <button onClick={() => setEditingEntry(entry)} className="p-2 text-gray-400 hover:text-brand-secondary transition-colors"><EditIcon /></button>
                       <button onClick={() => onDelete(entry.id)} className="p-2 text-gray-400 hover:text-red-500 transition-colors"><TrashIcon /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
      {editingEntry && (
        <EditModal
          entry={editingEntry}
          projects={projects}
          onSave={handleSave}
          onClose={() => setEditingEntry(null)}
        />
      )}
    </div>
  );
};

export default TimeLog;