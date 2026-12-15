
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Mail,
  Lock,
  ShieldCheck,
  Eye,
  EyeOff,
  Store,
  CheckCircle
} from 'lucide-react'

import {
  forgotPassword,
  verifyPasswordOTP,
  resetPassword
} from '../../services/authService'

import './ForgotPassword.css'

function ForgotPassword() {
  const navigate = useNavigate()
  const location = useLocation()

  const [step, setStep] = useState(1)
  const [email, setEmail] = useState(location.state?.email || '')
  const [otp, setOtp] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [message, setMessage] = useState({
    type: '',
    text: ''
  })

  const [isLoading, setIsLoading] = useState(false)

  const handleEmailSubmit = async (e) => {
    e.preventDefault()

    setMessage({ type: '', text: '' })
    setIsLoading(true)

    try {
      const data = await forgotPassword(email.trim().toLowerCase())

      setMessage({
        type: 'success',
        text: data.message || 'If your account exists, an OTP has been sent.'
      })

      setStep(2)

    } catch (error) {
      setMessage({
        type: 'error',
        text: error.message || 'Unable to send OTP. Please try again.'
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleOtpSubmit = async (e) => {
    e.preventDefault()

    setMessage({ type: '', text: '' })

    if (!/^\d{6}$/.test(otp)) {
      setMessage({
        type: 'error',
        text: 'Please enter a valid 6-digit OTP.'
      })
      return
    }

    setIsLoading(true)

    try {
      const data = await verifyPasswordOTP(
        email.trim().toLowerCase(),
        otp
      )

      setMessage({
        type: 'success',
        text: data.message || 'OTP verified successfully.'
      })

      setStep(3)

    } catch (error) {
      setMessage({
        type: 'error',
        text: error.message || 'OTP verification failed.'
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()

    setMessage({ type: '', text: '' })

    if (password.length < 8) {
      setMessage({
        type: 'error',
        text: 'Password must contain at least 8 characters.'
      })
      return
    }

    if (password !== confirmPassword) {
      setMessage({
        type: 'error',
        text: 'Passwords do not match.'
      })
      return
    }

    setIsLoading(true)

    try {
      const data = await resetPassword({
        email: email.trim().toLowerCase(),
        otp,
        password,
        confirm_password: confirmPassword
      })

      setMessage({
        type: 'success',
        text: data.message || 'Password reset successful.'
      })

      setStep(4)

    } catch (error) {
      setMessage({
        type: 'error',
        text: error.message || 'Unable to reset password.'
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleChangeEmail = () => {
    setStep(1)
    setOtp('')
    setPassword('')
    setConfirmPassword('')
    setMessage({ type: '', text: '' })
  }

  return (
    <main className="forgot-page">

      <Link to="/login" className="forgot-back-link">
        <ArrowLeft size={18} />
        Back to Login
      </Link>

      <section className="forgot-card">

        <div className="forgot-brand-panel">

          <div className="forgot-brand">
            <Store size={32} />
            <span>Planora</span>
          </div>

          <div className="forgot-brand-content">
            <span>PLAN SMART. BUILD BETTER.</span>

            <h1>Your Journey Matters.</h1>

            <p>
              A fresh start begins with a secure account.
              Let's get you back to planning your business.
            </p>
          </div>

          <p className="forgot-brand-footer">
            Plan your vision. Build your future.
          </p>

        </div>

        <div className="forgot-form-panel">

          <div className="forgot-form-content">

            <div className="forgot-step-indicator">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className={`forgot-step ${step >= item ? 'active' : ''}`}
                >
                  {step > item
                    ? <CheckCircle size={16} />
                    : item
                  }
                </div>
              ))}
            </div>

            {step === 1 && (
              <>
                <div className="forgot-icon">
                  <Mail size={27} />
                </div>

                <span className="forgot-eyebrow">
                  ACCOUNT RECOVERY
                </span>

                <h2>Forgot Password?</h2>

                <p className="forgot-description">
                  Enter your registered email address.
                  We'll send you a 6-digit verification OTP.
                </p>

                <form onSubmit={handleEmailSubmit}>

                  <label>Email Address</label>

                  <div className="forgot-input">
                    <Mail size={19} />

                    <input
                      type="email"
                      placeholder="Enter your registered email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoComplete="email"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="forgot-submit"
                    disabled={isLoading}
                  >
                    {isLoading ? 'Sending OTP...' : 'Send OTP'}
                  </button>

                </form>
              </>
            )}

            {step === 2 && (
              <>
                <div className="forgot-icon">
                  <ShieldCheck size={27} />
                </div>

                <span className="forgot-eyebrow">
                  EMAIL VERIFICATION
                </span>

                <h2>Verify Your Email</h2>

                <p className="forgot-description">
                  Enter the 6-digit OTP sent to {email}.
                  The OTP expires in 5 minutes.
                </p>

                <form onSubmit={handleOtpSubmit}>

                  <label>6-Digit OTP</label>

                  <div className="forgot-input">
                    <ShieldCheck size={19} />

                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="Enter OTP"
                      value={otp}
                      onChange={(e) =>
                        setOtp(e.target.value.replace(/\D/g, ''))
                      }
                      autoComplete="one-time-code"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="forgot-submit"
                    disabled={isLoading}
                  >
                    {isLoading ? 'Verifying...' : 'Verify OTP'}
                  </button>

                </form>

                <button
                  type="button"
                  className="forgot-text-button"
                  onClick={handleChangeEmail}
                  disabled={isLoading}
                >
                  Change Email Address
                </button>
              </>
            )}

            {step === 3 && (
              <>
                <div className="forgot-icon">
                  <Lock size={27} />
                </div>

                <span className="forgot-eyebrow">
                  SECURE YOUR ACCOUNT
                </span>

                <h2>Create New Password</h2>

                <p className="forgot-description">
                  OTP verified successfully. Choose a new password
                  for your Planora account.
                </p>

                <form onSubmit={handlePasswordSubmit}>

                  <label>New Password</label>

                  <div className="forgot-input">
                    <Lock size={19} />

                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter new password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      minLength={8}
                      autoComplete="new-password"
                      required
                    />

                    <button
                      type="button"
                      className="forgot-eye-button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label="Toggle password visibility"
                    >
                      {showPassword
                        ? <EyeOff size={18} />
                        : <Eye size={18} />
                      }
                    </button>
                  </div>

                  <label>Confirm Password</label>

                  <div className="forgot-input">
                    <Lock size={19} />

                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Confirm new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      minLength={8}
                      autoComplete="new-password"
                      required
                    />

                    <button
                      type="button"
                      className="forgot-eye-button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      aria-label="Toggle confirm password visibility"
                    >
                      {showConfirmPassword
                        ? <EyeOff size={18} />
                        : <Eye size={18} />
                      }
                    </button>
                  </div>

                  <button
                    type="submit"
                    className="forgot-submit"
                    disabled={isLoading}
                  >
                    {isLoading ? 'Resetting Password...' : 'Reset Password'}
                  </button>

                </form>
              </>
            )}

            {step === 4 && (
              <div className="forgot-success">

                <div className="forgot-success-icon">
                  <CheckCircle size={42} />
                </div>

                <span className="forgot-eyebrow">
                  PASSWORD UPDATED
                </span>

                <h2>All Set!</h2>

                <p>
                  Your password has been successfully updated.
                  You can now login using your new password.
                </p>

                <button
                  type="button"
                  className="forgot-submit forgot-login-link"
                  onClick={() =>
                    navigate('/login', {
                      replace: true,
                      state: { registeredEmail: email.trim().toLowerCase() }
                    })
                  }
                >
                  Back to Login
                </button>

              </div>
            )}

            {message.text && (
              <p
                className={`forgot-message ${message.type}`}
                role="status"
              >
                {message.text}
              </p>
            )}

            {step !== 4 && (
              <div className="forgot-login-footer">
                Remember your password?
                <Link to="/login"> Login</Link>
              </div>
            )}

          </div>
        </div>

      </section>
    </main>
  )
}

export default ForgotPassword
