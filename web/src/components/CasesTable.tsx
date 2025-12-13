import React, { useState } from 'react';
import { Case } from '../types/Case';
import { Link } from 'react-router-dom';
import { useDeleteCase } from '../hooks/caseHooks';
import { ViewIcon, EditIcon, DeleteIcon } from './icons';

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
                  icon={<ViewIcon />}
                />
                <IconButton
                  tooltip="Edit"
                  asLink={true}
                  to={`/cases/${c.id}/edit`}
                  icon={<EditIcon />}
                />
                <IconButton
                  onClick={() => handleDelete(c.id, c.name)}
                  tooltip="Delete"
                  icon={<DeleteIcon className="w-5 h-5 text-red-600" />}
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
