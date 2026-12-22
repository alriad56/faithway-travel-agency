
import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { FaGoogle } from "react-icons/fa";

const Login = () => {
  const { googleSignIn, emailSignIn } = useContext(AuthContext);

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Email and Password Login
  const handleEmailLogin = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      await emailSignIn(email, password);

      navigate("/");

    } catch (error) {
      setError(error.message);

    } finally {
      setLoading(false);
    }
  };

  // Google Login
  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      setError("");

      await googleSignIn();

      navigate("/");

    } catch (error) {
      setError(error.message);

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4 py-10">

      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">

        <h1 className="text-3xl font-bold text-center mb-3">
          Welcome Back!
        </h1>

        <p className="text-gray-500 text-center mb-8">
          Sign in to continue your journey.
        </p>

        <form onSubmit={handleEmailLogin} className="space-y-4">

          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full border border-gray-300 rounded-lg p-3"
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full border border-gray-300 rounded-lg p-3"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#12304A] text-white py-3 rounded-lg font-semibold hover:bg-[#1b4565] disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Login"}
          </button>

        </form>

        <div className="flex items-center gap-3 my-6">
          <div className="flex-1 border-t"></div>
          <span className="text-gray-400 text-sm">OR</span>
          <div className="flex-1 border-t"></div>
        </div>

        <button
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full border border-gray-300 rounded-lg py-3 font-semibold hover:bg-gray-100 disabled:opacity-50 flex items-center justify-center gap-3"
        >
          <FaGoogle className="text-red-500 text-lg" />
          Continue with Google
        </button>

        {error && (
          <p className="text-red-500 mt-4 text-sm text-center">
            {error}
          </p>
        )}

        <p className="text-center mt-6 text-gray-600">
          Don't have an account?{" "}
          <Link
            to="/register"
            className="text-[#FF795B] font-semibold"
          >
            Register
          </Link>
        </p>

      </div>
    </div>
  );
};

export default Login;
