/* Padhaus — network registry (multi-chain).
 *
 * The SINGLE source of truth for the front end's networks. Every page
 * (index / launch / token) reads from here via app.js — no chain ID, RPC,
 * or factory address is hardcoded in the pages anymore.
 *
 * Adding a new EVM chain = add one entry to PADHAUS_CHAINS (+ its display
 * order in PADHAUS_CHAIN_ORDER). Entry format:
 *
 *   chainId        number        EVM network ID.
 *   name           string        Display name (dropdown, badge, wallet).
 *   rpcUrl         string|null   Public RPC for on-chain reads.
 *                                null = no public RPC available yet.
 *   factoryAddress string|null   LaunchpadFactory address on this chain.
 *                                null = NOT deployed yet: the UI marks it
 *                                "not deployed yet" and disables all write
 *                                actions (launch / buy / sell).
 *   stakingAddress string|null   PhausStaking address on this chain.
 *                                null = staking is not live on this chain
 *                                yet: the stake page shows a clean
 *                                "not live yet" state.
 *   stakingTokenAddress string|null
 *                                The token staked on this chain ($PHAUS,
 *                                once it launches).
 *   nativeSymbol   string        Native coin symbol (ETH, BNB, …).
 *   nativeName     string        Native coin name (for wallet_addEthereumChain).
 *   explorerUrl    string|null   Block explorer (null if not yet verified).
 *   accent         string        Brand accent for this chain: app.js sets
 *                                it as the --accent CSS variable while the
 *                                chain is active (Robinhood lime, BSC gold,
 *                                Base blue). Ahmad's idea, 2026-12-05.
 *   accentText     string        Foreground color on accent surfaces.
 *   accentLight    string        Accent shade used in light theme (the
 *                                bright dark-theme accent is unreadable
 *                                as text on white).
 *
 * Per-chain deploy presets (curve parameters, router, deployer key) live
 * in the chains/ folder at the project root — see chains/README.md.
 */
const PADHAUS_CHAINS = {
  // OFFICIAL factory deployed 2026-11-25 from the official deployer wallet
  // (see deployment-robinhood-chain.json). Registered here on Ahmad's order
  // 2026-11-25 01:30 WIB but NOT published yet — this file only goes live
  // when the site repo is synced + pushed, which waits for his go.
  4663: {
    chainId: 4663,
    accent: "#98ee54",
    accentLight: "#4d9f0c",
    accentText: "#111111",
    name: "Robinhood Chain",
    rpcUrl: "https://rpc.mainnet.chain.robinhood.com",
    rpcUrls: [
      "https://rpc.mainnet.chain.robinhood.com",
      "https://robinhood-rpc.publicnode.com",
      "https://robinhood.drpc.org",
      "https://robinhood.rpc.pinax.network"
    ],
    factoryAddress: "0x54F804803C71aDA30e32c72EFEd0D52109004752",
    // Staking for the official $PHAUS (see below) is NOT
    // live yet. The earlier staking contract is bound to the retired
    // first $PHAUS contract, so it is deliberately not wired here:
    // pointing it at the new CA would break or mislead the stake page.
    stakingAddress: null,
    stakingTokenAddress: null,
    nativeSymbol: "ETH",
    nativeName: "Ether",
    explorerUrl: "https://robinhoodchain.blockscout.com",
  },
  // OFFICIAL factory deployed 2026-12-08 from the official deployer wallet
  // (see deployment-bsc-mainnet.json in launchpad-proto).
  56: {
    chainId: 56,
    accent: "#f0b90b",
    accentLight: "#a87b05",
    accentText: "#111111",
    name: "Binance Smart Chain",
    rpcUrl: "https://bsc-dataseed.bnbchain.org",
    rpcUrls: [
      "https://bsc-dataseed.bnbchain.org",
      "https://bsc-dataseed1.bnbchain.org",
      "https://bsc-rpc.publicnode.com",
      "https://bsc-dataseed.binance.org"
    ],
    factoryAddress: "0x54F804803C71aDA30e32c72EFEd0D52109004752",
    stakingAddress: null,
    stakingTokenAddress: null,
    nativeSymbol: "BNB",
    nativeName: "BNB",
    explorerUrl: "https://bscscan.com",
  },
  // OFFICIAL factory deployed 2026-12-08 from the official deployer wallet
  // (see deployment-base.json in launchpad-proto).
  8453: {
    chainId: 8453,
    accent: "#0052ff",
    accentLight: "#0052ff",
    accentText: "#ffffff",
    name: "Base Chain",
    rpcUrl: "https://mainnet.base.org",
    rpcUrls: [
      "https://mainnet.base.org",
      "https://base-rpc.publicnode.com",
      "https://1rpc.io/base"
    ],
    factoryAddress: "0x54F804803C71aDA30e32c72EFEd0D52109004752",
    stakingAddress: null,
    stakingTokenAddress: null,
    nativeSymbol: "ETH",
    nativeName: "Ether",
    explorerUrl: "https://basescan.org",
  }
};

/* Display order in the network switcher dropdown (default chain first). */
const PADHAUS_CHAIN_ORDER = [4663, 8453, 56];

/* Active chain when the user has never picked one. */
const PADHAUS_DEFAULT_CHAIN_ID = 4663;

/* Tokens hidden from the site's listings. They still exist on-chain;
 * the web simply never displays them. Keys are chain ids, values are
 * lowercase token addresses. */
const PADHAUS_HIDDEN_TOKENS = {
  // Duplicate Hugemon Protocol ($HGN) created when a successful launch
  // looked failed in the wallet browser. The first launch below is the
  // official one Ahmad chose; this second contract still exists on-chain
  // (contracts cannot be deleted) but is hidden everywhere on the site.
  4663: [
    "0xa8a7d6d18b7433b28cd3ba154f7eb8de333f681d",
    // Retired first $PHAUS launched on Padhaus. Ahmad sold out and
    // relaunched $PHAUS; the old contract still exists
    // on-chain but must not appear anywhere on the site.
    "0x7270c541565239c8ac807f632874f418081c87b6"
  ],
  // padhaus.fun ($padhaus) launched on Base by an outside deployer.
  // Hidden from the site on Ahmad's order 2026-12-21. This address is
  // the same as the official $HGN on Robinhood Chain above; hiding is
  // per chain, so $HGN on 4663 stays visible.
  8453: [
    "0xaac0962f9663060f2d763035e6302d116021e5a4"
  ]
};

/* Direct links to a hidden duplicate land on the official token instead
 * of showing a second, competing page for the same launch. */
const PADHAUS_HIDDEN_TOKEN_REDIRECTS = {
  4663: {
    "0xa8a7d6d18b7433b28cd3ba154f7eb8de333f681d":
      "0xaac0962f9663060f2d763035e6302d116021e5a4"
  }
};

/* Official $PHAUS contract on Robinhood Chain
 * 2026-12-21, replacing the retired first Padhaus-curve contract.
 * Staking for this contract is not live yet. */
const PADHAUS_OFFICIAL_PHAUS = {
  chainId: 4663,
  chainName: "Robinhood Chain",
  address: "0x56b71e4dcd56049df630258e7770e54f704586a0"
};
