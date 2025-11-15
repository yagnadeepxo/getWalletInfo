const express = require("express");
const ankrController = require("../controllers/ankrController");

const router = express.Router();

/**
 * @route   GET /api/ankr/account-balance
 * @desc    Get account balance for a wallet address
 * @access  Public
 * @query   walletAddress (required) - Wallet address to query
 * @query   blockchain (optional) - Single chain or comma-separated chains
 * @query   onlyWhitelisted (optional) - Only show whitelisted tokens (default: true)
 * @query   pageSize (optional) - Number of results
 * @query   pageToken (optional) - Page token for pagination
 * @query   nativeFirst (optional) - Sort native token first (default: false)
 */
router.get("/account-balance", ankrController.getAccountBalance.bind(ankrController));

/**
 * @route   GET /api/ankr/token-price
 * @desc    Get token price in USD
 * @access  Public
 * @query   blockchain (required) - Blockchain to query
 * @query   contractAddress (optional) - Token contract address
 */
router.get("/token-price", ankrController.getTokenPrice.bind(ankrController));

module.exports = router;

