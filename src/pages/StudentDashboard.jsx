import React, { useEffect, useState } from "react";
import axios from "axios";

const StudentDashboard = () => {
  const [assignments, setAssignments] = useState([]);
  const [answer, setAnswer] = useState("");

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchAssignments();
  }, []);

  const fetchAssignments = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/assignments", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAssignments(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const submitAnswer = async (id) => {
    try {
      await axios.post(
        `http://localhost:5000/api/assignments/${id}/submit`,
        { answer },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Answer submitted!");
      setAnswer("");
      fetchAssignments();
    } catch (err) {
      alert(err.response?.data?.error || "Failed to submit");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    window.location.href = "/";
  };

  return (
    <div className="p-6">
      <div >
        <button type="button" onClick={()=>{logout()}} class="logout-btn">Logout</button>
      </div>


      <h2 className="text-xl font-bold mb-4">Student Dashboard</h2>
      {assignments.length === 0 && <p>No published assignments yet.</p>}

      {assignments.map((a) => (
        <div key={a._id} className="border p-4 mb-3 rounded shadow">
          <h3 className="font-semibold text-lg">{a.title}</h3>
          <p>{a.description}</p>
          <p className="text-sm text-gray-500">Due: {new Date(a.dueDate).toLocaleDateString()}</p>
          <p className="text-sm">Status: {a.status}</p>

          {a.status === "Published" && (
            <div className="mt-2">
              <textarea
                placeholder="Write your answer..."
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                className="w-full border p-2 rounded"
              />
              <button
                style={{ background: "black" }}
                onClick={() => submitAnswer(a._id)}
                className="mt-2 bg-blue-600 text-white px-4 py-2 rounded"
              >
                Submit Answer
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default StudentDashboard;
