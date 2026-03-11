// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title PDSModule — AnnaPurna
 * @author ProofIndia Team
 * @notice Public Distribution System (PDS) module for the AnnaPurna sub-platform.
 *
 *  Key features:
 *  - Registers and manages whitelisted Fair Price Shop (FPS) dealers
 *  - Mints monthly grain quotas for ZKP-verified citizens
 *  - Citizens claim rations ONLY through a whitelisted FPS dealer
 *  - Simulates CBDC-style targeted subsidy: subsidy flow is blocked if
 *    the receiving FPS is not whitelisted (prevents leakage)
 *  - Full on-chain audit trail via events
 *
 * @dev Imports ProofIndiaCore for identity and role checks.
 */

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "./ProofIndiaCore.sol";

contract PDSModule is AccessControl, Pausable, ReentrancyGuard {

    // -------------------------------------------------------------------------
    // Roles (mirrors ProofIndiaCore to allow independent deployment)
    // -------------------------------------------------------------------------

    bytes32 public constant ADMIN_ROLE  = DEFAULT_ADMIN_ROLE;
    bytes32 public constant DEALER_ROLE = keccak256("DEALER_ROLE");

    // -------------------------------------------------------------------------
    // Constants — monthly entitlement per verified citizen (in kg × 100 for precision)
    // -------------------------------------------------------------------------

    /// @notice 5 kg of rice per month (represented as 500 to allow 2 decimal places)
    uint256 public constant MONTHLY_RICE_KG  = 500;

    /// @notice 5 kg of wheat per month
    uint256 public constant MONTHLY_WHEAT_KG = 500;

    // -------------------------------------------------------------------------
    // Data Structures
    // -------------------------------------------------------------------------

    /**
     * @notice Monthly quota record for a citizen.
     * @param rice             Remaining rice in current cycle (÷100 = kg)
     * @param wheat            Remaining wheat in current cycle
     * @param lastClaimMonth   Month number (block.timestamp / 30 days) of last claim reset
     * @param totalClaimed     Cumulative grains claimed (for analytics)
     */
    struct Quota {
        uint256 rice;
        uint256 wheat;
        uint256 lastClaimMonth;
        uint256 totalClaimed;
    }

    /**
     * @notice FPS dealer record.
     * @param name             Dealer shop name
     * @param location         Physical location string
     * @param isActive         Whether the dealer is currently whitelisted
     * @param registeredAt     Registration timestamp
     * @param totalTransacted  Total grains dispensed (rice + wheat, for reporting)
     */
    struct FPSDealer {
        string  name;
        string  location;
        bool    isActive;
        uint256 registeredAt;
        uint256 totalTransacted;
    }

    // -------------------------------------------------------------------------
    // State Variables
    // -------------------------------------------------------------------------

    /// @notice Reference to the core identity registry
    ProofIndiaCore public immutable core;

    /// @notice Citizen address → their current quota
    mapping(address => Quota) private _quotas;

    /// @notice FPS dealer address → dealer record
    mapping(address => FPSDealer) private _dealers;

    /// @notice Subsidy pool per FPS dealer (simulated CBDC balance, in smallest unit)
    /// @dev In production this would hook into an actual CBDC/e-Rupee contract
    mapping(address => uint256) private _subsidyBalance;

    /// @notice Tracks all whitelisted dealer addresses for enumeration
    address[] private _dealerList;

    /// @notice Total ration claims processed
    uint256 public totalClaims;

    // -------------------------------------------------------------------------
    // Events
    // -------------------------------------------------------------------------

    /// @notice Emitted every time a citizen successfully claims rations
    event RationClaimed(
        address indexed citizen,
        address indexed fps,
        uint256 riceAmount,
        uint256 wheatAmount,
        uint256 timestamp
    );

    /// @notice Emitted when a new FPS dealer is registered
    event DealerRegistered(
        address indexed dealer,
        string  name,
        string  location,
        uint256 timestamp
    );

    /// @notice Emitted when a dealer's active status changes
    event DealerStatusChanged(
        address indexed dealer,
        bool    isActive,
        address indexed changedBy,
        uint256 timestamp
    );

    /// @notice Emitted when a citizen's monthly quota is refreshed/minted
    event QuotaMinted(
        address indexed citizen,
        uint256 rice,
        uint256 wheat,
        uint256 month,
        uint256 timestamp
    );

    /// @notice Simulated CBDC subsidy transfer from government to FPS
    event SubsidyTransferred(
        address indexed fps,
        uint256 amount,
        uint256 timestamp
    );

    // -------------------------------------------------------------------------
    // Modifiers
    // -------------------------------------------------------------------------

    /// @dev Reverts if caller does not have the specified role
    modifier onlyRole(bytes32 role) override {
        _checkRole(role, msg.sender);
        _;
    }

    /// @dev Reverts if the given FPS address is not an active whitelisted dealer
    modifier onlyWhitelistedFPS(address fps) {
        require(_dealers[fps].isActive, "UNAUTHORIZED_RECIPIENT_NOT_FPS");
        _;
    }

    // -------------------------------------------------------------------------
    // Constructor
    // -------------------------------------------------------------------------

    /**
     * @param coreAddress Address of the deployed ProofIndiaCore contract
     */
    constructor(address coreAddress) {
        require(coreAddress != address(0), "INVALID_CORE_ADDRESS");
        core = ProofIndiaCore(coreAddress);
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
    }

    // -------------------------------------------------------------------------
    // External: Dealer Management
    // -------------------------------------------------------------------------

    /**
     * @notice Registers a new FPS dealer and adds them to the whitelist.
     * @dev Only ADMIN can register dealers.  Grants DEALER_ROLE for ACL checks.
     * @param dealer   Wallet address of the FPS dealer
     * @param name     Shop name (e.g. "Ramesh Ration Store")
     * @param location Physical address / GPS string
     */
    function registerDealer(
        address         dealer,
        string calldata name,
        string calldata location
    )
        external
        onlyRole(ADMIN_ROLE)
        whenNotPaused
    {
        require(dealer != address(0),              "INVALID_ADDRESS");
        require(!_dealers[dealer].isActive,        "DEALER_ALREADY_ACTIVE");
        require(bytes(name).length > 0,            "NAME_EMPTY");

        _dealers[dealer] = FPSDealer({
            name:            name,
            location:        location,
            isActive:        true,
            registeredAt:    block.timestamp,
            totalTransacted: 0
        });

        _dealerList.push(dealer);
        _grantRole(DEALER_ROLE, dealer);

        emit DealerRegistered(dealer, name, location, block.timestamp);
    }

    /**
     * @notice Deactivates (blacklists) an FPS dealer.
     * @param dealer Dealer address to deactivate
     */
    function deactivateDealer(address dealer)
        external
        onlyRole(ADMIN_ROLE)
        whenNotPaused
    {
        require(_dealers[dealer].isActive, "DEALER_NOT_ACTIVE");
        _dealers[dealer].isActive = false;
        _revokeRole(DEALER_ROLE, dealer);
        emit DealerStatusChanged(dealer, false, msg.sender, block.timestamp);
    }

    /**
     * @notice Reactivates a previously deactivated FPS dealer.
     * @param dealer Dealer address to reactivate
     */
    function reactivateDealer(address dealer)
        external
        onlyRole(ADMIN_ROLE)
        whenNotPaused
    {
        require(bytes(_dealers[dealer].name).length > 0, "DEALER_NOT_REGISTERED");
        require(!_dealers[dealer].isActive,               "DEALER_ALREADY_ACTIVE");
        _dealers[dealer].isActive = true;
        _grantRole(DEALER_ROLE, dealer);
        emit DealerStatusChanged(dealer, true, msg.sender, block.timestamp);
    }

    // -------------------------------------------------------------------------
    // External: Quota Minting (Government → Citizen)
    // -------------------------------------------------------------------------

    /**
     * @notice Mints (or refreshes) the monthly grain quota for a citizen.
     * @dev Can be called by ADMIN monthly. In production, a Chainlink Keeper
     *      or governance vote would trigger this automatically each cycle.
     *      Requires the citizen to be ZKP-verified in ProofIndiaCore.
     * @param citizen Wallet address of the citizen
     */
    function mintMonthlyQuota(address citizen)
        external
        onlyRole(ADMIN_ROLE)
        whenNotPaused
    {
        // Verify citizen with core registry
        require(core.isVerifiedCitizen(citizen), "CITIZEN_NOT_ZKP_VERIFIED");

        uint256 currentMonth = _currentMonth();
        Quota storage q      = _quotas[citizen];

        // Prevent double minting in the same calendar month
        require(q.lastClaimMonth < currentMonth, "QUOTA_ALREADY_MINTED_THIS_MONTH");

        q.rice          = MONTHLY_RICE_KG;
        q.wheat         = MONTHLY_WHEAT_KG;
        q.lastClaimMonth = currentMonth;

        emit QuotaMinted(citizen, MONTHLY_RICE_KG, MONTHLY_WHEAT_KG, currentMonth, block.timestamp);
    }

    /**
     * @notice Batch-mints monthly quotas for multiple citizens in one transaction.
     * @param citizens Array of citizen wallet addresses
     */
    function batchMintQuota(address[] calldata citizens)
        external
        onlyRole(ADMIN_ROLE)
        whenNotPaused
    {
        uint256 currentMonth = _currentMonth();
        uint256 len          = citizens.length;

        for (uint256 i; i < len;) {
            address citizen = citizens[i];

            // Skip unverified or already-minted citizens (don't revert whole batch)
            if (
                core.isVerifiedCitizen(citizen) &&
                _quotas[citizen].lastClaimMonth < currentMonth
            ) {
                _quotas[citizen].rice          = MONTHLY_RICE_KG;
                _quotas[citizen].wheat         = MONTHLY_WHEAT_KG;
                _quotas[citizen].lastClaimMonth = currentMonth;

                emit QuotaMinted(citizen, MONTHLY_RICE_KG, MONTHLY_WHEAT_KG, currentMonth, block.timestamp);
            }

            unchecked { i++; }
        }
    }

    // -------------------------------------------------------------------------
    // External: Ration Claim (Citizen → FPS)
    // -------------------------------------------------------------------------

    /**
     * @notice Allows a citizen to claim their ration from a specific FPS dealer.
     *
     *  Validation checks (in order):
     *  1. Citizen must be ZKP-verified in ProofIndiaCore.
     *  2. FPS must be an active whitelisted dealer (CBDC guard).
     *  3. Citizen must have available quota for at least one commodity.
     *  4. Claimed amounts must not exceed remaining quota.
     *
     * @param citizen     Citizen's wallet address (msg.sender in frontend)
     * @param fps         Address of the FPS dealer
     * @param riceAmount  Amount of rice to claim (÷100 = kg)
     * @param wheatAmount Amount of wheat to claim
     */
    function claimRation(
        address citizen,
        address fps,
        uint256 riceAmount,
        uint256 wheatAmount
    )
        external
        nonReentrant
        whenNotPaused
        onlyWhitelistedFPS(fps)   // ← CBDC guard: reverts "UNAUTHORIZED_RECIPIENT_NOT_FPS"
    {
        // Identity check via core contract
        require(core.isVerifiedCitizen(citizen), "CITIZEN_NOT_ZKP_VERIFIED");
        // Only the citizen themselves (or an approved DEALER on their behalf) can claim
        require(
            msg.sender == citizen || hasRole(DEALER_ROLE, msg.sender),
            "CALLER_UNAUTHORIZED"
        );

        Quota storage q = _quotas[citizen];

        require(riceAmount  <= q.rice,  "INSUFFICIENT_RICE_QUOTA");
        require(wheatAmount <= q.wheat, "INSUFFICIENT_WHEAT_QUOTA");
        require(riceAmount + wheatAmount > 0, "ZERO_CLAIM_AMOUNT");

        // Deduct from citizen's quota
        q.rice  -= riceAmount;
        q.wheat -= wheatAmount;
        unchecked {
            q.totalClaimed          += riceAmount + wheatAmount;
            _dealers[fps].totalTransacted += riceAmount + wheatAmount;
            totalClaims++;
        }

        // ---- Simulated CBDC subsidy transfer --------------------------------
        // In production, this would call an e-Rupee / CBDC contract to move
        // value from the government's subsidy pool to the whitelisted FPS.
        uint256 subsidyAmount = (riceAmount + wheatAmount) * 1e15; // 1 unit = 0.001 ether equivalent
        _subsidyBalance[fps] += subsidyAmount;
        emit SubsidyTransferred(fps, subsidyAmount, block.timestamp);
        // ---------------------------------------------------------------------

        emit RationClaimed(citizen, fps, riceAmount, wheatAmount, block.timestamp);
    }

    // -------------------------------------------------------------------------
    // Emergency Controls
    // -------------------------------------------------------------------------

    function pause()   external onlyRole(ADMIN_ROLE) { _pause();   }
    function unpause() external onlyRole(ADMIN_ROLE) { _unpause(); }

    // -------------------------------------------------------------------------
    // View Functions
    // -------------------------------------------------------------------------

    /**
     * @notice Returns a citizen's current quota.
     * @param citizen Wallet address
     */
    function getQuota(address citizen)
        external
        view
        returns (uint256 rice, uint256 wheat, uint256 lastClaimMonth, uint256 totalClaimed)
    {
        Quota storage q = _quotas[citizen];
        return (q.rice, q.wheat, q.lastClaimMonth, q.totalClaimed);
    }

    /**
     * @notice Returns FPS dealer information.
     * @param dealer Dealer wallet address
     */
    function getDealer(address dealer)
        external
        view
        returns (FPSDealer memory)
    {
        return _dealers[dealer];
    }

    /**
     * @notice Returns the simulated CBDC subsidy balance of an FPS dealer.
     * @param fps FPS dealer address
     */
    function getSubsidyBalance(address fps)
        external
        view
        returns (uint256)
    {
        return _subsidyBalance[fps];
    }

    /**
     * @notice Returns the total number of registered dealers.
     */
    function getTotalDealers() external view returns (uint256) {
        return _dealerList.length;
    }

    /**
     * @notice Returns the dealer address at a given index.
     * @param index Index into the dealer list
     */
    function getDealerAt(uint256 index) external view returns (address) {
        require(index < _dealerList.length, "INDEX_OUT_OF_BOUNDS");
        return _dealerList[index];
    }

    // -------------------------------------------------------------------------
    // Internal Helpers
    // -------------------------------------------------------------------------

    /**
     * @dev Returns the current month number (monotonically increasing integer).
     *      Used to prevent double-minting within the same calendar month.
     */
    function _currentMonth() internal view returns (uint256) {
        return block.timestamp / 30 days;
    }
}
