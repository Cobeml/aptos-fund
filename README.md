# FundSmart - Transparent Decentralized Funding Platform

FundSmart is a decentralized application (dApp) built on the Aptos blockchain that facilitates transparent peer-to-peer funding for specific projects or causes. The platform ensures funds are used according to predefined conditions through smart contracts with enforced spending limitations.

## Features

### Core Functionality
- **Funding Request Creation**: Users can create detailed funding requests with:
  - Project title and description
  - Funding goals (in APT/USDC)
  - Deadlines for funding
  - Approved wallet addresses for fund withdrawal
- **Transparent Donations**: Secure donation mechanism with real-time tracking
- **Smart Contract Enforcement**: Funds can only be withdrawn by approved wallets
- **Real-time Transparency**: Track fund usage and project progress

### Technology Stack
- **Blockchain**: Aptos with Move smart contracts
- **Frontend**: React + TypeScript + Vite
- **Wallet Integration**: Aptos Wallet Adapter
- **Styling**: Tailwind CSS
- **Asset Standard**: Aptos Fungible Asset (FA) Standard

## Project Structure

```
fundsmart/
├── contract/                    # Move smart contracts
│   ├── sources/
│   │   ├── fund_smart.move     # Main funding contract
│   │   └── fa_utils.move       # Fungible Asset utilities
│   ├── tests/                  # Unit tests
│   ├── Move.toml              # Move configuration
│   └── .gitignore
├── frontend/                   # React frontend
│   ├── components/            # UI components
│   ├── entry-functions/       # Blockchain transaction functions
│   ├── view-functions/        # Blockchain read functions
│   ├── types/                 # TypeScript type definitions
│   └── App.tsx               # Main application component
├── .env                       # Environment variables
└── README.md
```

## Smart Contract Features

### Key Functions
- `create_funding_request()` - Create new funding requests
- `donate()` - Donate to existing requests
- `withdraw_funds()` - Withdraw funds (approved wallets only)
- `get_funding_request()` - View request details
- `get_all_funding_requests()` - List all requests

### Security Features
- Only approved wallets can withdraw funds
- Deadline enforcement for donations
- Status tracking (Active, Funded, Completed, Cancelled)
- Event emission for transparency

## Setup Instructions

### Prerequisites
- Aptos CLI installed
- Node.js and npm
- Aptos wallet (Petra, Martian, etc.)

### 1. Smart Contract Development

1. **Compile the contract**:
   ```bash
   cd contract
   aptos move compile --dev
   ```

2. **Run tests**:
   ```bash
   aptos move test --dev
   ```

3. **Set up admin account**:
   ```bash
   aptos init --network testnet
   ```

4. **Deploy to testnet**:
   ```bash
   aptos move deploy-object --address-name fundsmart --assume-yes
   ```

### 2. Frontend Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   ```bash
   cp .env.example .env
   ```
   
   Update `.env` with:
   ```
   VITE_APTOS_API_KEY=your_api_key_here
   VITE_MODULE_ADDRESS=your_deployed_contract_address
   VITE_APP_NETWORK=testnet
   ```

3. **Start development server**:
   ```bash
   npm run dev
   ```

## Using FundSmart

### For Project Creators
1. Connect your Aptos wallet
2. Click "Create Funding Request"
3. Fill in project details:
   - Title and description
   - Funding goal (in APT)
   - Deadline
   - Approved wallet addresses for withdrawals
4. Submit the transaction
5. Manage your project and withdraw funds as approved

### For Donors
1. Connect your Aptos wallet
2. Browse active funding requests
3. Click "Donate" on projects you want to support
4. Enter donation amount and confirm transaction
5. Track your contributions and project progress

### Transparency Features
- Real-time funding progress tracking
- Complete transaction history
- Approved wallet verification
- Project status updates

## API Key Setup

1. Visit [Aptos Build](https://build.aptos.dev)
2. Create an account and organization
3. Generate API keys for testnet
4. Add the API key to your `.env` file

## Supported Assets

- **APT**: Native Aptos token
- **USDC**: USD Coin (Testnet)
- **USDT**: Tether USD (Testnet)

## Testing

### Smart Contract Tests
```bash
cd contract
aptos move test --dev
```

### Frontend Development
```bash
npm run dev    # Start development server
npm run build  # Build for production
npm run lint   # Run ESLint
```

## Development Workflow

1. **Contract Changes**: Modify `.move` files → compile → test → deploy
2. **Frontend Changes**: Update React components → test locally → build
3. **Integration**: Update contract addresses in frontend environment

## Security Considerations

- Funds are held in creator's account (simplified version)
- Only approved wallets can withdraw funds
- Deadline enforcement prevents late donations
- All transactions are recorded on-chain for transparency

## Built-in NPM Scripts

The template includes several helpful npm scripts:

- `npm run dev` - Start the frontend development server
- `npm run build` - Build the frontend for production
- `npm run lint` - Run ESLint
- `npm run move:compile` - Compile Move contracts
- `npm run move:test` - Run Move unit tests
- `npm run move:publish` - Publish Move contracts
- `npm run deploy` - Deploy to Vercel

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make changes and test thoroughly
4. Submit a pull request

## License

Apache 2.0 License

## Support

For issues and questions:
- Check the Aptos documentation: https://aptos.dev
- Review Move language guide: https://move-language.github.io/move/
- Aptos Discord community

---

Built with ❤️ on Aptos blockchain using the Fungible Asset Standard.