import React from 'react';
import { useNavigate } from 'react-router-dom';
import CasesTable from '../components/CasesTable';
import { useCases } from '../hooks/caseHooks';

const CasesList: React.FC = () => {
  const navigate = useNavigate();
  const { data: cases, isLoading, error } = useCases();

  if (isLoading) return <p>Carregando...</p>;
  if (error) return null;

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Cases</h1>
        <button
          className="px-4 py-2 bg-blue-600 text-white rounded"
          onClick={() => navigate('/cases/new')}
        >
          Novo Case
        </button>
      </div>
      <CasesTable cases={cases ?? []} />
    </div>
  );
};

export default CasesList;
