import React from 'react';
import { useParams } from 'react-router-dom';
import { useCase } from '../hooks/caseHooks';

const CaseDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { data: caseData, isLoading, error } = useCase(id);

  if (isLoading) return <p>Carregando...</p>;
  if (error) return null;
  if (!caseData) return null;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-4">{caseData.name}</h1>
      {/* Placeholder do gráfico */}
      <div className="h-64 bg-slate-200 flex items-center justify-center rounded">
        <span className="text-gray-500">Gráfico (placeholder)</span>
      </div>
    </div>
  );
};

export default CaseDetail;
