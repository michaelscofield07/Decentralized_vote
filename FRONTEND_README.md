# Frontend Setup & Documentation

## Overview

This is a modern, fully-functional React frontend for a decentralized apartment voting dApp built with:
- **React 19** - UI framework
- **TailwindCSS** - Utility-first CSS styling
- **ethers.js** - Web3 library for blockchain interaction
- **MetaMask** - Wallet connection
- **React Router** - Client-side routing

## Features

### 1. **Home Page** 🏠
- Hero section with platform benefits
- Feature highlights (Security, Transparency, Trustless, Efficiency)
- Network activity statistics
- How it works guide

### 2. **Wallet Connection** 🔐
- MetaMask integration
- Automatic account detection
- Network switching support
- Account verification status

### 3. **Resident Registration** 📝
- Register with flat/apartment number
- Wallet verification
- Status tracking
- FAQ section

### 4. **Proposal Creation** 📢
- Create community proposals
- Rich text descriptions
- IPFS document linking (optional)
- Proposal guidelines
- Real-time validation

### 5. **Voting Interface** 🗳️
- View active proposals
- Real-time vote counts
- Visual progress bars
- Vote history tracking
- Status indicators (Active/Finalized)

### 6. **Results Dashboard** 📊
- Finalized proposal results
- Vote statistics with percentages
- Filter by status (All/Approved/Rejected)
- Execution status tracking
- Impact summaries

### 7. **Activity Logs** 📋
- Complete transaction history
- Timestamp tracking
- Transaction hash verification
- Etherscan integration
- Filter by activity type

## Setup Instructions

### Prerequisites
- Node.js 18+ 
- MetaMask browser extension
- npm or yarn package manager

### Installation

1. **Install Dependencies**
```bash
npm install
```

2. **Configure Environment**
```bash
cp .env.example .env.local
```

Edit `.env.local` with your contract addresses and settings:
```env
VITE_VOTING_CONTRACT_ADDRESS=0x...
VITE_RPC_URL=http://localhost:8545
VITE_CHAIN_ID=31337
```

3. **Start Development Server**
```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### Build for Production
```bash
npm run build
npm run preview
```

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Navbar.jsx      # Navigation bar
│   ├── WalletConnect.jsx # Wallet connection button
│   ├── Button.jsx      # Custom button component
│   ├── Card.jsx        # Card container
│   ├── Alert.jsx       # Alert/notification
│   ├── Input.jsx       # Form input
│   ├── TextArea.jsx    # Text area input
│   └── LoadingSpinner.jsx # Loading indicator
├── context/
│   └── Web3Context.jsx # Web3 state management
├── hooks/
│   └── useContract.js  # Contract interaction hook
├── pages/              # Page components
│   ├── Home.jsx       
│   ├── Register.jsx   
│   ├── CreateProposal.jsx
│   ├── Vote.jsx       
│   ├── Results.jsx    
│   └── Logs.jsx       
├── contracts/
│   └── abi.js         # Smart contract ABI
├── utils/
│   └── helpers.js     # Utility functions
├── index.css          # TailwindCSS styles
├── main.jsx          # App entry point
└── App.jsx           # Root component
```

## Component Documentation

### Web3Context
Manages global Web3 state including:
- Account connection/disconnection
- Wallet information
- Provider and signer instances
- Verification status
- Network/chain management

**Usage:**
```jsx
import { useWeb3 } from '../context/Web3Context';

function MyComponent() {
  const { account, isConnected, connectWallet } = useWeb3();
  // ...
}
```

### useContract Hook
Provides contract interaction functions:
- `registerResident(flatNumber)`
- `createProposal(title, ipfsHash)`
- `vote(proposalId, choice)`
- `getProposals()`
- `isVerified(address)`

**Usage:**
```jsx
import { useContract } from '../hooks/useContract';

function MyComponent() {
  const { createProposal } = useContract();
  await createProposal("Title", "ipfs://hash");
}
```

### Custom Components

#### Button
```jsx
<Button 
  variant="primary" // primary | secondary | danger | outline
  size="md"         // sm | md | lg
  loading={false}
  fullWidth={false}
  onClick={() => {}}
>
  Click me
</Button>
```

#### Input
```jsx
<Input
  label="Your Label"
  placeholder="Enter text"
  value={value}
  onChange={(e) => setValue(e.target.value)}
  error={errorText}
  required={true}
  helperText="Help text"
/>
```

#### Alert
```jsx
<Alert
  type="success" // success | error | warning | info
  title="Title"
  message="Message"
  closeable={true}
  onClose={() => {}}
/>
```

## Styling

### TailwindCSS Configuration
Custom colors and animations defined in `tailwind.config.js`:
- Primary color: Cyan/Blue gradient
- Dark theme with slate colors
- Custom animations: fadeIn, slideUp

### Dark Theme
All components styled for dark theme with:
- Slate backgrounds (#0f172a, #1e293b, #334155)
- Cyan/Blue accents (#06b6d4, #0ea5e9)
- Proper contrast ratios for accessibility

## Smart Contract Integration (TODO)

Before deployment, update these functions in your smart contract ABI:

1. **registerResident(flatNumber)** - Store resident information
2. **verifyResident(address)** - Committee verification
3. **createProposal(title, ipfsHash)** - Create new proposal
4. **vote(proposalId, choice)** - Cast vote (true/false)
5. **finalizeProposal(proposalId)** - Lock and finalize voting
6. **getProposals()** - Fetch all proposals
7. **isVerified(address)** - Check verification status

## Security Considerations

- ✅ Uses ethers.js for secure blockchain interaction
- ✅ No private keys stored in frontend
- ✅ MetaMask handles all signing
- ✅ All reads are from blockchain
- ✅ CORS configured for contract interactions
- ⚠️ Disable contract calls in dev mode (marked with TODO) until contract is deployed

## Future Enhancements

1. **IPFS Integration** - Upload proposal documents
2. **AI Summaries** - Show AI-generated proposal analysis
3. **Notifications** - Toast/email notifications
4. **Advanced Filtering** - Search and filter proposals
5. **Committee Dashboard** - Admin verification interface
6. **Analytics** - Visual voting analytics
7. **Multi-language** - i18n support
8. **Mobile App** - React Native version

## Troubleshooting

### Wallet not connecting
- Ensure MetaMask is installed and unlocked
- Check if you're on the correct network
- Try refreshing the page

### Contract calls failing
- Verify contract address in `.env.local`
- Ensure contract ABI matches deployed contract
- Check if account is verified

### Build errors
- Clear `node_modules` and reinstall: `npm ci`
- Check Node.js version: `node --version`
- Clear Vite cache: `rm -rf .vite`

## Support

For issues, questions, or suggestions:
1. Check the troubleshooting section
2. Review the smart contract integration points
3. Verify environment configuration
4. Check browser console for errors

## License

MIT License - Feel free to use this frontend for your projects!
