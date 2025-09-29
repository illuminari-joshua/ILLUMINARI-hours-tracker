import React from 'react';
import { User } from '../types';

interface HeaderProps {
    users: User[];
    currentUserId: string;
    onUserChange: (userId: string) => void;
}

const logoBase64 = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHJ4PSI4IiBmaWxsPSIjMGYxNzJhIi8+CiAgPHRleHQgeD0iMzIiIHk9IjM2IiBmb250LWZhbWlseT0ic2Fucy1zZXJpZiIgZm9udC1zaXplPSIyNCIgZmlsbD0iIzA2YjZkNCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC13ZWlnaHQ9ImJvbGQiPmlBPC90ZXh0PgogIDxjaXJjbGUgY3g9IjMyIiBjeT0iMzIiIHI9IjI2IiBmaWxsPSJub25lIiBzdHJva2U9IiNmMWIwMWEiIHN0cm9rZS13aWR0aD0iMyIvPgo8L3N2Zz4=";

const Header: React.FC<HeaderProps> = ({ users, currentUserId, onUserChange }) => {
  return (
    <header className="bg-base-200 shadow-lg sticky top-0 z-40">
      <div className="container mx-auto p-3 flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <img src={logoBase64} alt="iLLUMINARI Logo" className="h-10 w-10 object-contain" />
          <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">
            iLLUMINARI <span className="font-light text-gray-400">Hours</span>
          </h1>
        </div>
        <div className="flex items-center space-x-3">
            <label htmlFor="user-select" className="text-sm text-gray-400 hidden sm:block">User:</label>
            <select
                id="user-select"
                value={currentUserId}
                onChange={(e) => onUserChange(e.target.value)}
                className="bg-base-300 border border-gray-600 rounded-md py-1 px-2 focus:ring-brand-secondary focus:border-brand-secondary text-white text-sm"
            >
                {users.map((user) => (
                    <option key={user.id} value={user.id}>
                        {user.name}
                    </option>
                ))}
            </select>
        </div>
      </div>
    </header>
  );
};

export default Header;