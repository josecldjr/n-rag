import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useCase, useCreateCase, useUpdateCase } from '../hooks/caseHooks';

interface Props {
  editMode?: boolean;
}

const CaseForm: React.FC<Props> = ({ editMode = false }) => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { data: caseData } = useCase(editMode ? id : undefined);

  const [name, setName] = useState('');

  useEffect(() => {
    if (editMode && caseData) {
      setName(caseData.name);
    }
  }, [editMode, caseData]);

  const createMutation = useCreateCase();
  const updateMutation = useUpdateCase();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (editMode && id) {
      await updateMutation.mutateAsync({ id, data: { name } });
      navigate(`/cases/${id}`);
    } else {
      const novo = await createMutation.mutateAsync({ name });
      navigate(`/cases/${novo.id}`);
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <h1 className="text-2xl font-bold mb-4">{editMode ? 'Editar Case' : 'Novo Case'}</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block mb-1 font-medium">Nome</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border rounded px-3 py-2"
            required
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 bg-green-600 text-white rounded"
          disabled={createMutation.isPending || updateMutation.isPending}
        >
          {editMode ? 'Salvar' : 'Criar'}
        </button>
      </form>
    </div>
  );
};

export default CaseForm;
