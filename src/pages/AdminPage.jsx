import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export default function AdminPage() {
  const [profiles, setProfiles] = useState([]);
  const [message, setMessage] = useState('');

  async function loadProfiles() {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      setMessage(error.message);
      return;
    }

    setProfiles(data);
  }

  useEffect(() => {
    loadProfiles();
  }, []);

  async function updateRole(id, role) {
    const { error } = await supabase
      .from('profiles')
      .update({ role })
      .eq('id', id);

    if (error) {
      setMessage(error.message);
      return;
    }

    await loadProfiles();
  }

  return (
    <section>
      <h2>Admin Panel</h2>
      <p className="muted">Manage user roles for workflow access.</p>
      {message && <p className="notice error">{message}</p>}

      <div className="table">
        <div className="table-row table-head">
          <span>Name</span>
          <span>Email</span>
          <span>Current Role</span>
          <span>Change Role</span>
        </div>

        {profiles.map((profile) => (
          <div className="table-row" key={profile.id}>
            <span>{profile.full_name || '-'}</span>
            <span>{profile.email}</span>
            <span>{profile.role}</span>
            <span>
              <select value={profile.role} onChange={(e) => updateRole(profile.id, e.target.value)}>
                <option value="researcher">Researcher</option>
                <option value="reviewer">Reviewer</option>
                <option value="admin">Admin</option>
              </select>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
