// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title HealthcareSupply — AushadhiTrack
 * @author ProofIndia Team
 * @notice End-to-end pharmaceutical supply chain tracker.
 *
 *  Lifecycle of a drug batch on-chain:
 *  Manufacturer registers batch → Distributor receives → Retailer receives
 *  → Hospital receives.  Each step appends an immutable custody event.
 *
 *  Counterfeit detection:
 *  Any party can call verifyBatch().  If the batchId is not registered,
 *  a CounterfeitDetected event is emitted and the call returns false.
 *
 *  Design choices:
 *  - CustodyEvent[] array per batchId gives full provenance without
 *    expensive mappings-of-mappings.
 *  - expiry + manufacture dates stored as uint256 (Unix timestamps).
 *  - Roles gate who can register batches vs. who can transfer custody.
 */

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

contract HealthcareSupply is AccessControl, Pausable, ReentrancyGuard {

    bytes32 public constant ADMIN_ROLE            = DEFAULT_ADMIN_ROLE;
    bytes32 public constant HEALTHCARE_OFFICER_ROLE = keccak256("HEALTHCARE_OFFICER_ROLE");
    bytes32 public constant MANUFACTURER_ROLE     = keccak256("MANUFACTURER_ROLE");

    // ── Enums ─────────────────────────────────────────────────────────────────

    /// @notice Predefined custody stages in the supply chain
    enum CustodyStage {
        MANUFACTURED,   // 0 — batch registered by manufacturer
        DISTRIBUTED,    // 1 — received by distributor
        RETAILED,       // 2 — received by retailer
        DISPENSED       // 3 — dispensed by hospital/pharmacy
    }

    // ── Structs ───────────────────────────────────────────────────────────────

    /**
     * @notice Master record for a drug batch.
     * @param batchId         Unique identifier (e.g. "CIPLA-PCM-2024-001")
     * @param manufacturer    Manufacturer wallet address (must hold MANUFACTURER_ROLE)
     * @param drugName        Generic drug name
     * @param quantity        Number of units in the batch
     * @param manufactureDate Unix timestamp of manufacture
     * @param expiryDate      Unix timestamp of expiry; transfers after expiry revert
     * @param isActive        False if batch is recalled or flagged
     */
    struct DrugBatch {
        string      batchId;
        address     manufacturer;
        string      drugName;
        uint256     quantity;
        uint256     manufactureDate;
        uint256     expiryDate;
        bool        isActive;
        CustodyStage currentStage;
        address     currentHolder;  // who currently holds the batch
    }

    /**
     * @notice Immutable event in the chain of custody.
     * @param stage   The new custody stage
     * @param holder  Who received custody at this step
     * @param notes   Optional notes (e.g. "Refrigerated transport", "Cold chain break detected")
     * @param timestamp Block timestamp
     */
    struct CustodyEvent {
        CustodyStage stage;
        address      holder;
        string       notes;
        uint256      timestamp;
    }

    // ── State ─────────────────────────────────────────────────────────────────

    mapping(string  => DrugBatch)      private _batches;
    mapping(string  => CustodyEvent[]) private _custodyChain; // full provenance per batch
    mapping(address => string[])       private _batchesByManufacturer;

    uint256 public totalBatches;
    uint256 public totalTransfers;

    // ── Events ────────────────────────────────────────────────────────────────

    event BatchRegistered(
        string  indexed batchId,
        address indexed manufacturer,
        string  drugName,
        uint256 quantity,
        uint256 expiryDate,
        uint256 timestamp
    );

    event BatchTransferred(
        string  indexed batchId,
        address indexed from,
        address indexed to,
        CustodyStage newStage,
        string  notes,
        uint256 timestamp
    );

    event BatchRecalled(
        string  indexed batchId,
        address indexed recalledBy,
        string  reason,
        uint256 timestamp
    );

    event CounterfeitDetected(
        string  indexed batchId,
        address indexed flaggedBy,
        uint256 timestamp
    );

    // ── Modifiers ─────────────────────────────────────────────────────────────

    modifier onlyRole(bytes32 role) override {
        _checkRole(role, msg.sender);
        _;
    }

    modifier batchExists(string calldata batchId) {
        require(bytes(_batches[batchId].batchId).length > 0, "BATCH_NOT_FOUND");
        _;
    }

    modifier batchActive(string calldata batchId) {
        require(_batches[batchId].isActive, "BATCH_RECALLED_OR_INACTIVE");
        _;
    }

    modifier notExpired(string calldata batchId) {
        require(block.timestamp <= _batches[batchId].expiryDate, "BATCH_EXPIRED");
        _;
    }

    // ── Constructor ───────────────────────────────────────────────────────────

    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
    }

    // ── Batch Registration ────────────────────────────────────────────────────

    /**
     * @notice Registers a new drug batch on-chain.
     * @dev Only MANUFACTURER_ROLE or ADMIN can register.  batchId must be unique.
     * @param batchId         Unique batch identifier string
     * @param drugName        Generic drug name (e.g. "Paracetamol 500mg")
     * @param quantity        Number of units
     * @param manufactureDate Unix timestamp of manufacture date
     * @param expiryDate      Unix timestamp of expiry (must be in the future)
     */
    function registerBatch(
        string  calldata batchId,
        string  calldata drugName,
        uint256          quantity,
        uint256          manufactureDate,
        uint256          expiryDate
    ) external whenNotPaused {
        require(
            hasRole(MANUFACTURER_ROLE, msg.sender) || hasRole(ADMIN_ROLE, msg.sender),
            "CALLER_NOT_MANUFACTURER"
        );
        require(bytes(batchId).length > 0,                        "BATCH_ID_EMPTY");
        require(bytes(_batches[batchId].batchId).length == 0,     "BATCH_ALREADY_REGISTERED");
        require(bytes(drugName).length > 0,                       "DRUG_NAME_EMPTY");
        require(quantity > 0,                                     "QUANTITY_ZERO");
        require(expiryDate > block.timestamp,                     "EXPIRY_IN_PAST");
        require(manufactureDate <= block.timestamp,               "MANUFACTURE_DATE_FUTURE");

        _batches[batchId] = DrugBatch({
            batchId:         batchId,
            manufacturer:    msg.sender,
            drugName:        drugName,
            quantity:        quantity,
            manufactureDate: manufactureDate,
            expiryDate:      expiryDate,
            isActive:        true,
            currentStage:    CustodyStage.MANUFACTURED,
            currentHolder:   msg.sender
        });

        // Seed the chain of custody
        _custodyChain[batchId].push(CustodyEvent({
            stage:     CustodyStage.MANUFACTURED,
            holder:    msg.sender,
            notes:     "Batch registered by manufacturer",
            timestamp: block.timestamp
        }));

        _batchesByManufacturer[msg.sender].push(batchId);
        unchecked { totalBatches++; }

        emit BatchRegistered(batchId, msg.sender, drugName, quantity, expiryDate, block.timestamp);
    }

    // ── Chain of Custody Transfers ────────────────────────────────────────────

    /**
     * @notice Transfers custody of a batch to the next entity in the supply chain.
     *         Enforces monotonically increasing stage order
     *         (e.g. MANUFACTURED → DISTRIBUTED → RETAILED → DISPENSED).
     *
     * @param batchId  The batch being transferred
     * @param newStage The next custody stage (must be > current stage)
     * @param to       Address of the new custodian
     * @param notes    Optional notes about the transfer (e.g. temp during transport)
     */
    function transferCustody(
        string       calldata batchId,
        CustodyStage          newStage,
        address               to,
        string       calldata notes
    )
        external
        nonReentrant
        whenNotPaused
        batchExists(batchId)
        batchActive(batchId)
        notExpired(batchId)
    {
        DrugBatch storage batch = _batches[batchId];

        // Only the current holder (or an admin/officer) can transfer
        require(
            msg.sender == batch.currentHolder ||
            hasRole(ADMIN_ROLE, msg.sender)   ||
            hasRole(HEALTHCARE_OFFICER_ROLE, msg.sender),
            "CALLER_NOT_CURRENT_HOLDER"
        );
        require(to != address(0),                               "INVALID_RECIPIENT");
        require(uint8(newStage) > uint8(batch.currentStage),   "STAGE_MUST_ADVANCE");
        require(uint8(newStage) <= uint8(CustodyStage.DISPENSED), "INVALID_STAGE");

        address from = batch.currentHolder;
        batch.currentHolder = to;
        batch.currentStage  = newStage;

        // Append immutable custody event
        _custodyChain[batchId].push(CustodyEvent({
            stage:     newStage,
            holder:    to,
            notes:     notes,
            timestamp: block.timestamp
        }));

        unchecked { totalTransfers++; }

        emit BatchTransferred(batchId, from, to, newStage, notes, block.timestamp);
    }

    // ── Recall ────────────────────────────────────────────────────────────────

    /**
     * @notice Recalls (deactivates) a batch — e.g., due to quality failure.
     * @dev Only HEALTHCARE_OFFICER or ADMIN can recall.  Recall is irreversible.
     * @param batchId The batch to recall
     * @param reason  Plain-text reason for recall
     */
    function recallBatch(string calldata batchId, string calldata reason)
        external
        whenNotPaused
        batchExists(batchId)
    {
        require(
            hasRole(HEALTHCARE_OFFICER_ROLE, msg.sender) || hasRole(ADMIN_ROLE, msg.sender),
            "CALLER_NOT_OFFICER"
        );
        require(bytes(reason).length > 0,  "REASON_EMPTY");
        require(_batches[batchId].isActive, "BATCH_ALREADY_RECALLED");

        _batches[batchId].isActive = false;
        emit BatchRecalled(batchId, msg.sender, reason, block.timestamp);
    }

    // ── Counterfeit Detection ─────────────────────────────────────────────────

    /**
     * @notice Verifies that a batchId is registered and active.
     *         If not found, emits CounterfeitDetected — useful for QR scan events.
     * @param batchId The batch ID to verify (scanned from packaging)
     * @return genuine True if the batch is registered + active + not expired
     */
    function verifyBatch(string calldata batchId)
        external
        returns (bool genuine)
    {
        DrugBatch storage batch = _batches[batchId];

        // batchId not in registry → counterfeit
        if (bytes(batch.batchId).length == 0) {
            emit CounterfeitDetected(batchId, msg.sender, block.timestamp);
            return false;
        }

        // Recalled batch
        if (!batch.isActive) {
            emit CounterfeitDetected(batchId, msg.sender, block.timestamp);
            return false;
        }

        // Expired batch (suspicious if presented for dispensing)
        if (block.timestamp > batch.expiryDate) {
            emit CounterfeitDetected(batchId, msg.sender, block.timestamp);
            return false;
        }

        return true;
    }

    // ── Emergency Controls ────────────────────────────────────────────────────

    function pause()   external onlyRole(ADMIN_ROLE) { _pause();   }
    function unpause() external onlyRole(ADMIN_ROLE) { _unpause(); }

    // ── View Functions ────────────────────────────────────────────────────────

    /**
     * @notice Returns the master batch record.
     * @param batchId Batch identifier to query
     */
    function getBatch(string calldata batchId)
        external
        view
        returns (DrugBatch memory)
    {
        return _batches[batchId];
    }

    /**
     * @notice Returns the complete, immutable chain of custody for a batch.
     *         Use this for legal audits, hospital verification, and frontend provenance views.
     * @param batchId Batch identifier
     */
    function getCustodyChain(string calldata batchId)
        external
        view
        returns (CustodyEvent[] memory)
    {
        return _custodyChain[batchId];
    }

    /**
     * @notice Returns all batch IDs registered by a specific manufacturer.
     * @param manufacturer Manufacturer wallet address
     */
    function getBatchesByManufacturer(address manufacturer)
        external
        view
        returns (string[] memory)
    {
        return _batchesByManufacturer[manufacturer];
    }

    /**
     * @notice Returns the current holder and stage of a batch without emitting events.
     * @param batchId Batch to query
     */
    function getCurrentCustody(string calldata batchId)
        external
        view
        batchExists(batchId)
        returns (address holder, CustodyStage stage)
    {
        DrugBatch storage batch = _batches[batchId];
        return (batch.currentHolder, batch.currentStage);
    }
}
