import "./Navbar.css";
import { useNavigate } from "react-router-dom";
import { getUser, logout } from "../utils/auth";

function Navbar() {
  const navigate = useNavigate();
  const user = getUser();

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  return (
    <div className="navbar">
      <div>
        <h2>FinOps Dashboard</h2>
        <p>Cloud Cost & Server Metrics Aggregator</p>
      </div>

      <div className="profile">
        <img
          src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || "Admin")}`}
          alt="profile"
        />

        <div>
          <h4>{user?.name || "Administrator"}</h4>
          <span>{user?.role || "User"}</span>
        </div>

        <button className="logout-btn" onClick={handleLogout}>Logout</button>
      </div>
    </div>
  );
}

export default Navbar;
