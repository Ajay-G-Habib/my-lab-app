import { useEffect, useState } from 'react';

const statusColors = {
  OPEN: 'orange',
  IN_PROGRESS: 'blue',
  RESOLVED: 'green',
};

const IncidentList = () => {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // filters
  const [statusFilter, setStatusFilter] = useState(''); // '' means all
  const [amrFilter, setAmrFilter] = useState('');

  const fetchIncidents = async (opts = {}) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      const status = opts.status !== undefined ? opts.status : statusFilter;
      const amr = opts.amr !== undefined ? opts.amr : amrFilter;
      if (status) params.append('status', status);
      if (amr) params.append('amrNumber', amr);

      const url = 'http://localhost:4000/incidents' + (params.toString() ? `?${params.toString()}` : '');
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to load incidents');
      const data = await res.json();
      setIncidents(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchIncidents(); }, []);

  const applyFilters = () => fetchIncidents({ status: statusFilter, amr: amrFilter });
  const clearFilters = () => { setStatusFilter(''); setAmrFilter(''); fetchIncidents({ status: '', amr: '' }); };

  const advanceStatus = async (incident) => {
    let nextStatus = null;
    if (incident.status === 'OPEN') nextStatus = 'IN_PROGRESS';
    else if (incident.status === 'IN_PROGRESS') nextStatus = 'RESOLVED';
    else return;

    // If finalizing, prompt for RCA
    let rca = undefined;
    if (nextStatus === 'RESOLVED') {
      rca = prompt('Provide RCA (required)');
      if (!rca || rca.trim() === '') {
        alert('RCA is required to resolve an incident');
        return;
      }
    }

    try {
      const res = await fetch(`http://localhost:4000/incidents/${incident.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus, rca }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to update status');
      }
      await fetchIncidents();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div>Loading incidents...</div>;
  if (error) return <div style={{ color: 'red' }}>Error: {error}</div>;

  return (
    <div>
      <h2>Incidents</h2>

      <div style={{ marginBottom: 12, display: 'flex', gap: 8, alignItems: 'center' }}>
        <label>
          Status:
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All</option>
            <option value="OPEN">OPEN</option>
            <option value="IN_PROGRESS">IN_PROGRESS</option>
            <option value="RESOLVED">RESOLVED</option>
          </select>
        </label>
        <label>
          AMR #:
          <input placeholder="AMR-01" value={amrFilter} onChange={(e) => setAmrFilter(e.target.value)} />
        </label>
        <button onClick={applyFilters}>Apply</button>
        <button onClick={clearFilters}>Clear</button>
        {(statusFilter || amrFilter) && <div style={{ marginLeft: 12 }}>Active filters: {statusFilter || 'any'} {amrFilter ? `, ${amrFilter}` : ''}</div>}
      </div>

      {incidents.length === 0 && <div>No incidents yet</div>}
      <ul>
        {incidents.map((inc) => (
          <li key={inc.id} style={{ padding: 8, borderBottom: '1px solid #eee' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <strong>{inc.title}</strong> — <em>{inc.amrNumber}</em>
                <div>Priority: {inc.priority}</div>
                <div>Created: {new Date(inc.createdAt).toLocaleString()}</div>
                {inc.rca && <div>RCA: {inc.rca}</div>}
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ color: statusColors[inc.status] || 'black', fontWeight: 'bold' }}>{inc.status}</div>
                <div style={{ marginTop: 8 }}>
                  {(inc.status === 'OPEN' || inc.status === 'IN_PROGRESS') && (
                    <button onClick={() => advanceStatus(inc)}>{inc.status === 'OPEN' ? 'Start' : 'Resolve'}</button>
                  )}
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default IncidentList;