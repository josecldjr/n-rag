import React, { useState } from 'react';
import { Case } from '../types/Case';
import { Link } from 'react-router-dom';
import { useDeleteCase } from '../hooks/caseHooks';

interface Props {
  cases: Case[];
}

interface IconButtonProps {
  onClick?: () => void;
  tooltip: string;
  icon: React.ReactNode;
  className?: string;
  asLink?: boolean;
  to?: string;
}

const IconButton: React.FC<IconButtonProps> = ({ onClick, tooltip, icon, className = '', asLink = false, to }) => {
  const [showTooltip, setShowTooltip] = useState(false);

  const buttonContent = (
    <div
      className={`p-2 rounded hover:bg-gray-100 transition-colors ${className}`}
      aria-label={tooltip}
    >
      {icon}
    </div>
  );

  if (asLink && to) {
    return (
      <div 
        className="relative inline-block group"
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
      >
        <Link to={to} onClick={onClick}>
          {buttonContent}
        </Link>
        {showTooltip && (
          <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded pointer-events-none z-50 whitespace-nowrap">
            {tooltip}
            <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
              <div className="border-4 border-transparent border-t-gray-900"></div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div 
      className="relative inline-block group"
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      <button onClick={onClick} className="p-0 border-0 bg-transparent">
        {buttonContent}
      </button>
      {showTooltip && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded pointer-events-none z-50 whitespace-nowrap">
          {tooltip}
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1">
            <div className="border-4 border-transparent border-t-gray-900"></div>
          </div>
        </div>
      )}
    </div>
  );
};

const CasesTable: React.FC<Props> = ({ cases }) => {
  const deleteCaseMutation = useDeleteCase();

  const handleDelete = async (caseId: string, caseName: string) => {
    if (window.confirm(`Are you sure you want to delete the case "${caseName}"?`)) {
      try {
        await deleteCaseMutation.mutateAsync(caseId);
      } catch (error) {
        alert('Error deleting case. Please try again.');
      }
    }
  };

  return (
    <table className="min-w-full divide-y divide-gray-200">
      <thead className="bg-gray-50">
        <tr>
          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
        </tr>
      </thead>
      <tbody className="bg-white divide-y divide-gray-200">
        {cases.map((c) => (
          <tr key={c.id} className="hover:bg-gray-100">
            <td className="px-6 py-4 whitespace-nowrap">{c.name}</td>
            <td className="px-6 py-4 whitespace-nowrap">
              <div className="flex items-center space-x-2">
                <IconButton
                  tooltip="View"
                  asLink={true}
                  to={`/cases/${c.id}`}
                  icon={
                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  }
                />
                <IconButton
                  tooltip="Edit"
                  asLink={true}
                  to={`/cases/${c.id}/edit`}
                  icon={
                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  }
                />
                <IconButton
                  onClick={() => handleDelete(c.id, c.name)}
                  tooltip="Delete"
                  icon={
                    <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  }
                />
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default CasesTable;
