
import React, { useState, useEffect } from 'react';
import { TimeEntry, Project } from '../types';

interface EditModalProps {
  entry: TimeEntry;
  projects: Project[];
  onSave: (entry: TimeEntry) => void;
  onClose: () => void;
}

const EditModal: React.FC<EditModalProps> = ({ entry, projects, onSave, onClose }) => {
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [projectId, setProjectId] = useState(entry.project.id);
  
  useEffect(() => {
    // Format date for datetime-local input which needs YYYY-MM-DDTHH:mm
    const toInputFormat = (isoString: string | null) => {
        if (!isoString) return '';
        const d = new Date(isoString);
        d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
        return d.toISOString().slice(0, 16);
    };

    setStartTime(toInputFormat(entry.startTime));
    setEndTime(toInputFormat(entry.endTime));
  }, [entry]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedProject = projects.find(p => p.id === projectId);
    if (!selectedProject) {
        alert("Invalid project selected.");
        return;
    }
    
    // Convert local time from input back to UTC ISO string
    const toISOString = (localDateTime: string) => {
        if (!localDateTime) return null;
        return new Date(localDateTime).toISOString();
    }
    
    onSave({
      ...entry,
      startTime: toISOString(startTime) || entry.startTime,
      endTime: toISOString(endTime),
      project: selectedProject,
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-base-200 p-8 rounded-lg shadow-2xl w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6 text-white">Edit Time Entry</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-400">Project</label>
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="w-full bg-base-300 border border-gray-600 rounded-md p-2 focus:ring-brand-secondary focus:border-brand-secondary text-white"
            >
              {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-400">Start Time</label>
            <input
              type="datetime-local"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full bg-base-300 border border-gray-600 rounded-md p-2 focus:ring-brand-secondary focus:border-brand-secondary text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-400">End Time</label>
            <input
              type="datetime-local"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full bg-base-300 border border-gray-600 rounded-md p-2 focus:ring-brand-secondary focus:border-brand-secondary text-white"
            />
          </div>
          <div className="flex justify-end pt-4 space-x-3">
            <button type="button" onClick={onClose} className="py-2 px-4 rounded-md bg-base-300 hover:bg-gray-600 text-white font-semibold">Cancel</button>
            <button type="submit" className="py-2 px-4 rounded-md bg-brand-primary hover:bg-brand-dark text-white font-semibold">Save Changes</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditModal;
