
import {  useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Store,
  Mail,
  Lock,
  UserRound,
  Eye,
  EyeOff,
  ArrowLeft
} from 'lucide-react'

import { registerUser, loginUser } from '../../services/authService'
import './Login.css'

const LEFT_CLIP = 'polygon(0 0, 55% 0, 45% 100%, 0 100%)'
const RIGHT_CLIP = 'polygon(55% 0, 100% 0, 100% 100%, 45% 100%)'
const FULL_CLIP = 'polygon(0 0, 100% 0, 100% 100%, 0 100%)'

function Login() {
  const navigate = useNavigate()
  const location = useLocation()

  const [isRegister, setIsRegister] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [loginEmail, setLoginEmail] = useState(
    location.state?.registeredEmail || ''
  )
  const [loginPassword, setLoginPassword] = useState('')

  const [fullName, setFullName] = useState('')
  const [registerEmail, setRegisterEmail] = useState('')
  const [registerPassword, setRegisterPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage({ type: '', text: '' })

    if (isRegister && registerPassword !== confirmPassword) {
      setMessage({
        type: 'error',
        text: 'Passwords do not match. Please try again.'
      })
      return
    }

    setIsLoading(true)

    try {
      if (isRegister) {
        const data = await registerUser({
          full_name: fullName.trim(),
          email: registerEmail.trim().toLowerCase(),
          password: registerPassword,
          confirm_password: confirmPassword
        })

        const createdEmail = data.user?.email || registerEmail.trim().toLowerCase()

        // Registration does not create a login session.
        localStorage.removeItem('planora_token')
        localStorage.removeItem('planora_user')

        setLoginEmail(createdEmail)
        setLoginPassword('')
        setFullName('')
        setRegisterEmail('')
        setRegisterPassword('')
        setConfirmPassword('')
        setShowPassword(false)
        setShowConfirmPassword(false)
        setIsRegister(false)

        navigate('/login', {
          replace: true,
          state: { registeredEmail: createdEmail }
        })

      } else {
        const data = await loginUser({
          email: loginEmail.trim().toLowerCase(),
          password: loginPassword
        })

        if (!data.token) {
          throw new Error('Authentication token was not returned by the server.')
        }

        localStorage.setItem('planora_token', data.token)

        localStorage.setItem(
          'planora_user',
          JSON.stringify(data.user || {})
        )

        setMessage({
          type: 'success',
          text: data.message || 'Login successful!'
        })

        navigate('/dashboard', { replace: true })
      }

    } catch (error) {
      setMessage({
        type: 'error',
        text: error.message || 'Something went wrong. Please try again.'
      })
    } finally {
      setIsLoading(false)
    }
  }

  const switchToRegister = () => {
    setShowPassword(false)
    setShowConfirmPassword(false)
    setMessage({ type: '', text: '' })
    setIsRegister(true)
  }

  const switchToLogin = () => {
    setShowPassword(false)
    setShowConfirmPassword(false)
    setMessage({ type: '', text: '' })
    setIsRegister(false)
  }

  const violetTransition = {
    initial: {
      clipPath: isRegister ? LEFT_CLIP : RIGHT_CLIP
    },
    animate: {
      clipPath: isRegister
        ? [LEFT_CLIP, FULL_CLIP, RIGHT_CLIP]
        : [RIGHT_CLIP, FULL_CLIP, LEFT_CLIP]
    }
  }

  return (
    <main className="auth-page">

      <div className="auth-background-shape auth-shape-one" />
      <div className="auth-background-shape auth-shape-two" />

      <Link to="/" className="auth-home-link">
        <ArrowLeft size={18} />
        <span>Back to Home</span>
      </Link>

      <section className={`auth-card ${isRegister ? 'register-mode' : 'login-mode'}`}>

        <AnimatePresence mode="wait">
          <motion.div
            key={isRegister ? 'register-form' : 'login-form'}
            className={`auth-form-panel ${
              isRegister ? 'register-form-panel' : 'login-form-panel'
            }`}
            initial={{
              opacity: 0,
              x: isRegister ? -22 : 22
            }}
            animate={{
              opacity: 1,
              x: 0
            }}
            exit={{
              opacity: 0,
              x: isRegister ? -18 : 18
            }}
            transition={{
              duration: 0.4,
              ease: 'easeInOut'
            }}
          >
            <div className="auth-form-content">

              {isRegister ? (
                <>
                  <span className="auth-eyebrow">
                    START YOUR JOURNEY
                  </span>

                  <h2>Create Account</h2>

                  <p className="auth-subtitle">
                    Create your Planora account and start planning your business.
                  </p>

                  <form onSubmit={handleSubmit}>

                    <label htmlFor="register-name">Full Name</label>

                    <div className="auth-input-wrap">
                      <UserRound size={19} />
                      <input
                        id="register-name"
                        type="text"
                        placeholder="Enter your full name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        autoComplete="name"
                        required
                      />
                    </div>

                    <label htmlFor="register-email">Email Address</label>

                    <div className="auth-input-wrap">
                      <Mail size={19} />
                      <input
                        id="register-email"
                        type="email"
                        placeholder="Enter your email"
                        value={registerEmail}
                        onChange={(e) => setRegisterEmail(e.target.value)}
                        autoComplete="email"
                        required
                      />
                    </div>

                    <label htmlFor="register-password">Password</label>

                    <div className="auth-input-wrap">
                      <Lock size={19} />
                      <input
                        id="register-password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Create a password"
                        value={registerPassword}
                        onChange={(e) => setRegisterPassword(e.target.value)}
                        minLength={8}
                        autoComplete="new-password"
                        required
                      />

                      <button
                        type="button"
                        className="password-toggle"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label="Toggle password visibility"
                      >
                        {showPassword
                          ? <EyeOff size={19} />
                          : <Eye size={19} />
                        }
                      </button>
                    </div>

                    <label htmlFor="confirm-password">
                      Confirm Password
                    </label>

                    <div className="auth-input-wrap">
                      <Lock size={19} />
                      <input
                        id="confirm-password"
                        type={showConfirmPassword ? 'text' : 'password'}
                        placeholder="Confirm your password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        minLength={8}
                        autoComplete="new-password"
                        required
                      />

                      <button
                        type="button"
                        className="password-toggle"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        aria-label="Toggle confirm password visibility"
                      >
                        {showConfirmPassword
                          ? <EyeOff size={19} />
                          : <Eye size={19} />
                        }
                      </button>
                    </div>

                    {message.text && (
                      <div
                        className={`auth-feedback ${message.type}`}
                        role="alert"
                      >
                        {message.text}
                      </div>
                    )}

                    <button
                      type="submit"
                      className="auth-submit-btn"
                      disabled={isLoading}
                    >
                      {isLoading ? 'Creating Account...' : 'Create Account'}
                    </button>

                  </form>

                  <p className="auth-switch-text">
                    Already have an account?
                    <button type="button" onClick={switchToLogin}>
                      Login
                    </button>
                  </p>
                </>
              ) : (
                <>
                  <span className="auth-eyebrow">
                    WELCOME BACK
                  </span>

                  <h2>Login to Planora</h2>

                  <p className="auth-subtitle">
                    Sign in to continue your business journey.
                  </p>

                  <form onSubmit={handleSubmit}>

                    <label htmlFor="login-email">Email Address</label>

                    <div className="auth-input-wrap">
                      <Mail size={19} />
                      <input
                        id="login-email"
                        type="email"
                        placeholder="Enter your email"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        autoComplete="email"
                        required
                      />
                    </div>

                    <label htmlFor="login-password">Password</label>

                    <div className="auth-input-wrap">
                      <Lock size={19} />
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Enter your password"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        autoComplete="current-password"
                        required
                      />

                      <button
                        type="button"
                        className="password-toggle"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label="Toggle password visibility"
                      >
                        {showPassword
                          ? <EyeOff size={19} />
                          : <Eye size={19} />
                        }
                      </button>
                    </div>

                    <div className="auth-forgot-row">
                      <Link
                        to="/forgot-password"
                        state={{ email: loginEmail }}
                      >
                        Forgot Password?
                      </Link>
                    </div>

                    {message.text && (
                      <div
                        className={`auth-feedback ${message.type}`}
                        role="alert"
                      >
                        {message.text}
                      </div>
                    )}

                    <button
                      type="submit"
                      className="auth-submit-btn"
                      disabled={isLoading}
                    >
                      {isLoading ? 'Logging In...' : 'Login'}
                    </button>

                  </form>

                  <p className="auth-switch-text">
                    Don't have an account?
                    <button type="button" onClick={switchToRegister}>
                      Sign Up
                    </button>
                  </p>
                </>
              )}

            </div>
          </motion.div>
        </AnimatePresence>

        <motion.div
          className="auth-violet-panel"
          initial={false}
          animate={violetTransition.animate}
          transition={{
            duration: 1.15,
            times: [0, 0.48, 1],
            ease: [0.76, 0, 0.24, 1]
          }}
        >

          <div className="auth-diagonal-light" />

          <motion.div
            className="auth-violet-content"
            animate={{
              left: isRegister ? '50%' : '0%'
            }}
            transition={{
              duration: 1.15,
              ease: [0.76, 0, 0.24, 1]
            }}
          >

            <div className="auth-logo">
              <Store size={31} strokeWidth={1.8} />
              <span>Planora</span>
            </div>

            <div className="auth-welcome-text">

              <AnimatePresence mode="wait">
                <motion.div
                  key={isRegister ? 'register-welcome' : 'login-welcome'}
                  initial={{
                    opacity: 0,
                    y: 20
                  }}
                  animate={{
                    opacity: 1,
                    y: 0
                  }}
                  exit={{
                    opacity: 0,
                    y: -15
                  }}
                  transition={{
                    duration: 0.4
                  }}
                >

                  <span className="auth-welcome-label">
                    {isRegister
                      ? 'YOUR NEXT CHAPTER'
                      : 'PLAN SMART. BUILD BETTER.'
                    }
                  </span>

                  <h1>
                    {isRegister
                      ? 'Every Great Journey Begins With One Step.'
                      : 'Welcome to Planora'
                    }
                  </h1>

                  <p className="auth-quote">
                    {isRegister
                      ? 'â€œYour dream deserves a smart beginning. Letâ€™s build it together.â€'
                      : 'â€œEvery great business begins with a clear vision and a smart plan.â€'
                    }
                  </p>

                </motion.div>
              </AnimatePresence>

            </div>

            <div className="auth-violet-footer">
              Plan your vision. Build your future.
            </div>

          </motion.div>
        </motion.div>

      </section>

      <div className="auth-bottom-note">
        <span>PLANORA</span>
        <span>Ideas into businesses. Dreams into reality.</span>
      </div>

    </main>
  )
}

export default Login


