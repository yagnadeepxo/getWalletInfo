const axios = require("axios");

// Get API token and trim whitespace (support both ANKR_API_KEY and ANKR_API_TOKEN)
const ANKR_API_TOKEN = (process.env.ANKR_API_KEY || process.env.ANKR_API_TOKEN || "").trim();
const ANKR_RPC_URL = ANKR_API_TOKEN
  ? `https://rpc.ankr.com/multichain/${ANKR_API_TOKEN}`
  : "https://rpc.ankr.com/multichain";

// Log API token status (without exposing the actual token)
if (!ANKR_API_TOKEN) {
  console.warn("Warning: ANKR_API_KEY or ANKR_API_TOKEN not found in environment variables");
  console.warn("Please ensure your .env file contains: ANKR_API_KEY=your_token_here");
} else {
  console.log(`Ankr API token loaded: ${ANKR_API_TOKEN.substring(0, 10)}... (length: ${ANKR_API_TOKEN.length})`);
}

/**
 * Service to interact with Ankr RPC API
 */
class AnkrService {
  /**
   * Get account balance for a wallet address
   * @param {Object} params - Request parameters
   * @param {string|string[]} params.blockchain - Blockchain(s) to query
   * @param {string} params.walletAddress - Wallet address to query
   * @param {boolean} params.onlyWhitelisted - Only show whitelisted tokens (default: true)
   * @param {number} params.pageSize - Number of results (default: all)
   * @param {string} params.pageToken - Page token for pagination
   * @param {boolean} params.nativeFirst - Sort native token first (default: false)
   * @returns {Promise<Object>} Account balance data
   */
  async getAccountBalance(params) {
    const { blockchain, walletAddress, onlyWhitelisted = true, pageSize, pageToken, nativeFirst } = params;

    if (!walletAddress) {
      throw new Error("walletAddress is required");
    }

    const requestBody = {
      jsonrpc: "2.0",
      method: "ankr_getAccountBalance",
      params: {
        walletAddress,
      },
      id: 1,
    };

    // Add optional parameters
    if (blockchain) {
      requestBody.params.blockchain = blockchain;
    }
    if (onlyWhitelisted !== undefined) {
      requestBody.params.onlyWhitelisted = onlyWhitelisted;
    }
    if (pageSize !== undefined) {
      requestBody.params.pageSize = pageSize;
    }
    if (pageToken) {
      requestBody.params.pageToken = pageToken;
    }
    if (nativeFirst !== undefined) {
      requestBody.params.nativeFirst = nativeFirst;
    }

    try {
      const response = await axios.post(ANKR_RPC_URL, requestBody, {
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (response.data.error) {
        throw new Error(response.data.error.message || "Ankr API error");
      }

      return response.data.result;
    } catch (error) {
      if (error.response) {
        const status = error.response.status;
        const statusText = error.response.statusText;
        const errorData = error.response.data;
        
        // Provide more detailed error information
        let errorMessage = `Ankr API error: ${status} ${statusText}`;
        if (errorData?.error?.message) {
          errorMessage += ` - ${errorData.error.message}`;
        } else if (errorData?.error) {
          errorMessage += ` - ${JSON.stringify(errorData.error)}`;
        }
        
        // Log full error for debugging
        console.error("Ankr API Error Details:", {
          status,
          statusText,
          url: ANKR_RPC_URL.replace(ANKR_API_TOKEN, "***"),
          error: errorData,
        });
        
        throw new Error(errorMessage);
      }
      throw error;
    }
  }

  /**
   * Get token price
   * @param {Object} params - Request parameters
   * @param {string} params.blockchain - Blockchain to query (required)
   * @param {string} params.contractAddress - Token contract address (optional, if not provided returns native coin price)
   * @returns {Promise<Object>} Token price data
   */
  async getTokenPrice(params) {
    const { blockchain, contractAddress } = params;

    if (!blockchain) {
      throw new Error("blockchain is required");
    }

    const requestBody = {
      jsonrpc: "2.0",
      method: "ankr_getTokenPrice",
      params: {
        blockchain,
      },
      id: 1,
    };

    // Add optional contract address
    if (contractAddress) {
      requestBody.params.contractAddress = contractAddress;
    }

    try {
      const response = await axios.post(ANKR_RPC_URL, requestBody, {
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (response.data.error) {
        throw new Error(response.data.error.message || "Ankr API error");
      }

      return response.data.result;
    } catch (error) {
      if (error.response) {
        const status = error.response.status;
        const statusText = error.response.statusText;
        const errorData = error.response.data;
        
        // Provide more detailed error information
        let errorMessage = `Ankr API error: ${status} ${statusText}`;
        if (errorData?.error?.message) {
          errorMessage += ` - ${errorData.error.message}`;
        } else if (errorData?.error) {
          errorMessage += ` - ${JSON.stringify(errorData.error)}`;
        }
        
        // Log full error for debugging
        console.error("Ankr API Error Details:", {
          status,
          statusText,
          url: ANKR_RPC_URL.replace(ANKR_API_TOKEN, "***"),
          error: errorData,
        });
        
        throw new Error(errorMessage);
      }
      throw error;
    }
  }
}

module.exports = new AnkrService();

