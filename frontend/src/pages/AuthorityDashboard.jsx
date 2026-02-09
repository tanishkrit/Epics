import React, { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import AuthContext from '../context/AuthContext';

const AuthorityDashboard = () => {
  const { user } = useContext(AuthContext);
  const [complaints, setComplaints] = useState([]);

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      const response = await api.get('complaints/');
      setComplaints(response.data);
    } catch (error) {
      console.error("Error fetching complaints", error);
    }
  };

  const updateStatus = async (id, newStatus) => {
    try {
      await api.patch(`complaints/${id}/`, { status: newStatus });
      fetchComplaints();
    } catch (error) {
      console.error("Error updating status", error);
    }
  };

  return (
    <div className="dashboard-container">
      <h1>Authority Dashboard</h1>
      <div className="profile-info">
        <p>Welcome, {user.username}</p>
      </div>

      <div className="complaints-list">
        <h3>Complaints in your Block</h3>
        {complaints.length === 0 ? <p>No complaints found.</p> : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Student</th>
                <th>Room</th>
                <th>Title</th>
                <th>Category</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {complaints.map(complaint => (
                <tr key={complaint.id}>
                  <td>{complaint.id}</td>
                  <td>{complaint.student?.username}</td>
                  <td>{complaint.student?.student_profile?.room_no || 'N/A'}</td>
                  <td>{complaint.title}</td>
                  <td>{complaint.category}</td>
                  <td>{complaint.priority}</td>
                  <td>{complaint.status}</td>
                  <td>
                    <select
                      value={complaint.status}
                      onChange={(e) => updateStatus(complaint.id, e.target.value)}
                    >
                      <option value="PENDING">Pending</option>
                      <option value="IN_ACTION">In Action</option>
                      <option value="RESOLVED">Resolved</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AuthorityDashboard;
