import React, { useMemo, useState } from 'react';
import { TimeEntry, Project } from '../types';
import { 
    calculateTotalHours, 
    formatDate, 
    calculateDuration, 
    formatCSVDate, 
    formatCSVTime,
    getStartOfWeek,
    getEndOfWeek,
    toDateInputFormat
} from '../utils/time';
import { generateWeeklyInsights } from '../services/geminiService';
import { SparklesIcon, DownloadIcon } from './Icons';

interface WeeklyReportProps {
  entries: TimeEntry[];
  projects: Project[];
}

interface DepartmentDistributionData {
    name: string;
    hours: number;
    percentage: number;
    color: string;
}

const COLORS = ['#f5b01a', '#06b6d4', '#67e8f9', '#f472b6', '#a78bfa', '#f87171', '#94a3b8'];

const PieChart: React.FC<{ data: DepartmentDistributionData[]; totalHours: number }> = ({ data, totalHours }) => {
    const radius = 40;
    const strokeWidth = 12;
    const circumference = 2 * Math.PI * radius;
    let cumulativeOffset = 0;

    return (
        <svg viewBox="-50 -50 100 100" className="transform -rotate-90">
            {/* Background circle */}
            <circle cx="0" cy="0" r={radius} fill="none" stroke="currentColor" className="text-base-300" strokeWidth={strokeWidth} />
            
            {/* Data segments */}
            {data.map((segment, index) => {
                const arcLength = (segment.percentage / 100) * circumference;
                
                const segmentElement = (
                    <circle
                        key={index}
                        cx="0" cy="0" r={radius}
                        fill="none"
                        stroke={segment.color}
                        strokeWidth={strokeWidth}
                        strokeDasharray={`${arcLength} ${circumference}`}
                        strokeDashoffset={-cumulativeOffset}
                        transform-origin="center"
                    />
                );
                cumulativeOffset += arcLength;
                return segmentElement;
            })}

            {/* Center Text */}
            <g className="transform rotate-90">
                <text x="0" y="-4" textAnchor="middle" dominantBaseline="central" className="fill-white font-bold text-2xl">
                    {totalHours.toFixed(1)}
                </text>
                <text x="0" y="12" textAnchor="middle" dominantBaseline="central" className="fill-gray-400 uppercase text-[8px] tracking-wider">
                    Hours
                </text>
            </g>
        </svg>
    );
};


const WeeklyReport: React.FC<WeeklyReportProps> = ({ entries, projects }) => {
    const [startDate, setStartDate] = useState<Date>(() => getStartOfWeek(new Date()));
    const [endDate, setEndDate] = useState<Date>(() => getEndOfWeek(new Date()));
    const [selectedProjectId, setSelectedProjectId] = useState<string>('all');
    const [insights, setInsights] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string>('');

    const handleStartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.value) {
            // Using `T00:00:00` avoids timezone conversion issues with `new Date()`
            setStartDate(new Date(e.target.value + 'T00:00:00'));
        }
    };

    const handleEndDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.value) {
            const newEndDate = new Date(e.target.value + 'T00:00:00');
            newEndDate.setHours(23, 59, 59, 999); // Set to end of day
            setEndDate(newEndDate);
        }
    };

    const goToPreviousWeek = () => {
        const newStartDate = new Date(startDate);
        newStartDate.setDate(newStartDate.getDate() - 7);
        setStartDate(getStartOfWeek(newStartDate));
        setEndDate(getEndOfWeek(newStartDate));
    };

    const goToNextWeek = () => {
        const newStartDate = new Date(startDate);
        newStartDate.setDate(newStartDate.getDate() + 7);
        setStartDate(getStartOfWeek(newStartDate));
        setEndDate(getEndOfWeek(newStartDate));
    };

    const filteredEntries = useMemo(() => {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);

        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        
        const dateFiltered = entries.filter(entry => {
            const entryTime = new Date(entry.startTime);
            return entryTime >= start && entryTime <= end;
        });

        if (selectedProjectId === 'all') {
            return dateFiltered;
        }

        return dateFiltered.filter(entry => entry.project.id === selectedProjectId);
    }, [entries, startDate, endDate, selectedProjectId]);

    const totalHours = useMemo(() => calculateTotalHours(filteredEntries), [filteredEntries]);

    const departmentDistribution = useMemo<DepartmentDistributionData[]>(() => {
        if (filteredEntries.length === 0 || totalHours === 0) return [];
        
        const projectHours: { [key: string]: number } = {};
        filteredEntries.forEach(entry => {
            if (entry.endTime) {
                const duration = (new Date(entry.endTime).getTime() - new Date(entry.startTime).getTime()) / (1000 * 60 * 60);
                projectHours[entry.project.name] = (projectHours[entry.project.name] || 0) + duration;
            }
        });

        return Object.entries(projectHours)
            .map(([name, hours], index) => ({
                name,
                hours,
                percentage: (hours / totalHours) * 100,
                color: COLORS[index % COLORS.length]
            }))
            .sort((a, b) => b.hours - a.hours);
    }, [filteredEntries, totalHours]);

    const entriesByDay = useMemo(() => {
        const grouped: { [key: string]: TimeEntry[] } = {};
        filteredEntries.forEach(entry => {
            const date = new Date(entry.startTime).toDateString();
            if (!grouped[date]) {
                grouped[date] = [];
            }
            grouped[date].push(entry);
        });
        return grouped;
    }, [filteredEntries]);

    const handleGenerateInsights = async () => {
        setIsLoading(true);
        setError('');
        setInsights('');
        try {
            const relevantEntries = filteredEntries.filter(e => e.endTime);
            if (relevantEntries.length === 0) {
                setInsights("Not enough data in the selected range to generate insights.");
                return;
            }
            const result = await generateWeeklyInsights(relevantEntries);
            setInsights(result);
        } catch (e) {
            console.error(e);
            setError('Failed to generate insights. Please check your API key and try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleExportCSV = () => {
        if (filteredEntries.length === 0) {
            alert("No data to export in the selected range.");
            return;
        }

        const headers = ['Project', 'Start Date', 'Start Time', 'End Date', 'End Time', 'Duration (HH:MM:SS)'];
        
        const rows = filteredEntries.map(entry => {
            const escapeCell = (val: string | null) => val ? `"${String(val).replace(/"/g, '""')}"` : '';
            return [
                escapeCell(entry.project.name),
                formatCSVDate(entry.startTime),
                formatCSVTime(entry.startTime),
                formatCSVDate(entry.endTime),
                formatCSVTime(entry.endTime),
                calculateDuration(entry.startTime, entry.endTime)
            ].join(',');
        });

        const csvContent = [headers.join(','), ...rows].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        const today = new Date().toISOString().slice(0, 10);
        link.setAttribute("download", `time-report-${today}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="bg-base-200 p-6 rounded-lg shadow-lg space-y-6">
            <div>
                <h3 className="text-2xl font-bold mb-1 text-white">Time Report</h3>
                <p className="text-gray-400">Summary of your activity for the selected period.</p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="start-date" className="block text-sm font-medium mb-1 text-gray-400">Start Date</label>
                    <input
                        type="date"
                        id="start-date"
                        value={toDateInputFormat(startDate)}
                        onChange={handleStartDateChange}
                        className="w-full bg-base-300 border border-gray-600 rounded-md p-2 focus:ring-brand-secondary focus:border-brand-secondary text-white appearance-none"
                    />
                </div>
                <div>
                    <label htmlFor="end-date" className="block text-sm font-medium mb-1 text-gray-400">End Date</label>
                    <input
                        type="date"
                        id="end-date"
                        value={toDateInputFormat(endDate)}
                        onChange={handleEndDateChange}
                        className="w-full bg-base-300 border border-gray-600 rounded-md p-2 focus:ring-brand-secondary focus:border-brand-secondary text-white appearance-none"
                    />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <button 
                    onClick={goToPreviousWeek} 
                    className="w-full bg-base-300 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                >
                    &larr; Previous Week
                </button>
                <button 
                    onClick={goToNextWeek} 
                    className="w-full bg-base-300 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                >
                    Next Week &rarr;
                </button>
            </div>

            <div>
                <label htmlFor="project-filter" className="block text-sm font-medium mb-1 text-gray-400">Filter by Project</label>
                <select
                    id="project-filter"
                    value={selectedProjectId}
                    onChange={(e) => setSelectedProjectId(e.target.value)}
                    className="w-full bg-base-300 border border-gray-600 rounded-md p-2 focus:ring-brand-secondary focus:border-brand-secondary text-white"
                >
                    <option value="all">All Projects</option>
                    {projects.map((project) => (
                        <option key={project.id} value={project.id}>
                            {project.name}
                        </option>
                    ))}
                </select>
            </div>

            <div className="bg-brand-dark/50 p-4 rounded-lg text-center">
                <p className="text-gray-300 text-sm">Total Hours Clocked</p>
                <p className="text-4xl font-bold text-brand-secondary">{totalHours.toFixed(2)}</p>
            </div>
            
            {departmentDistribution.length > 0 && (
                <div>
                    <h4 className="font-semibold text-lg text-white mb-3">Department Distribution</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                        <div className="w-full max-w-[200px] mx-auto aspect-square">
                            <PieChart data={departmentDistribution} totalHours={totalHours} />
                        </div>
                        <div className="space-y-3 text-sm">
                            {departmentDistribution.map((p) => (
                                <div key={p.name} className="flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: p.color }}></span>
                                        <span className="text-gray-300 truncate" title={p.name}>{p.name}</span>
                                    </div>
                                    <div className="text-right flex-shrink-0">
                                        <span className="font-semibold text-white block">{p.hours.toFixed(2)}h</span>
                                        <span className="text-gray-400 text-xs">{p.percentage.toFixed(1)}%</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            <div className="space-y-4">
                <h4 className="font-semibold text-lg text-white">Daily Breakdown</h4>
                {Object.keys(entriesByDay).length > 0 ? Object.entries(entriesByDay).sort(([dateA], [dateB]) => new Date(dateA).getTime() - new Date(dateB).getTime()).map(([date, dayEntries]) => (
                    <div key={date} className="bg-base-300 p-3 rounded-md">
                        <div className="flex justify-between items-center">
                            <p className="font-medium text-gray-300">{formatDate(date)}</p>
                            <p className="font-semibold text-brand-light">{calculateTotalHours(dayEntries).toFixed(2)} hrs</p>
                        </div>
                    </div>
                )) : <p className="text-gray-400 text-sm text-center">No hours logged in this period.</p>}
            </div>

            <div>
                <h4 className="font-semibold text-lg mb-2 text-white">Insights & Export</h4>
                <div className="space-y-2">
                    <button 
                        onClick={handleGenerateInsights}
                        disabled={isLoading}
                        className="w-full flex items-center justify-center bg-brand-primary hover:bg-brand-dark disabled:bg-base-300 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                    >
                        <SparklesIcon />
                        {isLoading ? 'Generating...' : 'Generate Insights'}
                    </button>
                    <button 
                        onClick={handleExportCSV}
                        className="w-full flex items-center justify-center bg-base-300 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                    >
                        <DownloadIcon />
                        Export as CSV
                    </button>
                </div>
                {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
                {insights && (
                    <div className="mt-4 p-4 bg-base-300 rounded-lg text-sm whitespace-pre-wrap font-sans text-gray-300">
                        {insights}
                    </div>
                )}
            </div>
        </div>
    );
};

export default WeeklyReport;