import { useState } from 'react';
import './App.css';
import IncidentForm from './IncidenetForm';
import IncidentList from './IncidentList';


function App() {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="App" style={{ maxWidth: 900, margin: '0 auto', padding: 20 }}>
      <h1>AMR Incident Board</h1>
      <IncidentForm onCreated={() => setRefreshKey(k => k + 1)} />
      <hr />
      <IncidentList key={refreshKey} />
    </div>
  );
}

export default App;
