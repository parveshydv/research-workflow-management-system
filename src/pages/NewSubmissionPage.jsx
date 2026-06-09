import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

const initialForm = {
  title: '',
  study_code: '',
  department: '',
  principal_investigator: '',
  summary: '',
  risk_level: 'low'
};

export default function NewSubmissionPage({ setPage }) {
  const { user } = useAuth();
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState('');

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');

    const { data, error } = await supabase
      .from('submissions')
      .insert({
        ...form,
        created_by: user.id
      })
      .select()
      .single();

    if (error) {
      setMessage(error.message);
      return;
    }

    await supabase.from('approval_events').insert({
      submission_id: data.id,
      actor_id: user.id,
      action: 'created',
      comments: 'Submission draft created.'
    });

    setForm(initialForm);
    setPage('submissions');
  }

  return (
    <section>
      <h2>New Research Submission</h2>

      <form className="form-card" onSubmit={handleSubmit}>
        <label>
          Project Title
          <input value={form.title} onChange={(e) => updateField('title', e.target.value)} required />
        </label>

        <label>
          Study Code
          <input value={form.study_code} onChange={(e) => updateField('study_code', e.target.value)} placeholder="RSH-2026-001" required />
        </label>

        <label>
          Department
          <input value={form.department} onChange={(e) => updateField('department', e.target.value)} required />
        </label>

        <label>
          Principal Investigator
          <input value={form.principal_investigator} onChange={(e) => updateField('principal_investigator', e.target.value)} required />
        </label>

        <label>
          Risk Level
          <select value={form.risk_level} onChange={(e) => updateField('risk_level', e.target.value)}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </label>

        <label>
          Summary
          <textarea value={form.summary} onChange={(e) => updateField('summary', e.target.value)} required rows={6} />
        </label>

        <button className="primary" type="submit">Save Draft</button>
        {message && <p className="notice error">{message}</p>}
      </form>
    </section>
  );
}
