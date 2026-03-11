// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title LandRegistry — BhumiChain
 * @author ProofIndia Team
 * @notice Immutable land parcel registry.
 *  - Register parcels (parcelId, owner, location, area)
 *  - Two-step title transfer: initiate → officer approves → execute
 *  - Mark/resolve disputed parcels
 *  - Immutable ownership history per parcel
 */

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

contract LandRegistry is AccessControl, Pausable, ReentrancyGuard {

    // Roles
    bytes32 public constant ADMIN_ROLE        = DEFAULT_ADMIN_ROLE;
    bytes32 public constant LAND_OFFICER_ROLE = keccak256("LAND_OFFICER_ROLE");

    // ── Structs ──────────────────────────────────────────────────────────────

    struct LandParcel {
        string  parcelId;       // e.g. "MH-PUNE-001-2024"
        address owner;          // current owner
        string  location;       // district, village, survey number
        uint256 areaInSqFt;
        uint256 registeredAt;
        bool    isDisputed;
        string  disputeReason;
        bool    isActive;
    }

    /// @notice Pending two-step transfer request
    struct TransferRequest {
        string  parcelId;
        address seller;
        address buyer;
        uint256 initiatedAt;
        bool    isApproved;   // officer sign-off
        bool    isExecuted;
    }

    /// @notice Single entry in a parcel's immutable ownership history
    struct OwnerRecord {
        address owner;
        uint256 acquiredAt;
        string  notes;
    }

    // ── State ─────────────────────────────────────────────────────────────────

    mapping(string  => LandParcel)      private _parcels;
    mapping(uint256 => TransferRequest) private _transfers;
    mapping(string  => OwnerRecord[])   private _ownerHistory;  // immutable chain of title
    mapping(address => string[])        private _ownedParcels;

    uint256 public totalParcels;
    uint256 public totalTransfers;

    // ── Events ────────────────────────────────────────────────────────────────

    event LandRegistered(
        string  indexed parcelId,
        address indexed owner,
        string  location,
        uint256 areaInSqFt,
        uint256 timestamp
    );

    event TransferInitiated(
        uint256 indexed transferId,
        string  indexed parcelId,
        address indexed seller,
        address buyer,
        uint256 timestamp
    );

    event TransferApprovalUpdated(
        uint256 indexed transferId,
        bool    approved,
        address indexed officer,
        uint256 timestamp
    );

    event TitleTransferred(
        string  indexed parcelId,
        address indexed previousOwner,
        address indexed newOwner,
        uint256 transferId,
        uint256 timestamp
    );

    event DisputeRaised(
        string  indexed parcelId,
        string  reason,
        address indexed raisedBy,
        uint256 timestamp
    );

    event DisputeResolved(
        string  indexed parcelId,
        address indexed resolvedBy,
        uint256 timestamp
    );

    // ── Modifiers ─────────────────────────────────────────────────────────────

    modifier onlyRole(bytes32 role) override {
        _checkRole(role, msg.sender);
        _;
    }

    modifier parcelExists(string calldata parcelId) {
        require(_parcels[parcelId].isActive, "PARCEL_NOT_FOUND");
        _;
    }

    modifier notDisputed(string calldata parcelId) {
        require(!_parcels[parcelId].isDisputed, "PARCEL_UNDER_DISPUTE");
        _;
    }

    // ── Constructor ───────────────────────────────────────────────────────────

    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
    }

    // ── Land Registration ─────────────────────────────────────────────────────

    /**
     * @notice Registers a new land parcel. Callable by LAND_OFFICER or ADMIN.
     * @param parcelId    Unique parcel identifier string
     * @param owner       Initial owner wallet address
     * @param location    Human-readable location description
     * @param areaInSqFt  Land area in square feet
     * @param notes       Optional registration notes (e.g. "Original deed 1954")
     */
    function registerLand(
        string  calldata parcelId,
        address          owner,
        string  calldata location,
        uint256          areaInSqFt,
        string  calldata notes
    ) external whenNotPaused {
        require(
            hasRole(ADMIN_ROLE, msg.sender) || hasRole(LAND_OFFICER_ROLE, msg.sender),
            "CALLER_NOT_AUTHORIZED"
        );
        require(bytes(parcelId).length > 0,   "PARCEL_ID_EMPTY");
        require(owner != address(0),          "INVALID_OWNER");
        require(!_parcels[parcelId].isActive, "PARCEL_ALREADY_REGISTERED");
        require(areaInSqFt > 0,               "AREA_ZERO");

        _parcels[parcelId] = LandParcel({
            parcelId:     parcelId,
            owner:        owner,
            location:     location,
            areaInSqFt:   areaInSqFt,
            registeredAt: block.timestamp,
            isDisputed:   false,
            disputeReason:"",
            isActive:     true
        });

        // Seed immutable history with the founding ownership record
        _ownerHistory[parcelId].push(OwnerRecord({
            owner:      owner,
            acquiredAt: block.timestamp,
            notes:      notes
        }));

        _ownedParcels[owner].push(parcelId);
        unchecked { totalParcels++; }

        emit LandRegistered(parcelId, owner, location, areaInSqFt, block.timestamp);
    }

    // ── Transfer Flow ─────────────────────────────────────────────────────────

    /**
     * @notice Step 1 — Owner initiates a title transfer to a buyer.
     *         Does NOT change ownership yet; creates a pending request.
     */
    function initiateTransfer(string calldata parcelId, address buyer)
        external
        nonReentrant
        whenNotPaused
        parcelExists(parcelId)
        notDisputed(parcelId)
    {
        require(_parcels[parcelId].owner == msg.sender, "NOT_PARCEL_OWNER");
        require(buyer != address(0) && buyer != msg.sender, "INVALID_BUYER");

        uint256 transferId = ++totalTransfers;
        _transfers[transferId] = TransferRequest({
            parcelId:    parcelId,
            seller:      msg.sender,
            buyer:       buyer,
            initiatedAt: block.timestamp,
            isApproved:  false,
            isExecuted:  false
        });

        emit TransferInitiated(transferId, parcelId, msg.sender, buyer, block.timestamp);
    }

    /**
     * @notice Step 2 — Land Officer approves or rejects a pending transfer.
     *         Approval does not execute the transfer; it gates Step 3.
     */
    function approveTransfer(uint256 transferId, bool approve) external whenNotPaused {
        require(
            hasRole(LAND_OFFICER_ROLE, msg.sender) || hasRole(ADMIN_ROLE, msg.sender),
            "CALLER_NOT_LAND_OFFICER"
        );
        TransferRequest storage req = _transfers[transferId];
        require(!req.isExecuted && bytes(req.parcelId).length > 0, "INVALID_TRANSFER");
        req.isApproved = approve;
        emit TransferApprovalUpdated(transferId, approve, msg.sender, block.timestamp);
    }

    /**
     * @notice Step 3 — Execute an officer-approved transfer; ownership changes here.
     *         Appends a new entry to the parcel's immutable ownership history.
     */
    function executeTransfer(uint256 transferId)
        external
        nonReentrant
        whenNotPaused
    {
        TransferRequest storage req = _transfers[transferId];
        require(bytes(req.parcelId).length > 0, "TRANSFER_NOT_FOUND");
        require(req.isApproved,                 "NOT_APPROVED_BY_OFFICER");
        require(!req.isExecuted,                "ALREADY_EXECUTED");

        string memory parcelId    = req.parcelId;
        LandParcel storage parcel = _parcels[parcelId];
        require(!parcel.isDisputed,         "PARCEL_UNDER_DISPUTE");
        require(parcel.owner == req.seller, "SELLER_NO_LONGER_OWNER");

        address prev  = parcel.owner;
        parcel.owner  = req.buyer;
        req.isExecuted = true;

        // Append to immutable history — this record can never be deleted
        _ownerHistory[parcelId].push(OwnerRecord({
            owner:      req.buyer,
            acquiredAt: block.timestamp,
            notes:      "Title Transfer"
        }));

        _ownedParcels[req.buyer].push(parcelId);

        emit TitleTransferred(parcelId, prev, req.buyer, transferId, block.timestamp);
    }

    // ── Dispute Management ────────────────────────────────────────────────────

    /**
     * @notice Raises a dispute on a parcel, freezing all transfers.
     *         Anyone (citizen/officer/admin) may raise a dispute.
     */
    function raiseDispute(string calldata parcelId, string calldata reason)
        external
        whenNotPaused
        parcelExists(parcelId)
    {
        require(bytes(reason).length > 0,       "REASON_EMPTY");
        require(!_parcels[parcelId].isDisputed, "ALREADY_DISPUTED");

        _parcels[parcelId].isDisputed    = true;
        _parcels[parcelId].disputeReason = reason;
        emit DisputeRaised(parcelId, reason, msg.sender, block.timestamp);
    }

    /**
     * @notice Resolves an existing dispute — only LAND_OFFICER or ADMIN.
     */
    function resolveDispute(string calldata parcelId)
        external
        whenNotPaused
        parcelExists(parcelId)
    {
        require(
            hasRole(LAND_OFFICER_ROLE, msg.sender) || hasRole(ADMIN_ROLE, msg.sender),
            "CALLER_NOT_LAND_OFFICER"
        );
        require(_parcels[parcelId].isDisputed, "NOT_DISPUTED");

        _parcels[parcelId].isDisputed    = false;
        _parcels[parcelId].disputeReason = "";
        emit DisputeResolved(parcelId, msg.sender, block.timestamp);
    }

    // ── Emergency Controls ────────────────────────────────────────────────────

    function pause()   external onlyRole(ADMIN_ROLE) { _pause();   }
    function unpause() external onlyRole(ADMIN_ROLE) { _unpause(); }

    // ── View Functions ────────────────────────────────────────────────────────

    /// @notice Returns full parcel details.
    function getParcel(string calldata parcelId) external view returns (LandParcel memory) {
        return _parcels[parcelId];
    }

    /// @notice Returns the complete, immutable chain of title for a parcel.
    function getOwnerHistory(string calldata parcelId) external view returns (OwnerRecord[] memory) {
        return _ownerHistory[parcelId];
    }

    /// @notice Returns a transfer request by ID.
    function getTransferRequest(uint256 transferId) external view returns (TransferRequest memory) {
        return _transfers[transferId];
    }

    /// @notice Returns all parcel IDs ever associated with an owner address.
    function getParcelsByOwner(address owner) external view returns (string[] memory) {
        return _ownedParcels[owner];
    }
}
