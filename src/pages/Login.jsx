import { useState, useContext } from "react";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { setUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    try{
    e.preventDefault();
    const res = await axios.post("http://localhost:5000/api/auth/login", { email, password });
    setUser(res.data);
    localStorage.setItem("token", res.data.token);
    if (res.data.role === "teacher") navigate("/teacher");
    else navigate("/student");
    }catch(err){
      alert(err.response?.data?.error || "Login failed");
    }
  };

  return (
    <div className="flex justify-center items-center h-screen">
      <form className="bg-white p-6 shadow rounded" onSubmit={handleLogin}>
        <h2 className="text-xl mb-4">Login</h2>
        <input required className="border p-2 mb-2 w-full" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input required className="border p-2 mb-2 w-full" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button type="submit" style={{background:"black"}} className="text-white px-4 mt-4 rounded w-3xs">Login</button>
      </form>
    </div>
  );
}