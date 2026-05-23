import { useState } from "react";
import API from "../services/api";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";

function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPass, setShowPass] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

 const handleSubmit = async (e) => {
  e.preventDefault();

  console.log("Login submitted:", form);

  try {
    const res = await API.post("/auth/login", form);
    localStorage.setItem("token", res.data.token);
    localStorage.setItem("role", res.data.role);
    navigate("/dashboard");
  } catch (err) {
    alert(err.response?.data?.message || "Login failed");
  }
};

  return (
    <div className="min-h-screen flex animated-bg text-white">

      {/* LEFT PANEL */}
      <div className="hidden md:flex w-1/2 items-center justify-center bg-black/40 backdrop-blur-xl">
        <div className="text-center px-10">
          <h1 className="text-5xl font-bold text-purple-500 mb-4">
            Blockchain
          </h1>
          <p className="text-gray-400 text-lg">
            Tamper-Proof Logging Framework
          </p>
          <div className="mt-10 text-sm text-gray-500">
            Secure • Decentralized • Verifiable
          </div>
        </div>
      </div>

      {/* LOGIN CARD */}
      <div className="flex w-full md:w-1/2 items-center justify-center px-6">
        <div className="bg-white/10 backdrop-blur-2xl p-10 rounded-3xl shadow-2xl w-full max-w-md border border-white/20 transition hover:scale-[1.02] duration-300">

          <h2 className="text-3xl font-semibold mb-8 text-center">
            Secure Login
          </h2>

         <form
  onSubmit={handleSubmit}
  className="space-y-6"
>

  <input
    type="email"
    name="email"
    placeholder="Email Address"
    value={form.email}
    onChange={handleChange}
    required
    className="w-full px-4 py-3 rounded-xl bg-white/10 border border-gray-600 focus:border-purple-500 outline-none transition"
  />

  <div className="relative">
    <input
      type={showPass ? "text" : "password"}
      name="password"
      placeholder="Password"
      value={form.password}
      onChange={handleChange}
      required
      className="w-full px-4 py-3 rounded-xl bg-white/10 border border-gray-600 focus:border-purple-500 outline-none transition"
    />

    <div
      onClick={() => setShowPass(!showPass)}
      className="absolute right-4 top-3 cursor-pointer text-gray-400"
    >
      {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
    </div>
  </div>

  <button
    type="submit"
    className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-90 transition font-semibold"
  >
    Login
  </button>

</form>

          <p
            onClick={() => navigate("/register")}
            className="text-center text-sm text-gray-400 mt-6 cursor-pointer hover:text-white transition"
          >
            Don’t have an account? Create one
          </p>

        </div>
      </div>
    </div>
  );
}

export default Login;