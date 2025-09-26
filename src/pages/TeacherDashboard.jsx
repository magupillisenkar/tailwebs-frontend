import React, { useEffect, useState } from "react";
import axios from "axios";

const TeacherDashboard = () => {
  const [assignments, setAssignments] = useState([]);
  const [newAssignment, setNewAssignment] = useState({
    title: "",
    description: "",
    dueDate: "",
  });
  const [submissions, setSubmissions] = useState([]);
  const [viewing, setViewing] = useState(null);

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

  const createAssignment = async () => {
    try {
      await axios.post("http://localhost:5000/api/assignments", newAssignment, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNewAssignment({ title: "", description: "", dueDate: "" });
      fetchAssignments();
    } catch (err) {
      alert(err.response?.data?.error || "Error creating assignment");
    }
  };

  const publishAssignment = async (id) => {
    try {
      await axios.post(
        `http://localhost:5000/api/assignments/${id}/publish`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchAssignments();
    } catch (err) {
      alert(err.response?.data?.error || "Error creating assignment");
    }
  };

  const deleteAssignment = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/assignments/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchAssignments();
    } catch (err) {
      alert(err.response?.data?.error || "Error creating assignment");
    }
  };

  const viewSubmissions = async (id) => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/assignments/${id}/submissions`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setViewing(id);
      setSubmissions(res.data.submissions);
    } catch (err) {
      alert(err.response?.data?.error || "Error creating assignment");
    }
  };

  const markReviewed = async (assignmentId, subId) => {
    try {
      await axios.post(
        `http://localhost:5000/api/assignments/${assignmentId}/submissions/${subId}/review`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      viewSubmissions(assignmentId);
      fetchAssignments();
    } catch (err) {
      alert(err.response?.data?.error || "Error creating assignment");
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
      <h2 className="text-xl font-bold mb-4">Teacher Dashboard</h2>

      {/* New assignment form */}
      <div className="border p-4 mb-6 rounded ">
          <h3 className="font-semibold">Create Assignment</h3>
        <div className="flex ">
          <input
            type="text"
            placeholder="Title"
            value={newAssignment.title}
            onChange={(e) => setNewAssignment({ ...newAssignment, title: e.target.value })}
            className="block border p-2 mb-2 w-full"
          />

          <input
            type="date"
            value={newAssignment.dueDate}
            onChange={(e) => setNewAssignment({ ...newAssignment, dueDate: e.target.value })}
            className="block border p-2 mb-2 w-full"
          />

        </div>
        <div>
          <textarea
            placeholder="Description"
            value={newAssignment.description}
            onChange={(e) => setNewAssignment({ ...newAssignment, description: e.target.value })}
            className="block border p-2 mb-2 w-full"
          />
        </div>
        <div>
          <button
            onClick={createAssignment}
            style={{ background: "black" }}
            className="bg-green-600 text-white px-4 py-2 rounded"
          >
            Add Assignment
          </button>
        </div>
      </div>

      {/* List of assignments */}
      {assignments.map((a) => (
        <div key={a._id} className="border p-4 mb-3 rounded shadow flex justify-between items-center">
          <h3 className="font-semibold text-lg">{a.title}</h3>
          <p>{a.description}</p>
          <p className="text-sm text-gray-500">Due: {new Date(a.dueDate).toLocaleDateString()}</p>
          <p className="text-sm">Status: {a.status}</p>

          {a.status === "Draft" && (
            <>
              <button
                onClick={() => publishAssignment(a._id)}
                style={{ background: "green" }}
                className="bg-blue-600 text-white px-3 py-1 mr-2 rounded"
              >
                Publish
              </button>
              <button
                style={{ background: "red" }}
                onClick={() => deleteAssignment(a._id)}
                className="bg-red-600 text-white px-3 py-1 rounded"
              >
                Delete
              </button>
            </>
          )}

          {a.status !== "Draft" && (
            <button
              onClick={() => viewSubmissions(a._id)}
              style={{ background: "black" }}
              className="bg-purple-600 text-white px-3 py-1 rounded"
            >
              View Submissions
            </button>
          )}
        </div>
      ))}

      {/* Submissions panel */}
      {viewing && (
        <div className="mt-6 border p-4 rounded">
          <h3 className="font-semibold">Submissions</h3>
          {submissions.length === 0 && <p>No submissions yet.</p>}
          {submissions.map((s) => (
            <div key={s.id} className="border p-2 mb-2 rounded">
              <p>
                <strong>{s.studentName}</strong> ({s.studentEmail})
              </p>
              <p>Answer: {s.answer}</p>
              <p className="text-sm text-gray-500">
                Submitted at: {new Date(s.submittedAt).toLocaleString()}
              </p>
              <p>Status: {s.reviewed ? "Reviewed" : "Pending"}</p>
              {!s.reviewed && (
                <button
                  onClick={() => markReviewed(viewing, s.id)}
                  style={{ background: "black" }}
                  className="bg-green-600 text-white px-3 py-1 mt-1 rounded"
                >
                  Mark Reviewed
                </button>
              )}
            </div>
          ))}
          <button
            onClick={() => setViewing(null)}
            style={{ background: "red" }}
            className="mt-2 bg-gray-500 text-white px-4 py-1 rounded"
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
};

export default TeacherDashboard;
