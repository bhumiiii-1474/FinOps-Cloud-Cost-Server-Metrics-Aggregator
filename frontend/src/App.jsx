import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Servers from "./pages/Servers";
import Costs from "./pages/Costs";
import Reports from "./pages/Reports";
import Recommendations from "./pages/Recommendations";
import ProtectedRoute from "./components/ProtectedRoute";

const secure = (page) => <ProtectedRoute>{page}</ProtectedRoute>;

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/dashboard" element={secure(<Dashboard />)} />
        <Route path="/servers" element={secure(<Servers />)} />
        <Route path="/costs" element={secure(<Costs />)} />
        <Route path="/recommendations" element={secure(<Recommendations />)} />
        <Route path="/reports" element={secure(<Reports />)} />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
