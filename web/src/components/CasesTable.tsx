import React from 'react';
import { Case } from '../types/Case';
import { Link } from 'react-router-dom';

interface Props {
  cases: Case[];
}

const CasesTable: React.FC<Props> = ({ cases }) => {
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
            <td className="px-6 py-4 whitespace-nowrap space-x-2">
              <Link to={`/cases/${c.id}`} className="text-blue-600 hover:underline">View</Link>
              <Link to={`/cases/${c.id}/edit`} className="text-green-600 hover:underline">Edit</Link>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default CasesTable;
