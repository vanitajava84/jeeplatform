import { useState } from "react"

function Register({ onLoginClick }: { onLoginClick: () => void }) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [confirmPassword, setConfirmPassword] = useState("")

const handleRegister = async (event: React.FormEvent) => {
    event.preventDefault()

    if (!email.trim() || !password.trim()) {
      alert("Please enter your email and password")
      return
    }
if (password.length < 8) {
  alert("Password must be at least 8 characters long")
  return
}
if (password !== confirmPassword) {
  alert("Passwords do not match")
  return
}

  try {
    const response = await fetch("http://localhost:8081/api/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: email,
        password: password,
      }),
    })

    if (!response.ok) {
      alert("Registration failed. This email may already be registered.")
      return
    }

    alert("Registration successful! Please log in.")
    console.log("Registration successful:", email)
    onLoginClick()
  } catch (error) {
    alert("Could not connect to the server. Please try again.")
  }
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>Create Account</h1>
        <p className="login-subtitle">
          Start your JEE preparation today.
        </p>


        <form onSubmit={handleRegister}>
          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

       <label>Password</label>
       <p className="password-hint">
         Password must be at least 8 characters long.
       </p>

       <div className="password-input-wrapper">
         <input
           type={showPassword ? "text" : "password"}
           placeholder="Create a password"
           value={password}
           onChange={(event) => setPassword(event.target.value)}
           required
         />

         <button
           type="button"
           className="toggle-password"
           onClick={() => setShowPassword(!showPassword)}
         >
           {showPassword ? "🙈" : "👁"}
         </button>
       </div>
       <label>Confirm Password</label>

       <div className="password-input-wrapper">
         <input
           type="password"
           placeholder="Re-enter your password"
           value={confirmPassword}
           onChange={(event) => setConfirmPassword(event.target.value)}
           required
         />
       </div>

          <button type="submit" className="primary-button">
            Register
          </button>
        </form>
        <p className="register-text">
          Already have an account?{" "}
          <button type="button" onClick={onLoginClick}>
            Back to Login
          </button>
        </p>
      </div>
    </div>
  )
}

export default Register