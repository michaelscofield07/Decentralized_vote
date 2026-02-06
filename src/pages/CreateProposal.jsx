import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import TextArea from '../components/TextArea';
import Alert from '../components/Alert';

function CreateProposal() {
  const { isConnected, account, isVerified } = useWeb3();
  const navigate = useNavigate();
  const communityCode = localStorage.getItem('votechain_community');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [ipfsLink, setIpfsLink] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  const handleCreateProposal = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      setError('Please enter a proposal title');
      return;
    }

    if (!description.trim()) {
      setError('Please enter a proposal description');
      return;
    }

    if (!isVerified) {
      setError('Only verified residents can create proposals');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // TODO: Call smart contract createProposal() function
      // Example: await contract.createProposal(title, ipfsLink, { from: account })

      setMessage({
        type: 'success',
        title: 'Proposal Created',
        text: 'Your proposal has been successfully created and is now open for voting!',
      });

      setTitle('');
      setDescription('');
      setIpfsLink('');
    } catch (err) {
      setError(err.message || 'Failed to create proposal. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 py-12 px-4">
        <div className="max-w-md mx-auto">
          <Card className="p-8">
            <div className="text-center">
              <div className="text-5xl mb-4">🔐</div>
              <h2 className="text-2xl font-bold text-slate-100 mb-4">Connect Your Wallet</h2>
              <p className="text-slate-400 mb-6">
                You need to connect your MetaMask wallet to create proposals.
              </p>
              <Alert type="warning" message="Please click 'Connect Wallet' in the top right" />
            </div>
          </Card>
        </div>
      </div>
    );
  }

  // Require community membership before allowing proposal creation
  if (!communityCode) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 py-12 px-4">
        <div className="max-w-md mx-auto">
          <Card className="p-8">
            <div className="text-center">
              <div className="text-5xl mb-4">🏘️</div>
              <h2 className="text-2xl font-bold text-slate-100 mb-4">Join a Community</h2>
              <p className="text-slate-400 mb-6">You must join or create a community before creating proposals.</p>
              <div className="flex gap-3 justify-center">
                <button onClick={() => navigate('/')} className="px-4 py-2 bg-cyan-600 text-white rounded-md">Go to Home</button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  if (!isVerified) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 py-12 px-4">
        <div className="max-w-md mx-auto">
          <Card className="p-8">
            <div className="text-center">
              <div className="text-5xl mb-4">⏳</div>
              <h2 className="text-2xl font-bold text-slate-100 mb-4">Verification Required</h2>
              <p className="text-slate-400 mb-6">
                Your account needs to be verified by the community committee before you can create proposals.
              </p>
              <Alert
                type="info"
                message="Please complete registration and wait for verification"
              />
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <Card className="p-8">
          <h1 className="text-3xl font-bold text-slate-100 mb-2">Create a Proposal</h1>
          <p className="text-slate-400 mb-8">
            Submit a new proposal for the community to vote on
          </p>

          {message && (
            <Alert
              type={message.type}
              title={message.title}
              message={message.text}
              className="mb-6"
            />
          )}

          {error && (
            <Alert
              type="error"
              title="Error"
              message={error}
              className="mb-6"
              onClose={() => setError(null)}
            />
          )}

          <form onSubmit={handleCreateProposal} className="space-y-6">
            {/* Account Info */}
            <Card className="p-6 bg-green-500 bg-opacity-10 border-green-500">
              <p className="text-sm text-slate-400 mb-2">✓ Verified Account</p>
              <p className="text-lg font-mono text-green-400 break-all">{account}</p>
            </Card>

            {/* Proposal Title */}
            <Input
              label="Proposal Title"
              placeholder="e.g., Upgrade Building Entrance Door"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              helperText="Be clear and concise about the proposal topic"
            />

            {/* Proposal Description */}
            <TextArea
              label="Proposal Description"
              placeholder="Describe the proposal in detail, including background, benefits, and implementation plan..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={6}
              maxLength={1000}
              required
              helperText="Provide comprehensive details to help voters understand the proposal"
            />

            {/* IPFS Link (Optional) */}
            <Input
              label="IPFS Link (Optional)"
              placeholder="e.g., ipfs://QmXxxx... or https://ipfs.io/ipfs/QmXxxx..."
              value={ipfsLink}
              onChange={(e) => setIpfsLink(e.target.value)}
              helperText="Upload detailed proposal documentation to IPFS for transparency"
            />

            {/* Proposal Info */}
            <Card className="p-6 bg-slate-700 bg-opacity-30 border-slate-600">
              <h3 className="font-semibold text-slate-200 mb-4">What happens after creation?</h3>
              <ul className="space-y-3 text-slate-400 text-sm">
                <li className="flex gap-3">
                  <span className="text-cyan-400 font-bold">✓</span>
                  <span>Proposal becomes immediately available for voting</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-cyan-400 font-bold">✓</span>
                  <span>All verified residents can vote YES or NO</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-cyan-400 font-bold">✓</span>
                  <span>Results are transparent and recorded on blockchain</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-cyan-400 font-bold">✓</span>
                  <span>Committee can finalize and execute approved proposals</span>
                </li>
              </ul>
            </Card>

            {/* Submit Button */}
            <Button
              type="submit"
              size="lg"
              fullWidth
              loading={loading}
              disabled={!title.trim() || !description.trim() || loading}
            >
              📢 Create Proposal
            </Button>

            <p className="text-xs text-slate-500 text-center">
              Your proposal will be reviewed and made visible to all community members
            </p>
          </form>
        </Card>

        {/* Guidelines Section */}
        <div className="mt-8">
          <h2 className="text-2xl font-bold text-slate-100 mb-6">Proposal Guidelines</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                icon: '✓',
                title: 'DO',
                items: [
                  'Be clear and specific about what you propose',
                  'Include timeline and budget if applicable',
                  'Provide supporting documents or links',
                  'Respond to community questions',
                ],
              },
              {
                icon: '✗',
                title: 'DON\'T',
                items: [
                  'Make offensive or discriminatory remarks',
                  'Propose illegal activities',
                  'Share personal information of residents',
                  'Duplicate existing proposals',
                ],
              },
            ].map((section) => (
              <Card key={section.title} className="p-6">
                <h3 className="text-lg font-semibold text-slate-200 mb-4 flex items-center gap-2">
                  <span className={section.icon === '✓' ? 'text-green-400' : 'text-red-400'}>
                    {section.icon}
                  </span>
                  {section.title}
                </h3>
                <ul className="space-y-2 text-slate-400 text-sm">
                  {section.items.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span className="text-slate-500">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default CreateProposal;
