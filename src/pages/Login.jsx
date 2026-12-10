
import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { FaGoogle } from "react-icons/fa";
const Login = () => {
  const { googleSignIn } = useContext(AuthContext);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

 
  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      setError("");
  
      await googleSignIn();
  
      navigate("/");
  
    } catch (error) {
      setError(error.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };
  

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md text-center">

        <h1 className="text-3xl font-bold mb-3">
          Welcome to FaithWay Travel Agency
         
        </h1>

        <p className="text-gray-500 mb-8 flex items-center justify-center gap-2">
  Sign in to continue your journey.
 
</p>

<button
  onClick={handleGoogleLogin}
  disabled={loading}
  className="w-full border border-gray-300 rounded-lg py-3 font-semibold hover:bg-gray-100 disabled:opacity-50 flex items-center justify-center gap-3"
>
  {loading ? "Signing in..." : "Continue with Google"}
  {!loading && <FaGoogle className="text-red-500 text-lg" />}
</button>

        {error && (
          <p className="text-red-500 mt-4 text-sm">
            {error}
          </p>
        )}

      </div>
    </div>
  );
};

export default Login;
