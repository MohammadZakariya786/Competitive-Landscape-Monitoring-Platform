import React, { useContext } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Competitors from './pages/Competitors';
import Updates from './pages/Updates';
import Navbar from './components/Navbar';
import { AuthContext } from './context/AuthContext';
import CompetitorCompare from './pages/CompetitorCompare';
import Alerts from './pages/Alerts';
import Insights from './pages/Insights';
import ComparisonDashboard from './pages/ComparisonDashboard';

export default function App() {
  const { token } = useContext(AuthContext);

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container mx-auto px-4 pb-6 pt-20">
        <Routes>

          {/* Public Route */}
          <Route path="/" element={<Home />} />

          {/* Auth Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={token ? <Dashboard /> : <Navigate to="/login" />} />
          <Route path="/competitors" element={token ? <Competitors /> : <Navigate to="/login" />} />
          <Route path="/updates" element={token ? <Updates /> : <Navigate to="/login" />} />
          <Route path="/insights" element={token ? <Insights /> : <Navigate to="/login" />} />
          <Route path="/alerts" element={token ? <Alerts /> : <Navigate to="/login" />} />
          <Route path="/comparedashboard" element={token ? <ComparisonDashboard /> : <Navigate to="/login" />} />

          {/* Default */}
          <Route path="*" element={<Navigate to="/" />} />

        </Routes>
      </div>
    </div>
  );
}




//Backup
// import React, { useContext } from 'react';
// import { Routes, Route, Navigate } from 'react-router-dom';
// import Login from './pages/Login';
// import Dashboard from './pages/Dashboard';
// import Competitors from './pages/Competitors';
// import Updates from './pages/Updates';
// import Navbar from './components/Navbar';
// import { AuthContext } from './context/AuthContext';
// import CompetitorCompare from './pages/CompetitorCompare';
// import Alerts from './pages/Alerts';
// import Insights from './pages/Insights';
// import ComparisonDashboard from './pages/ComparisonDashboard';

// export default function App() {
//   const { token } = useContext(AuthContext);

//   return (
//     <div className="min-h-screen">
//       {token && <Navbar />}
//       <div className="container mx-auto px-4 py-6">
//         <Routes>
//           <Route path="/login" element={<Login />} />
//           <Route path="/" element={token ? <Dashboard /> : <Navigate to="/login" />} />
//           <Route path="/competitors" element={token ? <Competitors /> : <Navigate to="/login" />} />
//           <Route path="/updates" element={token ? <Updates /> : <Navigate to="/login" />} />
//           <Route path="*" element={<Navigate to={token ? '/' : '/login'} />} />
//           <Route path="/insights" element={token ? <Insights /> : <Navigate to="/login" />} />
//           <Route path="/alerts" element={token ? <Alerts /> : <Navigate to="/login" />} />
//           <Route path="/comparedashboard" element={token ? <ComparisonDashboard /> : <Navigate to="/login" />} />
//         </Routes>
//       </div>
//     </div>
//   );
// }
