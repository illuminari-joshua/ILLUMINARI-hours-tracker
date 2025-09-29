
import React, { useState, useEffect } from 'react';
import { Project, TimeEntry } from '../types';
import { calculateDuration } from '../utils/time';

interface PunchClockProps {
  isClockedIn: boolean;
  projects: Project[];
  onClockIn: (projectId: string) => void;
  onClockOut: () => void;
  onSwitchProject: (projectId: string) => void;
  currentEntry: TimeEntry | null;
}

const PunchClock: React.FC<PunchClockProps> = ({ isClockedIn, projects, onClockIn, onClockOut, onSwitchProject, currentEntry }) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedProject, setSelectedProject] = useState<string>('');
  const [runningDuration, setRunningDuration] = useState('00:00:00');

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  
  useEffect(() => {
    if (isClockedIn && currentEntry) {
      setSelectedProject(currentEntry.project.id);
    } else if (!isClockedIn && projects.length > 0) {
      setSelectedProject(projects[0]?.id || '');
    }
  }, [isClockedIn, currentEntry, projects]);


  useEffect(() => {
    let durationInterval: number | undefined;
    if (isClockedIn && currentEntry) {
      durationInterval = window.setInterval(() => {
        setRunningDuration(calculateDuration(currentEntry.startTime, null));
      }, 1000);
    }
    return () => clearInterval(durationInterval);
  }, [isClockedIn, currentEntry]);

  const handleClockInClick = () => {
    if (selectedProject) {
      onClockIn(selectedProject);
    } else {
      alert('Please select a project to clock in.');
    }
  };

  const handleSwitchClick = () => {
    if (!currentEntry || !selectedProject) return;

    if (selectedProject === currentEntry.project.id) {
      alert("Please select a different project to switch to.");
      return;
    }
    onSwitchProject(selectedProject);
  };

  return (
    <div className="bg-base-200 p-6 rounded-lg shadow-lg">
      <div className="text-center mb-6">
        <h2 className="text-5xl font-bold text-white">{currentTime.toLocaleTimeString()}</h2>
        <p className="text-content">{currentTime.toDateString()}</p>
      </div>
      
      {isClockedIn && currentEntry && (
        <div className="text-center mb-4 p-3 bg-brand-dark/30 rounded-lg">
            <p className="text-sm text-brand-light">Currently clocked in for:</p>
            <p className="font-semibold text-white">{currentEntry.project.name}</p>
            <p className="text-2xl font-mono text-brand-secondary mt-1">{runningDuration}</p>
        </div>
      )}

      <div className="mb-4">
        <label htmlFor="project-select" className="block text-sm font-medium mb-1 text-gray-400">
          {isClockedIn ? 'Switch Project/Task' : 'Select Project/Task'}
        </label>
        <div className="flex items-center space-x-2">
            <select
                id="project-select"
                value={selectedProject}
                onChange={(e) => setSelectedProject(e.target.value)}
                className="w-full bg-base-300 border border-gray-600 rounded-md p-2 focus:ring-brand-secondary focus:border-brand-secondary text-white"
            >
                {projects.map((project) => (
                <option key={project.id} value={project.id}>
                    {project.name}
                </option>
                ))}
            </select>
            {isClockedIn && (
                <button
                    onClick={handleSwitchClick}
                    disabled={!currentEntry || selectedProject === currentEntry.project.id}
                    className="py-2 px-4 rounded-md bg-brand-secondary hover:bg-blue-500 text-white font-semibold whitespace-nowrap disabled:bg-base-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    Switch
                </button>
            )}
        </div>
      </div>
      
      <button
        onClick={isClockedIn ? onClockOut : handleClockInClick}
        className={`w-full py-4 px-6 text-xl font-bold rounded-lg transition-transform transform hover:scale-105
          ${isClockedIn
            ? 'bg-red-600 hover:bg-red-700 text-white'
            : 'bg-green-600 hover:bg-green-700 text-white'
          }`}
      >
        {isClockedIn ? 'Clock Out' : 'Clock In'}
      </button>
    </div>
  );
};

export default PunchClock;