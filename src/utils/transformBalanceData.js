/**
 * Transform Ankr API balance response to CTO required format
 * @param {Object} ankrData - Ankr API response data
 * @param {string} walletAddress - Wallet address
 * @returns {Object} Transformed data in CTO format
 */
function transformBalanceDataToCTOFormat(ankrData, walletAddress) {
  const { assets = [], totalBalanceUsd = "0" } = ankrData;

  // Initialize tokenInfo structure grouped by network
  const tokenInfo = {};
  const tokenList = [];

  // Process each asset
  assets.forEach((asset) => {
    const {
      blockchain,
      tokenName,
      tokenSymbol,
      tokenDecimals = 18,
      tokenType,
      contractAddress,
      balance,
      balanceRawInteger,
      balanceUsd = "0",
      tokenPrice = "0",
      thumbnail = "",
    } = asset;

    // Map blockchain names to network names (use blockchain as network)
    const network = blockchain || "unknown";

    // Only process ERC20 tokens (with contractAddress) for tokenInfo
    // Native tokens are NOT included in tokenInfo
    if (contractAddress && tokenType !== "NATIVE") {
      // Initialize network in tokenInfo if not exists
      if (!tokenInfo[network]) {
        tokenInfo[network] = {};
      }

      const tokenAddressLower = contractAddress.toLowerCase();
      
      // Check if token already exists (might have multiple implementations)
      if (tokenInfo[network][tokenAddressLower]) {
        // Token exists, check if this implementation already exists
        const existingImpl = tokenInfo[network][tokenAddressLower].implementations.find(
          (impl) => impl.chain_id === network && impl.address === tokenAddressLower
        );
        
        if (!existingImpl) {
          // Add new implementation
          tokenInfo[network][tokenAddressLower].implementations.push({
            chain_id: network,
            address: tokenAddressLower,
            decimals: tokenDecimals,
          });
        }
      } else {
        // New token, add to tokenInfo
        tokenInfo[network][tokenAddressLower] = {
          name: tokenName || "",
          symbol: tokenSymbol || "",
          icon: thumbnail ? { url: thumbnail } : null,
          flags: {
            verified: false, // Ankr doesn't provide verification status
          },
          implementations: [
            {
              chain_id: network,
              address: tokenAddressLower,
              decimals: tokenDecimals,
            },
          ],
          decimals: tokenDecimals,
          network: network,
        };
      }
    }

    // Add to tokenList (all tokens including native)
    const balanceNum = parseFloat(balance || "0");
    const priceNum = parseFloat(tokenPrice || "0");
    const valueNum = parseFloat(balanceUsd || "0");

    tokenList.push({
      tokenAddress: contractAddress || "", // Empty string for native tokens
      quantity: {
        raw: balanceRawInteger || "0",
        calculated: balanceNum,
      },
      price: {
        usd: priceNum,
      },
      value: valueNum,
      changes: {
        "1d": {
          usd: 0, // Not available from Ankr API
          percent: 0, // Not available from Ankr API
        },
      },
      network: network,
    });
  });

  // Calculate total USD value
  const totalUSDValue = parseFloat(totalBalanceUsd || "0");

  return {
    status: 1,
    message: "SUCCESS",
    data: {
      tokenInfo: tokenInfo,
      tokenList: tokenList,
      totalUSDValue: totalUSDValue,
    },
  };
}

module.exports = {
  transformBalanceDataToCTOFormat,
};

