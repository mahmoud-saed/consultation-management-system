import { useEffect, useState } from 'react';
import { getPatients, createPatient } from '../api/client';

const EMPTY_FORM = { full_name: '', date_of_birth: '', email: '' };

export default function Patients() {
  const [patients, setPatients] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const load = () => getPatients().then((r) => setPatients(r.data));

  useEffect(() => { load(); }, []);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      await createPatient(form);
      setForm(EMPTY_FORM);
      setShowForm(false);
      load();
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

  return (
    <div className="page">
      <div className="toolbar">
        <h1>Patients</h1>
        <button className="btn btn-primary" onClick={() => setShowForm((v) => !v)}>
          {showForm ? 'Cancel' : '+ Add Patient'}
        </button>
      </div>

      {showForm && (
        <div className="card">
          <form onSubmit={handleSubmit}>
            {errors.non_field_errors && (
              <div className="error-banner">{errors.non_field_errors.join(', ')}</div>
            )}
            <div className="form-group">
              <label htmlFor="full_name">Full Name</label>
              <input
                id="full_name"
                name="full_name"
                value={form.full_name}
                onChange={handleChange}
                required
              />
              {errors.full_name && <p className="field-error">{errors.full_name.join(', ')}</p>}
            </div>
            <div className="form-group">
              <label htmlFor="date_of_birth">Date of Birth</label>
              <input
                id="date_of_birth"
                name="date_of_birth"
                type="date"
                value={form.date_of_birth}
                onChange={handleChange}
                required
              />
              {errors.date_of_birth && <p className="field-error">{errors.date_of_birth.join(', ')}</p>}
            </div>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                required
              />
              {errors.email && <p className="field-error">{errors.email.join(', ')}</p>}
            </div>
            <button className="btn btn-primary" type="submit" disabled={saving}>
              {saving && <span className="spinner" />} Save Patient
            </button>
          </form>
        </div>
      )}

      {patients.length === 0 ? (
        <p className="empty-state">No patients yet. Add one above.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Full Name</th>
              <th>Date of Birth</th>
              <th>Email</th>
            </tr>
          </thead>
          <tbody>
            {patients.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.full_name}</td>
                <td>{p.date_of_birth}</td>
                <td>{p.email}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
