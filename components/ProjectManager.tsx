import React, { useState } from 'react';
import { PlusIcon } from './Icons';

interface ProjectManagerProps {
  onAddProject: (name: string) => void;
}

const ProjectManager: React.FC<ProjectManagerProps> = ({ onAddProject }) => {
  const [newProjectName, setNewProjectName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = newProjectName.trim();
    if (trimmedName === '') {
      alert('Project name cannot be empty.');
      return;
    }
    onAddProject(trimmedName);
    setNewProjectName('');
  };

  return (
    <div className="bg-base-200 p-6 rounded-lg shadow-lg space-y-4">
      <h3 className="text-xl font-bold text-white">Manage Projects</h3>
      <form onSubmit={handleSubmit} className="space-y-2">
         <div>
          <label htmlFor="project-name" className="block text-sm font-medium mb-1 text-gray-400">
            New Project Name
          </label>
           <input
              id="project-name"
              type="text"
              value={newProjectName}
              onChange={(e) => setNewProjectName(e.target.value)}
              placeholder="e.g., Q3 Marketing Campaign"
              className="w-full bg-base-300 border border-gray-600 rounded-md p-2 focus:ring-brand-secondary focus:border-brand-secondary text-white"
              aria-label="New project name"
            />
         </div>
        <button
          type="submit"
          className="w-full flex items-center justify-center bg-brand-primary hover:bg-brand-dark text-white font-bold py-2 px-4 rounded-lg transition-colors"
        >
          <PlusIcon />
          Add Project
        </button>
      </form>
    </div>
  );
};

export default ProjectManager;
