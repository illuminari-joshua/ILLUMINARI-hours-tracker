import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { TimeEntry, Project, User } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import Header from './components/Header';
import PunchClock from './components/PunchClock';
import TimeLog from './components/TimeLog';
import WeeklyReport from './components/WeeklyReport';
import ProjectManager from './components/ProjectManager';

// Default projects
const initialProjects: Project[] = [
  { id: 'proj-1', name: 'Product Development' },
  { id: 'proj-2', name: 'Client Meeting' },
  { id: 'proj-3', name: 'Administrative' },
  { id: 'proj-4', name: 'Marketing/Social' },
  { id: 'proj-5', name: 'Sales Operations' },
  { id: 'proj-6', name: 'R&D' },
  { id: 'proj-7', name: 'Educational' },
];

const initialUsers: User[] = [
    { id: 'user-josh', name: 'Josh Harrington' },
    { id: 'user-michael', name: 'Michael Harrington' },
    { id: 'user-michelle', name: 'Michelle Harrington' },
    { id: 'user-jourdan', name: 'Jourdan Harrington' },
];


const App: React.FC = () => {
  const [currentUserId, setCurrentUserId] = useLocalStorage<string>('currentUserId', initialUsers[0].id);
  
  const [timeEntries, setTimeEntries] = useLocalStorage<TimeEntry[]>(`timeEntries_${currentUserId}`, []);
  const [projects, setProjects] = useLocalStorage<Project[]>(`projects_${currentUserId}`, initialProjects);

  const [isClockedIn, setIsClockedIn] = useState<boolean>(false);
  const [currentEntry, setCurrentEntry] = useState<TimeEntry | null>(null);

  useEffect(() => {
    const activeEntry = timeEntries.find(entry => entry.endTime === null);
    if (activeEntry) {
      setIsClockedIn(true);
      setCurrentEntry(activeEntry);
    } else {
      setIsClockedIn(false);
      setCurrentEntry(null);
    }
  }, [timeEntries]);

  const handleUserChange = (userId: string) => {
    if (isClockedIn) {
      if (!window.confirm("You are currently clocked in. Switching users will clock you out. Continue?")) {
        return;
      }
      handleClockOut();
    }
    setCurrentUserId(userId);
  };

  const handleClockIn = useCallback((projectId: string) => {
    if (isClockedIn) return;

    const project = projects.find(p => p.id === projectId);
    if (!project) {
      alert("Please select a valid project.");
      return;
    }

    const newEntry: TimeEntry = {
      id: `entry-${Date.now()}`,
      startTime: new Date().toISOString(),
      endTime: null,
      project: project,
    };
    setTimeEntries(prevEntries => [...prevEntries, newEntry]);
  }, [isClockedIn, projects, setTimeEntries]);

  const handleClockOut = useCallback(() => {
    if (!currentEntry) return;

    setTimeEntries(prevEntries =>
      prevEntries.map(entry =>
        entry.id === currentEntry.id
          ? { ...entry, endTime: new Date().toISOString() }
          : entry
      )
    );
  }, [currentEntry, setTimeEntries]);
  
  const handleSwitchProject = useCallback((newProjectId: string) => {
    if (!currentEntry) return;

    const newProject = projects.find(p => p.id === newProjectId);
    if (!newProject) {
      alert("Invalid project selected for switch.");
      return;
    }

    if (currentEntry.project.id === newProjectId) {
      alert("You are already clocked in on this project.");
      return;
    }

    const switchTime = new Date().toISOString();

    setTimeEntries(prevEntries => [
      ...prevEntries.map(entry =>
        entry.id === currentEntry.id
          ? { ...entry, endTime: switchTime }
          : entry
      ),
      {
        id: `entry-${Date.now()}`,
        startTime: switchTime,
        endTime: null,
        project: newProject,
      },
    ]);
  }, [currentEntry, projects, setTimeEntries]);


  const handleUpdateEntry = useCallback((updatedEntry: TimeEntry) => {
    setTimeEntries(prevEntries =>
      prevEntries.map(entry =>
        entry.id === updatedEntry.id ? updatedEntry : entry
      )
    );
  }, [setTimeEntries]);

  const handleDeleteEntry = useCallback((entryId: string) => {
    if (window.confirm("Are you sure you want to delete this time entry?")) {
      setTimeEntries(prevEntries => prevEntries.filter(entry => entry.id !== entryId));
    }
  }, [setTimeEntries]);
  
  const handleAddProject = useCallback((name: string) => {
    if (projects.some(p => p.name.toLowerCase() === name.toLowerCase())) {
        alert(`A project with the name "${name}" already exists.`);
        return;
    }
    const newProject: Project = {
      id: `proj-${Date.now()}`,
      name: name,
    };
    setProjects(prevProjects => [...prevProjects, newProject]);
  }, [projects, setProjects]);


  const sortedEntries = useMemo(() => {
    return [...timeEntries]
      .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());
  }, [timeEntries]);
  

  return (
    <div className="min-h-screen bg-base-100 font-sans">
      <Header 
        users={initialUsers}
        currentUserId={currentUserId}
        onUserChange={handleUserChange}
      />
      <main className="container mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <PunchClock
              isClockedIn={isClockedIn}
              projects={projects}
              onClockIn={handleClockIn}
              onClockOut={handleClockOut}
              onSwitchProject={handleSwitchProject}
              currentEntry={currentEntry}
            />
            <TimeLog
              entries={sortedEntries}
              projects={projects}
              onUpdate={handleUpdateEntry}
              onDelete={handleDeleteEntry}
            />
          </div>
          <div className="lg:col-span-1 space-y-8">
            <WeeklyReport entries={timeEntries} projects={projects} />
            <ProjectManager onAddProject={handleAddProject} />
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;