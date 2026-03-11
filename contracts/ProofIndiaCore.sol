// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title ProofIndiaCore
 * @author ProofIndia Team
 * @notice Central identity registry for the ProofIndia governance platform.
 *         Citizens, dealers, and officials are registered here with
 *         Decentralized Identifiers (DIDs) and ZKP verification status.
 *         All other modules import this contract for identity/role checks.
 * @dev Uses OpenZeppelin AccessControl for granular role management.
 */

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/security/Pausable.sol";

contract ProofIndiaCore is AccessControl, Pausable {

    // -------------------------------------------------------------------------
    // Roles (keccak256 hashes used by OpenZeppelin AccessControl)
    // -------------------------------------------------------------------------

    /// @notice Top-level admin — can grant/revoke all other roles
    bytes32 public constant ADMIN_ROLE              = DEFAULT_ADMIN_ROLE;

    /// @notice Verified Indian citizen with a DID
    bytes32 public constant CITIZEN_ROLE            = keccak256("CITIZEN_ROLE");

    /// @notice Fair Price Shop (FPS) dealer
    bytes32 public constant DEALER_ROLE             = keccak256("DEALER_ROLE");

    /// @notice State land records officer authorised to approve transfers
    bytes32 public constant LAND_OFFICER_ROLE       = keccak256("LAND_OFFICER_ROLE");

    /// @notice Government procurement official
    bytes32 public constant PROCUREMENT_OFFICIAL_ROLE = keccak256("PROCUREMENT_OFFICIAL_ROLE");

    /// @notice Healthcare supply chain officer
    bytes32 public constant HEALTHCARE_OFFICER_ROLE = keccak256("HEALTHCARE_OFFICER_ROLE");

    // -------------------------------------------------------------------------
    // Data Structures
    // -------------------------------------------------------------------------

    /**
     * @notice Represents a registered citizen's identity record.
     * @param did          Decentralized Identifier string (e.g. "did:proofindia:0xABC...")
     * @param isVerified   Whether the citizen has passed ZKP (Zero-Knowledge Proof) verification
     * @param isActive     Whether the identity is currently active (not revoked)
     * @param registeredAt Block timestamp of initial registration
     * @param stateCode    2-letter ISO state code (e.g. "MH" for Maharashtra)
     */
    struct CitizenIdentity {
        string  did;
        bool    isVerified;
        bool    isActive;
        uint256 registeredAt;
        string  stateCode;
    }

    // -------------------------------------------------------------------------
    // State Variables
    // -------------------------------------------------------------------------

    /// @notice Maps a citizen's wallet address → their identity record
    mapping(address => CitizenIdentity) private _identities;

    /// @notice Reverse lookup: DID string → wallet address (prevents duplicate DIDs)
    mapping(string => address) private _didToAddress;

    /// @notice Total number of registered citizens (for analytics)
    uint256 public totalCitizens;

    /// @notice Total number of ZKP-verified citizens
    uint256 public totalVerified;

    // -------------------------------------------------------------------------
    // Events
    // -------------------------------------------------------------------------

    /// @notice Emitted when a new citizen identity is registered
    event CitizenRegistered(
        address indexed citizen,
        string  did,
        string  stateCode,
        uint256 timestamp
    );

    /// @notice Emitted when a citizen's ZKP verification status changes
    event VerificationStatusUpdated(
        address indexed citizen,
        bool    isVerified,
        address indexed updatedBy,
        uint256 timestamp
    );

    /// @notice Emitted when a citizen's DID is updated
    event DIDUpdated(
        address indexed citizen,
        string  oldDid,
        string  newDid,
        uint256 timestamp
    );

    /// @notice Emitted when a citizen's identity is deactivated
    event IdentityDeactivated(
        address indexed citizen,
        address indexed deactivatedBy,
        uint256 timestamp
    );

    /// @notice Emitted when a new role is granted (supplements OZ's RoleGranted)
    event RoleAssigned(
        bytes32 indexed role,
        address indexed account,
        address indexed grantedBy,
        uint256 timestamp
    );

    // -------------------------------------------------------------------------
    // Modifiers
    // -------------------------------------------------------------------------

    /// @dev Reverts if the caller does not hold requiredRole
    modifier onlyRole(bytes32 requiredRole) override {
        _checkRole(requiredRole, msg.sender);
        _;
    }

    /// @dev Reverts if address has no registered identity
    modifier identityExists(address citizen) {
        require(bytes(_identities[citizen].did).length > 0, "IDENTITY_NOT_FOUND");
        _;
    }

    /// @dev Reverts if the citizen is not ZKP-verified
    modifier onlyVerified(address citizen) {
        require(_identities[citizen].isVerified, "CITIZEN_NOT_ZKP_VERIFIED");
        _;
    }

    // -------------------------------------------------------------------------
    // Constructor
    // -------------------------------------------------------------------------

    /**
     * @notice Deploys the core registry and grants DEFAULT_ADMIN_ROLE to the deployer.
     * @dev The deployer becomes the first ADMIN and can subsequently grant roles.
     */
    constructor() {
        // Grant admin role to contract deployer
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
    }

    // -------------------------------------------------------------------------
    // External: Citizen Registration
    // -------------------------------------------------------------------------

    /**
     * @notice Registers a new citizen identity with a Decentralized Identifier.
     * @dev Only callable by an ADMIN or any caller acting on behalf of an CITIZEN
     *      pre-vetted off-chain.  The DID must be globally unique.
     * @param citizen   Wallet address of the citizen being registered
     * @param did       Unique Decentralized Identifier string
     * @param stateCode 2-letter state code (e.g. "MH", "UP", "TN")
     */
    function registerCitizen(
        address citizen,
        string calldata did,
        string calldata stateCode
    )
        external
        onlyRole(ADMIN_ROLE)
        whenNotPaused
    {
        require(citizen != address(0),                        "INVALID_ADDRESS");
        require(bytes(did).length > 0,                        "DID_EMPTY");
        require(bytes(_identities[citizen].did).length == 0,  "CITIZEN_ALREADY_REGISTERED");
        require(_didToAddress[did] == address(0),             "DID_ALREADY_TAKEN");

        _identities[citizen] = CitizenIdentity({
            did:          did,
            isVerified:   false,         // ZKP verification is set separately
            isActive:     true,
            registeredAt: block.timestamp,
            stateCode:    stateCode
        });

        _didToAddress[did]  = citizen;
        unchecked { totalCitizens++; }   // safe: overflow unrealistic at human scale

        // Grant CITIZEN_ROLE so other modules can check roles via AccessControl
        _grantRole(CITIZEN_ROLE, citizen);

        emit CitizenRegistered(citizen, did, stateCode, block.timestamp);
        emit RoleAssigned(CITIZEN_ROLE, citizen, msg.sender, block.timestamp);
    }

    // -------------------------------------------------------------------------
    // External: ZKP Verification
    // -------------------------------------------------------------------------

    /**
     * @notice Updates a citizen's ZKP verification status.
     * @dev In production, this would be called by a ZKP verifier oracle after
     *      off-chain proof verification (e.g. Aadhaar ZKP).  Only ADMINs can
     *      call this in the current implementation.
     * @param citizen    The citizen's wallet address
     * @param verified   New verification status
     */
    function setVerificationStatus(
        address citizen,
        bool    verified
    )
        external
        onlyRole(ADMIN_ROLE)
        identityExists(citizen)
        whenNotPaused
    {
        CitizenIdentity storage id = _identities[citizen];
        require(id.isActive, "IDENTITY_DEACTIVATED");

        bool previousStatus = id.isVerified;
        id.isVerified = verified;

        // Track global verified count
        if (verified && !previousStatus) {
            unchecked { totalVerified++; }
        } else if (!verified && previousStatus) {
            unchecked { totalVerified--; }
        }

        emit VerificationStatusUpdated(citizen, verified, msg.sender, block.timestamp);
    }

    // -------------------------------------------------------------------------
    // External: DID Management
    // -------------------------------------------------------------------------

    /**
     * @notice Updates the DID for an existing citizen.
     * @dev Used when a citizen rotates their DID for privacy.
     * @param citizen Wallet address of the citizen
     * @param newDid  The new DID string (must be globally unique)
     */
    function updateDID(
        address citizen,
        string calldata newDid
    )
        external
        onlyRole(ADMIN_ROLE)
        identityExists(citizen)
        whenNotPaused
    {
        require(bytes(newDid).length > 0,         "DID_EMPTY");
        require(_didToAddress[newDid] == address(0), "DID_ALREADY_TAKEN");

        CitizenIdentity storage id = _identities[citizen];
        string memory oldDid = id.did;

        // Remove old reverse mapping before setting new one
        delete _didToAddress[oldDid];
        _didToAddress[newDid] = citizen;
        id.did = newDid;

        emit DIDUpdated(citizen, oldDid, newDid, block.timestamp);
    }

    // -------------------------------------------------------------------------
    // External: Role Management Helpers
    // -------------------------------------------------------------------------

    /**
     * @notice Convenience wrapper that grants a role and emits our custom event.
     * @param role    The bytes32 role identifier
     * @param account The address to grant the role to
     */
    function assignRole(bytes32 role, address account)
        external
        onlyRole(ADMIN_ROLE)
        whenNotPaused
    {
        _grantRole(role, account);
        emit RoleAssigned(role, account, msg.sender, block.timestamp);
    }

    // -------------------------------------------------------------------------
    // External: Identity Deactivation
    // -------------------------------------------------------------------------

    /**
     * @notice Deactivates a citizen's identity (soft-delete / ban).
     * @dev Identity data is preserved on-chain for audit; the isActive flag
     *      prevents the citizen from using any module.
     * @param citizen Wallet address to deactivate
     */
    function deactivateIdentity(address citizen)
        external
        onlyRole(ADMIN_ROLE)
        identityExists(citizen)
        whenNotPaused
    {
        CitizenIdentity storage id = _identities[citizen];
        require(id.isActive, "IDENTITY_ALREADY_DEACTIVATED");

        id.isActive   = false;
        id.isVerified = false;        // also revoke verification
        unchecked { totalVerified--; }

        // Revoke citizen role
        _revokeRole(CITIZEN_ROLE, citizen);

        emit IdentityDeactivated(citizen, msg.sender, block.timestamp);
    }

    // -------------------------------------------------------------------------
    // External: Emergency Controls
    // -------------------------------------------------------------------------

    /// @notice Pauses all state-modifying functions (emergency stop).
    function pause()   external onlyRole(ADMIN_ROLE) { _pause();   }

    /// @notice Unpauses the contract.
    function unpause() external onlyRole(ADMIN_ROLE) { _unpause(); }

    // -------------------------------------------------------------------------
    // View Functions
    // -------------------------------------------------------------------------

    /**
     * @notice Returns the full identity record for a citizen.
     * @param citizen Wallet address to query
     */
    function getIdentity(address citizen)
        external
        view
        returns (CitizenIdentity memory)
    {
        return _identities[citizen];
    }

    /**
     * @notice Returns the wallet address associated with a DID.
     * @param did The DID string to look up
     */
    function resolveAddress(string calldata did)
        external
        view
        returns (address)
    {
        return _didToAddress[did];
    }

    /**
     * @notice Quick check—is this citizen ZKP-verified and active?
     * @param citizen Wallet address to check
     */
    function isVerifiedCitizen(address citizen)
        public
        view
        returns (bool)
    {
        CitizenIdentity storage id = _identities[citizen];
        return id.isVerified && id.isActive;
    }
}
