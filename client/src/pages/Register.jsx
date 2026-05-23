import { useState } from "react";
import API from "../services/api";
import { useNavigate } from "react-router-dom";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
  username: "",
  email: "",
  password: "",
  role: "analyst"
});

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post("/auth/register", form);
      navigate("/");
    } catch (err) {
      alert(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-gray-900 via-black to-gray-800 text-white">
      <div className="flex w-full items-center justify-center px-6">
        <div className="bg-white/10 backdrop-blur-xl p-10 rounded-2xl shadow-2xl w-full max-w-md border border-white/20">

          <h2 className="text-2xl font-semibold mb-6 text-center">
            Create Account
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">

            <input
              name="username"
              placeholder="Username"
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-lg bg-white/10 border border-gray-600 focus:border-purple-500 outline-none transition"
            />

            <input
              name="email"
              placeholder="Email"
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-lg bg-white/10 border border-gray-600 focus:border-purple-500 outline-none transition"
            />

            <input
              type="password"
              name="password"
              placeholder="Password"
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-lg bg-white/10 border border-gray-600 focus:border-purple-500 outline-none transition"
            />

            {/* 🔥 ROLE SELECT */}
            <select
              name="role"
              value={form.role}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-lg bg-white/10 border border-gray-600 focus:border-purple-500 outline-none transition"
            >
              <option value="analyst">Analyst</option>
              <option value="admin">Admin</option>
              <option value="auditor">Auditor</option>
            </select>

            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-gradient-to-r from-green-500 to-emerald-600 hover:opacity-90 transition font-semibold"
            >
              Register
            </button>
          </form>

          <p
            onClick={() => navigate("/")}
            className="text-center text-sm text-gray-400 mt-6 cursor-pointer hover:text-white transition"
          >
            Already have an account? Login
          </p>

        </div>
      </div>
    </div>
  );
}

export default Register;