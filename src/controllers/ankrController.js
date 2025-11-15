const ankrService = require("../services/ankrService");
const { transformBalanceDataToCTOFormat } = require("../utils/transformBalanceData");

/**
 * Controller for Ankr API endpoints
 */
class AnkrController {
  /**
   * Get account balance
   * GET /api/ankr/account-balance?walletAddress=0x...&blockchain=eth
   */
  async getAccountBalance(req, res) {
    try {
      const {
        blockchain,
        walletAddress,
        onlyWhitelisted,
        pageSize,
        pageToken,
        nativeFirst,
      } = req.query;

      // Validate required parameters
      if (!walletAddress) {
        return res.status(400).json({
          error: "walletAddress is required",
        });
      }

      // Parse blockchain - can be single string or comma-separated
      let parsedBlockchain = blockchain;
      if (blockchain && typeof blockchain === "string" && blockchain.includes(",")) {
        parsedBlockchain = blockchain.split(",").map((chain) => chain.trim());
      }

      // Parse boolean parameters
      let parsedOnlyWhitelisted = onlyWhitelisted;
      if (onlyWhitelisted !== undefined) {
        parsedOnlyWhitelisted = onlyWhitelisted === "true" || onlyWhitelisted === true;
      }

      let parsedNativeFirst = nativeFirst;
      if (nativeFirst !== undefined) {
        parsedNativeFirst = nativeFirst === "true" || nativeFirst === true;
      }

      // Parse pageSize to number
      let parsedPageSize = pageSize;
      if (pageSize !== undefined) {
        parsedPageSize = parseInt(pageSize, 10);
        if (isNaN(parsedPageSize)) {
          return res.status(400).json({
            error: "pageSize must be a valid number",
          });
        }
      }

      const result = await ankrService.getAccountBalance({
        blockchain: parsedBlockchain,
        walletAddress,
        onlyWhitelisted: parsedOnlyWhitelisted,
        pageSize: parsedPageSize,
        pageToken,
        nativeFirst: parsedNativeFirst,
      });

      // Transform Ankr API response to CTO required format
      const transformedData = transformBalanceDataToCTOFormat(result, walletAddress);

      res.status(200).json(transformedData);
    } catch (error) {
      console.error("Error getting account balance:", error);
      res.status(500).json({
        success: false,
        error: error.message || "Internal server error",
      });
    }
  }

  /**
   * Get token price
   * GET /api/ankr/token-price?blockchain=eth&contractAddress=0x...
   */
  async getTokenPrice(req, res) {
    try {
      const { blockchain, contractAddress } = req.query;

      // Validate required parameters
      if (!blockchain) {
        return res.status(400).json({
          error: "blockchain is required",
        });
      }

      const result = await ankrService.getTokenPrice({
        blockchain,
        contractAddress,
      });

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      console.error("Error getting token price:", error);
      res.status(500).json({
        success: false,
        error: error.message || "Internal server error",
      });
    }
  }
}

module.exports = new AnkrController();

