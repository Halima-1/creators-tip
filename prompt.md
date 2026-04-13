# Creator Tip Jar Web App - Project Specification

## Project Overview

Build a modern web application that enables content creators to receive instant cryptocurrency payments through a customizable tip jar interface. The app integrates Stellar blockchain (XLM and USDC) for fast, low-cost transactions and provides creators with real-time visibility into their incoming tips through an interactive dashboard.

**Tech Stack:** React/TypeScript, Stellar SDK (Horizon & Freighter), Real-time Data Visualization

---

## Core Features

### 1. **Creator Setup & Authentication**

- **Freighter Wallet Integration**
  - One-click Stellar wallet authentication via Freighter SDK
  - Automatic account detection and validation
  - Secure session management (no private key handling on backend)
  - Support for both public and test networks

- **Creator Profile Management**
  - Custom creator name and display photo
  - Unique public-facing tip jar URL/subdomain
  - Editable tip messaging and branding
  - Account creation with email verification (optional)

### 2. **Dynamic QR Code & Payment Link Generation**

- **QR Code Creation**
  - Generate unique QR codes linking to creator's tip jar
  - Encode Stellar payment URIs (stellar:// protocol)
  - Customizable QR code styling (colors, logo embedding)
  - One-click download/share functionality

- **Payment Links**
  - Generate shareable payment links with preset amounts
  - Create custom multi-option tip buttons ($1, $5, $10, custom)
  - Deep links compatible with mobile wallets
  - Short URL generation for social media sharing

### 3. **Instant Payment Processing**

- **Stellar XLM & USDC Support**
  - Accept payments in native XLM (Stellar Lumens)
  - Accept USDC stablecoin on Stellar network
  - Automatic denomination conversion display (XLM ↔ USD)
  - Multi-currency tip button options

- **Freighter-Powered Transactions**
  - User-initiated payment via Freighter wallet extension/app
  - Popup confirmation with transaction details
  - Real-time fee estimation
  - Transaction signing and broadcast via Freighter SDK

- **Payment States & Feedback**
  - Loading state during transaction submission
  - Success confirmation with transaction hash
  - Error handling with user-friendly messages
  - Retry logic for failed submissions

### 4. **Real-Time Transaction Dashboard**

- **Live Transaction Feed**
  - Display incoming tips with timestamps
  - Show sender wallet address (truncated for privacy)
  - Display tip amount in both XLM/USDC and equivalent USD
  - Custom donor messages/names (if provided)
  - Real-time updates (< 5 second latency)

- **Horizon Integration for Transaction Polling**
  - Query Stellar Horizon API for creator's account transactions
  - Filter for payments to creator's wallet address
  - Parse transaction memo for donor information
  - Detect both XLM native payments and USDC trust line payments
  - Implement efficient polling strategy (avoid rate limiting)

- **Analytics & Stats**
  - Total tips received (session & all-time)
  - Total amount in XLM and USD equivalent
  - Average tip size
  - Tip frequency graph (tips per hour/day)
  - Top donor list (by total amount)
  - Conversion rate: views to tips (if traffic tracking enabled)

- **Dashboard Display Options**
  - Fullscreen widget mode (for stream overlays, embedded displays)
  - Compact card view for dashboard
  - Animated notification alerts for new tips
  - Sound/visual notifications (toggle on/off)
  - Export transaction history (CSV/JSON)

### 5. **User Experience**

- **Public Tip Jar Page**
  - Creator branding and profile display
  - Large, prominent tip buttons (XLM, USDC, custom amounts)
  - QR code display for mobile wallet scanning
  - Live transaction feed showing recent tips
  - Optional custom HTML/CSS for creator styling

- **Creator Dashboard**
  - Protected dashboard (Freighter auth-protected)
  - Real-time transaction activity
  - Creator settings (name, description, accepted currencies)
  - Analytics charts and statistics
  - QR code & link management
  - Withdrawal management (optional)

- **Mobile Responsiveness**
  - Fully mobile-optimized interface
  - Touch-friendly buttons and interactions
  - Responsive QR code sizing
  - Mobile wallet deep-linking support

---

## Technical Implementation Details

### Frontend Architecture

```
/src
  /pages
    - CreatorTipJar.tsx         # Public-facing tip jar page
    - Dashboard.tsx              # Creator dashboard
    - Setup.tsx                  # Initial creator setup
    - NotFound.tsx
  
  /components
    - WalletAuth.tsx            # Freighter login/logout
    - TipButtons.tsx            # Customizable tip options
    - QRCodeDisplay.tsx         # QR generation & download
    - TransactionFeed.tsx       # Live transaction list
    - DashboardStats.tsx        # Analytics & charts
    - PaymentModal.tsx          # Transaction confirmation
    
  /hooks
    - useFreighter.ts           # Freighter SDK wrapper
    - useHorizon.ts             # Horizon API polling
    - useTransactions.ts        # Transaction state management
    
  /services
    - stellarService.ts         # Stellar SDK utilities
    - horizonService.ts         # Horizon API calls
    - qrService.ts              # QR code generation
```

### Freighter SDK Integration

```typescript
// Wallet Authentication
- freighter.getPublicKey()     // Get creator's Stellar address
- freighter.isConnected()      // Check wallet connection
- freighter.signTransaction()  // Sign payment transactions

// Transaction Building
- Build XLM payment operation
- Build USDC trust line + payment (if first time)
- Include memo with donor name/message
- Submit to Stellar network
```

### Horizon Integration

```typescript
// Transaction Polling Strategy
1. Query creator's account: GET /accounts/{creator_address}
2. Fetch payments to creator: GET /accounts/{creator_address}/payments
3. Filter for XLM and USDC assets
4. Parse transaction memos for donor info
5. Poll every 4-5 seconds for real-time updates
6. Cache recent transactions to avoid redundant calls
7. Implement exponential backoff on rate limits
```

### Payment Flow

1. **Tip Jar Page Loads**
   - Fetch creator profile data
   - Initialize Horizon polling for recent transactions
   - Display static tip buttons and QR code

2. **User Clicks Tip Button**
   - Open Freighter wallet modal
   - User confirms payment in Freighter
   - Submit transaction to Stellar network
   - Show success/error feedback

3. **Dashboard Detects Transaction**
   - Horizon API detects new payment to creator
   - Parse memo field for donor name
   - Update transaction feed in real-time
   - Update aggregate statistics

4. **Creator Views Dashboard**
   - See live feed of incoming tips
   - View analytics and statistics
   - Export or share transaction data

---

## API & Service Requirements

### Stellar Horizon API
- Base URL: `https://horizon.stellar.org` (mainnet) or testnet equivalent
- Required endpoints:
  - `GET /accounts/{id}` - Account details
  - `GET /accounts/{id}/payments` - Transaction history
  - `POST /transactions` - Submit signed transactions
  - `GET /ledgers` - Current network info

### External Services (Optional)
- **Price Feed API** (CoinGecko, Kraken): Real-time XLM/USD conversion
- **QR Code Service**: Built-in (qrcode.react) or external
- **Database** (optional): Firebase/Supabase for creator profiles

---

## Data Models

### Creator Profile
```typescript
interface Creator {
  id: string;
  walletAddress: string;
  displayName: string;
  displayPhoto?: string;
  bio?: string;
  acceptedAssets: ['XLM' | 'USDC'][];
  tipMessage?: string;
  createdAt: timestamp;
  updatedAt: timestamp;
}
```

### Transaction Record
```typescript
interface Transaction {
  id: string;
  from: string;                // Sender address
  to: string;                  // Creator address
  amount: number;              // XLM or USDC amount
  asset: 'XLM' | 'USDC';
  memo?: string;               // Donor name or message
  timestamp: timestamp;
  txHash: string;             // Stellar transaction hash
  status: 'pending' | 'success' | 'failed';
}
```

### Dashboard Stats
```typescript
interface DashboardStats {
  totalTips: number;
  totalAmountXLM: number;
  totalAmountUSD: number;
  averageTip: number;
  tipsPerHour: number;
  topDonors: Array<{name: string; amount: number}>;
  recentTransactions: Transaction[];
}
```

---

## Security & Best Practices

### Security Measures
1. **No Private Keys on Server**
   - All signing via Freighter SDK (client-side only)
   - No key storage or transmission to backend

2. **Session Management**
   - Use Freighter's built-in session handling
   - Verify wallet signature for sensitive operations
   - Short-lived JWT tokens if backend auth needed

3. **Input Validation**
   - Validate Stellar addresses format
   - Sanitize memo fields to prevent injection
   - Rate-limit Horizon API queries per IP

4. **HTTPS & API Security**
   - Force HTTPS for all connections
   - CORS policies for API endpoints
   - Implement request signing for backend calls

### Performance Optimization
1. **Horizon Polling**
   - Implement request deduplication
   - Cache transaction history locally
   - Use WebSocket for real-time updates (optional)
   - Batch API requests

2. **Frontend Optimization**
   - Lazy-load dashboard components
   - Memoize expensive calculations
   - Debounce Horizon API calls

3. **UX Optimization**
   - Optimistic UI updates for transactions
   - Error boundaries for component failures
   - Retry mechanisms with exponential backoff

---

## Development Roadmap

### Phase 1: MVP (Week 1-2)
- [x] Freighter wallet authentication
- [x] Creator profile setup
- [x] Single tip button with XLM payment
- [x] Basic transaction display
- [x] Horizon polling for new transactions

### Phase 2: Enhanced Features (Week 3-4)
- [x] USDC support with trust line setup
- [x] Multiple tip amounts/buttons
- [x] QR code generation & download
- [x] Real-time dashboard with stats
- [x] Mobile responsiveness

### Phase 3: Polish & Advanced (Week 5-6)
- [x] Creator branding customization
- [x] Advanced analytics (charts, graphs)
- [x] Export transaction history
- [x] Widget/embed mode for streamers
- [x] Email notifications (optional)
- [x] Withdrawal management (optional)

---

## Testing Checklist

- [ ] Freighter wallet connects/authenticates successfully
- [ ] XLM tip payment completes end-to-end
- [ ] USDC trust line created automatically on first payment
- [ ] USDC tip payment completes
- [ ] Horizon polling detects new transactions < 5 seconds
- [ ] Transaction memo correctly parsed and displayed
- [ ] QR code generates and scans to correct payment link
- [ ] Dashboard loads without Freighter (read-only mode)
- [ ] Mobile view fully responsive
- [ ] Error handling for failed transactions
- [ ] Rate limit handling for Horizon API
- [ ] USD conversion rates update correctly
- [ ] Multiple concurrent tips handled correctly
- [ ] Session persists across page refreshes

---

## Deployment Considerations

- **Frontend Hosting**: Vercel, Netlify, or GitHub Pages
- **Backend (if needed)**: Node.js/Express on AWS Lambda, Railway, or Render
- **Database**: Firebase Firestore, Supabase PostgreSQL, or MongoDB Atlas
- **Environment Configuration**:
  - Mainnet vs Testnet Stellar network
  - Freighter network settings
  - API endpoints and rate limits
  - Price feed API keys

---

## Success Metrics

1. **Functional Completeness**
   - All core features implemented and tested
   - Zero critical bugs in payment flow
   - Sub-5-second transaction detection

2. **User Experience**
   - Mobile fully responsive
   - Page load time < 3 seconds
   - Transaction completion rate > 95%

3. **Scalability**
   - Handles 100+ concurrent users
   - Supports real-time updates for 10+ creators simultaneously
   - No Horizon API rate limiting issues

---

## Resources & References

- **Stellar Documentation**: https://developers.stellar.org/
- **Horizon API Reference**: https://developers.stellar.org/api/introduction/
- **Freighter SDK**: https://github.com/stellar/freighter-api
- **JavaScript Stellar SDK**: https://github.com/stellar/js-stellar-sdk
- **QR Code Library**: https://www.npmjs.com/package/qrcode.react

---

## Notes

- Ensure all Stellar addresses are validated for correctness
- Test extensively on Stellar testnet before mainnet deployment
- Monitor Horizon rate limits (3600 requests/hour per IP)
- Consider implementing a backend microservice for high-volume polling
- Keep Freighter SDK updated for latest security patches
