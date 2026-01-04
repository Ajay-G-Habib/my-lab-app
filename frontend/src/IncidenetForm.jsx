import { useState } from 'react';

const IncidentForm = ({ onCreated }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const payload = {
      title: e.target.title.value,
      amrNumber: e.target['amr-number'].value,
      priority: e.target.priority.value,
      // backend also enforces OPEN by default, but send it explicitly
      status: 'OPEN',
    };

    try {
      const res = await fetch('http://localhost:4000/incidents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to create incident');
      }

      await res.json();
      e.target.reset();
      if (onCreated) onCreated();
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>Create Incident</h2>
      <form onSubmit={handleSubmit}>
        <label>
          Title:
          <input type="text" name="title" required />
        </label>
        <br />
        <label>
          AMR Number:
          <input type="text" name="amr-number" required placeholder="AMR-01" />
        </label>
        <br />
        <label>
          Priority:
          <select name="priority" defaultValue="Low">
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
        </label>
        <br />
        <label>
          Status:
          <input type="text" name="status" value="OPEN" disabled />
        </label>
        <br />
        <button type="submit" disabled={loading}>{loading ? 'Creating...' : 'Create'}</button>
        {error && <div style={{ color: 'red' }}>{error}</div>}
      </form>
    </div>
  );
};

export default IncidentForm;