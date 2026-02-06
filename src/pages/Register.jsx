import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';

function Register() {
  const navigate = useNavigate();
  const { isConnected, setIsVerified } = useWeb3();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [emailValid, setEmailValid] = useState(false);
  const [phoneValid, setPhoneValid] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState(null);
  const [otpInput, setOtpInput] = useState('');
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRegex = /^\+?[0-9]{7,15}$/;

  const verifyEmail = () => {
    setError(null);
    if (emailRegex.test(email.trim())) {
      setEmailValid(true);
      setSuccess('Email looks valid ✓');
    } else {
      setEmailValid(false);
      setError('Invalid email format');
    }
  };

  const verifyPhone = () => {
    setError(null);
    if (phoneRegex.test(phone.trim())) {
      setPhoneValid(true);
      setSuccess('Phone number looks valid ✓');
    } else {
      setPhoneValid(false);
      setError('Invalid phone number format');
    }
  };

  const sendOtp = () => {
    setError(null);
    // require both formats validated per user request
    if (!emailValid || !phoneValid) {
      setError('Please verify both email and phone syntax before requesting OTP');
      return;
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(otp);
    setOtpSent(true);
    // store in localStorage for demo purposes
    localStorage.setItem('votechain_otp', otp);
    setSuccess('OTP sent (demo): ' + otp);
  };

  const verifyOtp = () => {
    setError(null);
    const stored = localStorage.getItem('votechain_otp');
    if (otpInput.trim() === (generatedOtp || stored)) {
      // registration completed
      setIsVerified(true);
      // persist registration and username for demo purposes
      localStorage.setItem('votechain_registered', 'true');
      localStorage.setItem('votechain_username', username.trim());
      localStorage.removeItem('votechain_otp');
      setSuccess('Registration completed');
      setTimeout(() => navigate('/'), 800);
    } else {
      setError('Invalid OTP. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-4">
      <div className="max-w-lg w-full bg-slate-900/60 border border-slate-700 rounded-xl p-8">
        <h1 className="text-2xl font-bold text-slate-100 mb-4 text-center">Registration</h1>

        {!isConnected && (
          <p className="text-sm text-slate-400 mb-4 text-center">Connect your wallet first (use the Connect Wallet button in the top-right).</p>
        )}

        <div className="space-y-4">
          <div>
            <label className="text-sm text-slate-300">Username</label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              type="text"
              placeholder="your_username"
              className="mt-1 w-full rounded-md bg-slate-800 border border-slate-700 px-3 py-2 text-slate-100"
            />
          </div>

          <div className="flex items-start gap-3">
            <div className="flex-1">
              <label className="text-sm text-slate-300">Email</label>
              <input
                value={email}
                onChange={(e) => { setEmail(e.target.value); setEmailValid(false); setSuccess(null); }}
                type="email"
                placeholder="you@example.com"
                className="mt-1 w-full rounded-md bg-slate-800 border border-slate-700 px-3 py-2 text-slate-100"
              />
            </div>
            <div>
              <button onClick={verifyEmail} className="px-4 py-2 bg-cyan-600 text-white rounded-md">Verify</button>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="flex-1">
              <label className="text-sm text-slate-300">Mobile Number</label>
              <input
                value={phone}
                onChange={(e) => { setPhone(e.target.value); setPhoneValid(false); setSuccess(null); }}
                type="tel"
                placeholder="+1234567890"
                className="mt-1 w-full rounded-md bg-slate-800 border border-slate-700 px-3 py-2 text-slate-100"
              />
            </div>
            <div>
              <button onClick={verifyPhone} className="px-4 py-2 bg-cyan-600 text-white rounded-md">Verify</button>
            </div>
          </div>

          {(emailValid && phoneValid && username.trim()) && !otpSent && (
            <div className="text-center">
              <button onClick={sendOtp} className="w-full px-4 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-md font-semibold">Request OTP</button>
            </div>
          )}

          {otpSent && (
            <div>
              <label className="text-sm text-slate-300">Enter OTP</label>
              <input
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value)}
                placeholder="6-digit code"
                className="mt-1 w-full rounded-md bg-slate-800 border border-slate-700 px-3 py-2 text-slate-100"
              />
              <div className="mt-3 flex gap-3">
                <button onClick={verifyOtp} className="flex-1 px-4 py-2 bg-green-600 text-white rounded-md">Verify OTP</button>
                <button onClick={sendOtp} className="px-4 py-2 bg-yellow-600 text-white rounded-md">Resend</button>
              </div>
            </div>
          )}

          {error && <div className="text-sm text-red-400">{error}</div>}
          {success && <div className="text-sm text-green-400">{success}</div>}
        </div>
      </div>
    </div>
  );
}

export default Register;
