import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useNotifications } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';
import { HiCloud, HiOutlineRefresh } from 'react-icons/hi';

export default function AWSLogin() {
  const [formData, setFormData] = useState({
    awsAccountId: '',
    accessKeyId: '',
    secretAccessKey: '',
    sessionToken: '',
    defaultRegion: 'us-east-1'
  });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  const navigate = useNavigate();
  const { addToast } = useNotifications();
  const { login } = useAuth(); // Assuming login context handles setting state if we pass it the user

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrorMsg('');
  };

  const handleReset = () => {
    setFormData({
        awsAccountId: '',
        accessKeyId: '',
        secretAccessKey: '',
        sessionToken: '',
        defaultRegion: 'us-east-1'
    });
    setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    
    try {
      const res = await axios.post('http://localhost:5000/api/auth/aws-login', formData);
      
      if (res.data.success) {
        addToast('success', 'Logged in successfully!');
        
        // Save token to localStorage
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        
        // Let AuthContext know
        // Normally login(email, pass) is used, but we might just need to reload or update context manually
        // We will just reload the window to let the AuthContext catch the new token
        window.location.href = '/dashboard';
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Invalid AWS credentials');
      addToast('error', 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-[#161e29]">
      <div className="w-full max-w-lg bg-[#232f3e] rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.3)] border border-[#374151] overflow-hidden">
        <div className="p-8 border-b border-[#374151] flex flex-col items-center space-y-4">
          <div className="p-4 bg-[#ff9900] rounded-xl shadow-lg">
            <HiCloud className="text-4xl text-[#232f3e]" />
          </div>
          <div className="text-center">
            <h2 className="text-2xl font-bold text-white">AI Cloud Optimization Management System</h2>
            <p className="text-gray-400 text-sm mt-2">
              Connect your AWS account to monitor and optimize cloud resources.
            </p>
          </div>
        </div>

        <div className="p-8">
          {errorMsg && (
            <div className="mb-6 p-3 bg-[#3b1d1d] border border-[#ef4444] text-[#ef4444] text-sm rounded-lg text-center font-medium">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">AWS Account ID</label>
              <input
                type="text"
                name="awsAccountId"
                value={formData.awsAccountId}
                onChange={handleChange}
                className="w-full bg-[#161e29] border border-[#374151] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#ff9900] transition-colors"
                placeholder="e.g., 123456789012"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">IAM Access Key ID</label>
              <input
                type="text"
                name="accessKeyId"
                value={formData.accessKeyId}
                onChange={handleChange}
                className="w-full bg-[#161e29] border border-[#374151] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#ff9900] transition-colors"
                placeholder="AKIAIOSFODNN7EXAMPLE"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">
                IAM Secret Access Key
              </label>
              <input
                type="password"
                name="secretAccessKey"
                value={formData.secretAccessKey}
                onChange={handleChange}
                placeholder="wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY"
                className="w-full px-4 py-3 bg-[#0a0a0a] border border-gray-800 rounded-xl text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-400 mb-1">
                AWS Session Token (Optional)
              </label>
              <input
                type="password"
                name="sessionToken"
                value={formData.sessionToken}
                onChange={handleChange}
                placeholder="Required only for temporary credentials (e.g. AWS Academy)"
                className="w-full px-4 py-3 bg-[#0a0a0a] border border-gray-800 rounded-xl text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">AWS Region</label>
              <select
                name="defaultRegion"
                value={formData.defaultRegion}
                onChange={handleChange}
                className="w-full bg-[#161e29] border border-[#374151] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#ff9900] transition-colors appearance-none"
              >
                <option value="ap-south-1">ap-south-1</option>
                <option value="us-east-1">us-east-1</option>
                <option value="us-west-2">us-west-2</option>
                <option value="eu-west-1">eu-west-1</option>
              </select>
            </div>

            <div className="pt-6 flex flex-col space-y-3 sm:flex-row sm:space-y-0 sm:space-x-3 border-t border-[#374151]">
              <button
                type="button"
                className="px-6 py-2.5 bg-transparent border border-gray-500 hover:border-gray-400 text-gray-300 rounded-lg transition-colors flex items-center justify-center sm:flex-none"
                onClick={handleReset}
              >
                <HiOutlineRefresh className="mr-2" />
                Reset
              </button>
              
              <div className="flex flex-1 space-x-3">
                <button
                  type="button"
                  onClick={handleSubmit} // Using it as Validate Credentials for now, can be separate
                  className="flex-1 px-4 py-2.5 bg-[#161e29] border border-[#374151] hover:border-gray-400 text-gray-300 rounded-lg transition-colors font-medium"
                >
                  Validate Credentials
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-2.5 bg-[#ff9900] hover:bg-[#ec8f00] text-[#232f3e] font-bold rounded-lg shadow-lg transition-colors disabled:opacity-50"
                >
                  {loading ? 'Connecting...' : 'Connect and Login'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
