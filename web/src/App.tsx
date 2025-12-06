import { Routes, Route, Navigate } from 'react-router-dom';
import CasesList from './pages/CasesList';
import CaseDetail from './pages/CaseDetail';
import CaseForm from './pages/CaseForm';
import './App.css';

function App() {
  return (
    <div className="container mx-auto p-4">
      <Routes>
        <Route path="/" element={<Navigate to="/cases" replace />} />
        <Route path="/cases" element={<CasesList />} />
        <Route path="/cases/new" element={<CaseForm />} />
        <Route path="/cases/:id" element={<CaseDetail />} />
        <Route path="/cases/:id/edit" element={<CaseForm editMode />} />
      </Routes>
    </div>
  );
}

export default App;
