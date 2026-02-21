import { useEffect, useState } from 'react';
import {
  getConsultations,
  createConsultation,
  getPatients,
  generateSummary,
} from '../api/client';
import AISummary from '../components/AISummary';

const EMPTY_FORM = { patient: '', symptoms: '', diagnosis: '' };

export default function Consultations() {
  const [consultations, setConsultations] = useState([]);
  const [patients, setPatients] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [filterPatient, setFilterPatient] = useState('');
  const [generatingId, setGeneratingId] = useState(null);
  const [expandedId, setExpandedId] = useState(null);

  const loadConsultations = () =>
    getConsultations(filterPatient || null).then((r) =>
      setConsultations(r.data),
    );

  const loadPatients = () =>
    getPatients().then((r) => setPatients(r.data));

  useEffect(() => { loadPatients(); }, []);
  useEffect(() => { loadConsultations(); }, [filterPatient]);

  const patientName = (id) =>
    patients.find((p) => p.id === id)?.full_name ?? `Patient #${id}`;

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      await createConsultation({
        ...form,
        patient: Number(form.patient),
      });
      setForm(EMPTY_FORM);
      setShowForm(false);
      loadConsultations();
    } catch (err) {
      if (err.response?.status === 400) {
        setErrors(err.response.data);
      } else {
        setErrors({ non_field_errors: ['Something went wrong. Please try again.'] });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateSummary = async (id) => {
    setGeneratingId(id);
    try {
      const { data } = await generateSummary(id);
      setConsultations((prev) =>
        prev.map((c) => (c.id === id ? data : c)),
      );
      setExpandedId(id);
    } catch {
      alert('Failed to generate summary. Please try again.');
    } finally {
      setGeneratingId(null);
    }
  };

  return (
    <div className="page">
      <div className="toolbar">
        <h1>Consultations</h1>
        <button className="btn btn-primary" onClick={() => setShowForm((v) => !v)}>
          {showForm ? 'Cancel' : '+ Add Consultation'}
        </button>
      </div>

      {showForm && (
        <div className="card">
          <form onSubmit={handleSubmit}>
            {errors.non_field_errors && (
              <div className="error-banner">{errors.non_field_errors.join(', ')}</div>
            )}
            <div className="form-group">
              <label htmlFor="patient">Patient</label>
              <select
                id="patient"
                name="patient"
                value={form.patient}
                onChange={handleChange}
                required
              >
                <option value="">-- Select patient --</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.full_name}
                  </option>
                ))}
              </select>
              {errors.patient && <p className="field-error">{errors.patient.join(', ')}</p>}
            </div>
            <div className="form-group">
              <label htmlFor="symptoms">Symptoms</label>
              <textarea
                id="symptoms"
                name="symptoms"
                value={form.symptoms}
                onChange={handleChange}
                required
              />
              {errors.symptoms && <p className="field-error">{errors.symptoms.join(', ')}</p>}
            </div>
            <div className="form-group">
              <label htmlFor="diagnosis">Diagnosis (optional)</label>
              <textarea
                id="diagnosis"
                name="diagnosis"
                value={form.diagnosis}
                onChange={handleChange}
              />
              {errors.diagnosis && <p className="field-error">{errors.diagnosis.join(', ')}</p>}
            </div>
            <button className="btn btn-primary" type="submit" disabled={saving}>
              {saving && <span className="spinner" />} Save Consultation
            </button>
          </form>
        </div>
      )}

      <div className="filter-bar">
        <label htmlFor="filter-patient">Filter by patient:</label>
        <select
          id="filter-patient"
          value={filterPatient}
          onChange={(e) => setFilterPatient(e.target.value)}
        >
          <option value="">All patients</option>
          {patients.map((p) => (
            <option key={p.id} value={p.id}>
              {p.full_name}
            </option>
          ))}
        </select>
      </div>

      {consultations.length === 0 ? (
        <p className="empty-state">No consultations found.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Patient</th>
              <th>Symptoms</th>
              <th>Diagnosis</th>
              <th>Created</th>
              <th>AI Summary</th>
            </tr>
          </thead>
          <tbody>
            {consultations.map((c) => (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td>{patientName(c.patient)}</td>
                <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {c.symptoms}
                </td>
                <td>{c.diagnosis || '—'}</td>
                <td>{new Date(c.created_at).toLocaleString()}</td>
                <td>
                  {c.ai_summary ? (
                    <>
                      <button
                        className="btn btn-sm btn-success"
                        onClick={() =>
                          setExpandedId(expandedId === c.id ? null : c.id)
                        }
                      >
                        {expandedId === c.id ? 'Hide' : 'View'} Summary
                      </button>
                      <button
                        className="btn btn-sm btn-primary"
                        style={{ marginLeft: 4 }}
                        disabled={generatingId === c.id}
                        onClick={() => handleGenerateSummary(c.id)}
                      >
                        {generatingId === c.id ? (
                          <><span className="spinner" /> Regenerating...</>
                        ) : (
                          'Regenerate'
                        )}
                      </button>
                    </>
                  ) : (
                    <button
                      className="btn btn-sm btn-primary"
                      disabled={generatingId === c.id}
                      onClick={() => handleGenerateSummary(c.id)}
                    >
                      {generatingId === c.id ? (
                        <><span className="spinner" /> Generating...</>
                      ) : (
                        'Generate'
                      )}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
          {expandedId && (
            <tfoot>
              <tr>
                <td colSpan={6}>
                  <AISummary
                    raw={consultations.find((c) => c.id === expandedId)?.ai_summary}
                  />
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      )}
    </div>
  );
}
