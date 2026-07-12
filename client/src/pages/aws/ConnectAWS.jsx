import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useNotifications } from '../../context/NotificationContext';
import { HiCloud, HiCheckCircle, HiOutlineServer, HiOutlineRefresh } from 'react-icons/hi';

export default function ConnectAWS() {
  const [formData, setFormData] = useState({
    connectionName: '',
    awsAccountId: '',
    accessKeyId: '',
    secretAccessKey: '',
    sessionToken: '',
    defaultRegion: 'us-east-1'
  });
  const [loading, setLoading] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null); // null, 'success', 'error'
  const [isConnected, setIsConnected] = useState(false);
  const [connectedAccount, setConnectedAccount] = useState(null);
  
  const navigate = useNavigate();
  const { addToast } = useNotifications();

  useEffect(() => {
    fetchAccountStatus();
  }, []);

  const fetchAccountStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/aws/account', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success && res.data.account) {
        setIsConnected(true);
        setConnectedAccount(res.data.account);
      }
    } catch (err) {
      console.error('No existing connection found');
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setTestResult(null); // Reset test result when user types
  };

  const handleTestConnection = async () => {
    if (!formData.accessKeyId || !formData.secretAccessKey || !formData.defaultRegion) {
      addToast('warning', 'Please fill in all AWS credentials to test.');
      return;
    }
    
    setTesting(true);
    setTestResult(null);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post('http://localhost:5000/api/aws/test-connection', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setTestResult('success');
        addToast('success', 'Connection test passed! Credentials are valid.');
      }
    } catch (err) {
      setTestResult('error');
      addToast('error', err.response?.data?.message || 'Connection test failed.');
    } finally {
      setTesting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post('http://localhost:5000/api/aws/connect', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (res.data.success) {
        addToast('success', 'AWS Account Connected Successfully!');
        fetchAccountStatus();
        setTimeout(() => navigate('/dashboard'), 2000);
      }
    } catch (err) {
      addToast('error', err.response?.data?.message || 'Failed to connect AWS Account.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      connectionName: '',
      awsAccountId: '',
      accessKeyId: '',
      secretAccessKey: '',
      sessionToken: '',
      defaultRegion: 'us-east-1'
    });
    setTestResult(null);
  };

  if (isConnected && connectedAccount) {
    return (
      <div className="p-6">
        <div className="text-sm text-gray-400 mb-6">Dashboard &gt; <span className="text-white">AWS Connection</span></div>
        <div className="max-w-2xl mx-auto mt-10 p-8 bg-[#232f3e] rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-[#374151]">
          <div className="flex flex-col items-center justify-center text-center">
            <HiCheckCircle className="text-6xl text-[#44b98b] mb-4 animate-pulse" />
            <h2 className="text-3xl font-bold text-white mb-2">Connected Successfully</h2>
            <div className="w-full bg-[#161e29] p-6 rounded-lg mt-6 text-left border border-[#374151]">
              <div className="flex items-center space-x-3 mb-4">
                <HiOutlineServer className="text-[#ff9900] text-2xl" />
                <h3 className="text-xl font-semibold text-white">Connection Details</h3>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-gray-400">Connection Name:</div>
                <div className="text-white font-medium">{connectedAccount.connectionName}</div>
                <div className="text-gray-400">AWS Account ID:</div>
                <div className="text-white font-medium">{connectedAccount.awsAccountId}</div>
                <div className="text-gray-400">Selected Region:</div>
                <div className="text-white font-medium">{connectedAccount.defaultRegion}</div>
                <div className="text-gray-400">Status:</div>
                <div className="text-[#44b98b] font-medium flex items-center"><HiCheckCircle className="mr-1"/> Active</div>
              </div>
            </div>
            <button 
              onClick={() => navigate('/dashboard')}
              className="mt-8 px-8 py-3 bg-[#ff9900] hover:bg-[#ec8f00] text-[#232f3e] font-bold rounded-lg transition-colors shadow-lg"
            >
              Go to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="text-sm text-gray-400 mb-6">Dashboard &gt; <span className="text-white">Connect AWS</span></div>
      
      <div className="max-w-2xl mx-auto bg-[#232f3e] rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-[#374151] overflow-hidden">
        <div className="p-8 border-b border-[#374151] flex items-center space-x-4">
          <div className="p-3 bg-[#ff9900] rounded-lg shadow-lg">
            <HiCloud className="text-3xl text-[#232f3e]" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Connect Your AWS Account</h2>
            <p className="text-gray-400 text-sm mt-1">
              Securely connect your AWS account to monitor cloud resources and receive AI-powered optimization recommendations.
            </p>
          </div>
        </div>

        <div className="p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Connection Name</label>
              <input
                type="text"
                name="connectionName"
                value={formData.connectionName}
                onChange={handleChange}
                className="w-full bg-[#161e29] border border-[#374151] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#ff9900] transition-colors"
                placeholder="e.g., Production AWS"
                required
              />
            </div>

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
              <label className="block text-sm font-medium text-gray-300 mb-1">Default Region</label>
              <select
                name="defaultRegion"
                value={formData.defaultRegion}
                onChange={handleChange}
                className="w-full bg-[#161e29] border border-[#374151] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#ff9900] transition-colors appearance-none"
              >
                <option value="us-east-1">us-east-1</option>
                <option value="us-east-2">us-east-2</option>
                <option value="us-west-1">us-west-1</option>
                <option value="us-west-2">us-west-2</option>
                <option value="ap-south-1">ap-south-1</option>
                <option value="eu-west-1">eu-west-1</option>
                <option value="eu-central-1">eu-central-1</option>
              </select>
            </div>

            <div className="pt-6 flex items-center justify-between border-t border-[#374151]">
              <button
                type="button"
                className="px-6 py-2.5 bg-transparent border border-gray-500 hover:border-gray-400 text-gray-300 rounded-lg transition-colors flex items-center"
                onClick={handleReset}
              >
                <HiOutlineRefresh className="mr-2" />
                Reset
              </button>
              
              <div className="flex space-x-3">
                <button
                  type="button"
                  disabled={testing}
                  className={`px-6 py-2.5 rounded-lg transition-colors font-medium border ${
                    testResult === 'success' ? 'bg-[#1e3329] border-[#44b98b] text-[#44b98b]' :
                    testResult === 'error' ? 'bg-[#3b1d1d] border-[#ef4444] text-[#ef4444]' :
                    'bg-[#161e29] border-[#374151] text-gray-300 hover:border-gray-400'
                  }`}
                  onClick={handleTestConnection}
                >
                  {testing ? 'Testing...' : testResult === 'success' ? '✓ Passed' : testResult === 'error' ? '✗ Failed' : 'Test Connection'}
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-8 py-2.5 bg-[#ff9900] hover:bg-[#ec8f00] text-[#232f3e] font-bold rounded-lg shadow-lg transition-colors disabled:opacity-50"
                >
                  {loading ? 'Connecting...' : 'Connect AWS'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
