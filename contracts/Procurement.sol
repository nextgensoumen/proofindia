// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title Procurement — NyayaTender
 * @author ProofIndia Team
 * @notice Government procurement module for the NyayaTender sub-platform.
 *
 *  Workflow:
 *  1. PROCUREMENT_OFFICIAL creates a Tender (budget + deadline).
 *  2. Any bidder submits a Bid before the deadline.
 *  3. After deadline, anyone calls evaluateTender() to auto-select the lowest
 *     valid bid.  The winner is recorded and ContractAwarded is emitted.
 *  4. Bids cannot be modified or withdrawn after submission.
 *
 *  Design decisions:
 *  - Bids store a keccak256 proposal hash so the detailed scope doc lives
 *    off-chain (IPFS/Arweave) without bloating on-chain storage.
 *  - Lowest-bid wins; ties go to the earlier submission (lower block.timestamp).
 *  - Gas: we store bids in array per tender and iterate on evaluation.
 *    For production, a more gas-efficient sorted structure is recommended.
 */

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

contract Procurement is AccessControl, Pausable, ReentrancyGuard {

    bytes32 public constant ADMIN_ROLE                = DEFAULT_ADMIN_ROLE;
    bytes32 public constant PROCUREMENT_OFFICIAL_ROLE = keccak256("PROCUREMENT_OFFICIAL_ROLE");

    // ── Enums ─────────────────────────────────────────────────────────────────

    enum TenderStatus { OPEN, CLOSED, AWARDED, CANCELLED }

    // ── Structs ───────────────────────────────────────────────────────────────

    /**
     * @notice Full tender record.
     * @param tenderId      Unique auto-incrementing ID
     * @param description   Short description of goods/services required
     * @param budget        Maximum budget in wei (or e-Rupee unit)
     * @param deadline      Unix timestamp after which bids are locked
     * @param creator       Official who created the tender
     * @param status        Lifecycle status
     * @param winnerBidId   ID of the winning bid (0 = none yet)
     * @param createdAt     Block timestamp of creation
     */
    struct Tender {
        uint256      tenderId;
        string       description;
        uint256      budget;
        uint256      deadline;
        address      creator;
        TenderStatus status;
        uint256      winnerBidId;
        uint256      createdAt;
    }

    /**
     * @notice Immutable bid record.
     * @param bidId        Unique auto-incrementing ID
     * @param tenderId     Associated tender
     * @param bidder       Bidder wallet address
     * @param amount       Bid amount (must be ≤ tender.budget)
     * @param proposalHash keccak256 hash of the off-chain proposal document
     * @param submittedAt  Submission timestamp
     * @param isValid      Set to false if bid invalidated by admin
     */
    struct Bid {
        uint256 bidId;
        uint256 tenderId;
        address bidder;
        uint256 amount;
        bytes32 proposalHash;
        uint256 submittedAt;
        bool    isValid;
    }

    // ── State ─────────────────────────────────────────────────────────────────

    mapping(uint256 => Tender)   private _tenders;
    mapping(uint256 => Bid)      private _bids;
    mapping(uint256 => uint256[]) private _tenderBids; // tenderId → bidIds[]

    uint256 public totalTenders;
    uint256 public totalBids;

    // ── Events ────────────────────────────────────────────────────────────────

    event TenderCreated(
        uint256 indexed tenderId,
        string  description,
        uint256 budget,
        uint256 deadline,
        address indexed creator,
        uint256 timestamp
    );

    event TenderCancelled(
        uint256 indexed tenderId,
        address indexed cancelledBy,
        uint256 timestamp
    );

    event BidSubmitted(
        uint256 indexed bidId,
        uint256 indexed tenderId,
        address indexed bidder,
        uint256 amount,
        bytes32 proposalHash,
        uint256 timestamp
    );

    event ContractAwarded(
        uint256 indexed tenderId,
        uint256 indexed winningBidId,
        address indexed winner,
        uint256 amount,
        uint256 timestamp
    );

    event BidInvalidated(
        uint256 indexed bidId,
        address indexed invalidatedBy,
        string  reason,
        uint256 timestamp
    );

    // ── Modifiers ─────────────────────────────────────────────────────────────

    modifier onlyRole(bytes32 role) override {
        _checkRole(role, msg.sender);
        _;
    }

    modifier tenderExists(uint256 tenderId) {
        require(_tenders[tenderId].createdAt > 0, "TENDER_NOT_FOUND");
        _;
    }

    modifier tenderIsOpen(uint256 tenderId) {
        require(_tenders[tenderId].status == TenderStatus.OPEN, "TENDER_NOT_OPEN");
        _;
    }

    // ── Constructor ───────────────────────────────────────────────────────────

    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
    }

    // ── Tender Management ─────────────────────────────────────────────────────

    /**
     * @notice Creates a new procurement tender.
     * @dev Only PROCUREMENT_OFFICIAL or ADMIN can create tenders.
     * @param description Human-readable description of what is being procured
     * @param budget      Maximum acceptable bid amount (in wei)
     * @param deadline    Unix timestamp after which the tender closes for bids
     */
    function createTender(
        string calldata description,
        uint256         budget,
        uint256         deadline
    ) external whenNotPaused returns (uint256 tenderId) {
        require(
            hasRole(PROCUREMENT_OFFICIAL_ROLE, msg.sender) || hasRole(ADMIN_ROLE, msg.sender),
            "CALLER_NOT_OFFICIAL"
        );
        require(bytes(description).length > 0,  "DESCRIPTION_EMPTY");
        require(budget > 0,                     "BUDGET_ZERO");
        require(deadline > block.timestamp,     "DEADLINE_MUST_BE_FUTURE");

        tenderId = ++totalTenders;

        _tenders[tenderId] = Tender({
            tenderId:    tenderId,
            description: description,
            budget:      budget,
            deadline:    deadline,
            creator:     msg.sender,
            status:      TenderStatus.OPEN,
            winnerBidId: 0,
            createdAt:   block.timestamp
        });

        emit TenderCreated(tenderId, description, budget, deadline, msg.sender, block.timestamp);
    }

    /**
     * @notice Cancels an open tender before the deadline.
     * @dev Only the creating official or an ADMIN can cancel.
     * @param tenderId Tender to cancel
     */
    function cancelTender(uint256 tenderId)
        external
        whenNotPaused
        tenderExists(tenderId)
        tenderIsOpen(tenderId)
    {
        Tender storage t = _tenders[tenderId];
        require(
            msg.sender == t.creator || hasRole(ADMIN_ROLE, msg.sender),
            "NOT_AUTHORIZED"
        );
        t.status = TenderStatus.CANCELLED;
        emit TenderCancelled(tenderId, msg.sender, block.timestamp);
    }

    // ── Bidding ───────────────────────────────────────────────────────────────

    /**
     * @notice Submits a bid for an open tender.
     *         Bids are immutable after submission — no modifications allowed.
     * @param tenderId     The tender to bid on
     * @param amount       Bid amount in wei (must be ≤ tender budget)
     * @param proposalHash keccak256(proposal_document_bytes) — verified off-chain
     */
    function submitBid(
        uint256 tenderId,
        uint256 amount,
        bytes32 proposalHash
    ) external nonReentrant whenNotPaused tenderExists(tenderId) tenderIsOpen(tenderId)
      returns (uint256 bidId) {
        Tender storage t = _tenders[tenderId];
        require(block.timestamp < t.deadline, "TENDER_DEADLINE_PASSED");
        require(amount > 0,                   "BID_AMOUNT_ZERO");
        require(amount <= t.budget,           "BID_EXCEEDS_BUDGET");
        require(proposalHash != bytes32(0),   "PROPOSAL_HASH_EMPTY");

        bidId = ++totalBids;

        _bids[bidId] = Bid({
            bidId:       bidId,
            tenderId:    tenderId,
            bidder:      msg.sender,
            amount:      amount,
            proposalHash:proposalHash,
            submittedAt: block.timestamp,
            isValid:     true
        });

        _tenderBids[tenderId].push(bidId);

        emit BidSubmitted(bidId, tenderId, msg.sender, amount, proposalHash, block.timestamp);
    }

    // ── Auto-Evaluation ───────────────────────────────────────────────────────

    /**
     * @notice Evaluates all bids for a tender and awards the contract to the
     *         lowest valid bidder.  Can be called by anyone after deadline passes.
     *
     *  Selection logic:
     *  - Only considers bids where isValid == true.
     *  - Winner = lowest amount; ties broken by earliest submittedAt.
     *
     * @param tenderId The tender to evaluate
     */
    function evaluateTender(uint256 tenderId)
        external
        nonReentrant
        whenNotPaused
        tenderExists(tenderId)
        tenderIsOpen(tenderId)
    {
        Tender storage t = _tenders[tenderId];
        require(block.timestamp >= t.deadline, "DEADLINE_NOT_REACHED");

        uint256[] storage bidIds  = _tenderBids[tenderId];
        uint256 winnerBidId       = 0;
        uint256 lowestAmount      = type(uint256).max;
        uint256 earliestTimestamp = type(uint256).max;

        for (uint256 i; i < bidIds.length;) {
            Bid storage b = _bids[bidIds[i]];
            if (b.isValid) {
                // Lower amount wins; earlier timestamp breaks ties
                if (
                    b.amount < lowestAmount ||
                    (b.amount == lowestAmount && b.submittedAt < earliestTimestamp)
                ) {
                    lowestAmount      = b.amount;
                    earliestTimestamp = b.submittedAt;
                    winnerBidId       = b.bidId;
                }
            }
            unchecked { i++; }
        }

        if (winnerBidId == 0) {
            // No valid bids — close the tender without awarding
            t.status = TenderStatus.CLOSED;
            return;
        }

        t.status      = TenderStatus.AWARDED;
        t.winnerBidId = winnerBidId;

        Bid storage winner = _bids[winnerBidId];
        emit ContractAwarded(tenderId, winnerBidId, winner.bidder, winner.amount, block.timestamp);
    }

    /**
     * @notice Allows an ADMIN to invalidate a fraudulent or ineligible bid.
     * @param bidId  Bid to invalidate
     * @param reason Plain-text reason
     */
    function invalidateBid(uint256 bidId, string calldata reason)
        external
        onlyRole(ADMIN_ROLE)
        whenNotPaused
    {
        require(_bids[bidId].bidId > 0, "BID_NOT_FOUND");
        require(_bids[bidId].isValid,   "BID_ALREADY_INVALID");
        _bids[bidId].isValid = false;
        emit BidInvalidated(bidId, msg.sender, reason, block.timestamp);
    }

    // ── Emergency Controls ────────────────────────────────────────────────────

    function pause()   external onlyRole(ADMIN_ROLE) { _pause();   }
    function unpause() external onlyRole(ADMIN_ROLE) { _unpause(); }

    // ── View Functions ────────────────────────────────────────────────────────

    function getTender(uint256 tenderId) external view returns (Tender memory) {
        return _tenders[tenderId];
    }

    function getBid(uint256 bidId) external view returns (Bid memory) {
        return _bids[bidId];
    }

    /// @notice Returns all bid IDs submitted for a given tender.
    function getBidsForTender(uint256 tenderId) external view returns (uint256[] memory) {
        return _tenderBids[tenderId];
    }
}
