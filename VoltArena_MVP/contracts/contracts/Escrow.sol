// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

contract VoltArenaEscrow is Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    enum Status { Open, Active, Disputed, Settled, Cancelled }

    struct Room {
        uint256 id;
        uint8 gameId; // 1=LoL, 2=Valorant, 3=FIFA, 4=FreeFire
        address creator;
        address joiner;
        address token; // address(0) = native
        uint256 stake;
        Status status;
        uint64 createdAt;
        uint64 expiresAt; // for timeout cancel before join
        address winner;
    }

    event RoomCreated(uint256 indexed id, uint8 gameId, address indexed creator, address token, uint256 stake);
    event RoomJoined(uint256 indexed id, address indexed joiner);
    event RoomCancelled(uint256 indexed id);
    event DisputeRaised(uint256 indexed id, address indexed by);
    event ProofSubmitted(uint256 indexed id, address indexed by, string uri);
    event Settled(uint256 indexed id, address indexed winner, uint256 payout, uint256 rake);
    event Split(uint256 indexed id, uint256 eachPayout, uint256 rake);
    event Forfeit(uint256 indexed id, address indexed winner, uint256 payout, uint256 rake);

    uint256 public nextRoomId = 1;
    uint256 public rakeBps = 300; // 3% default
    address public treasury;
    address public admin; // Safe multisig 2/3

    mapping(uint256 => Room) public rooms;
    mapping(address => bool) public supportedToken;

    modifier onlyAdmin() {
        require(msg.sender == admin, "not admin");
        _;
    }

    constructor(address _treasury, address _admin, uint256 _rakeBps) Ownable(msg.sender) {
        treasury = _treasury;
        admin = _admin;
        rakeBps = _rakeBps;
    }

    receive() external payable {}

    function setTreasury(address _treasury) external onlyOwner {
        treasury = _treasury;
    }

    function setAdmin(address _admin) external onlyOwner {
        admin = _admin;
    }

    function setRakeBps(uint256 _bps) external onlyOwner {
        require(_bps <= 1000, "max 10%");
        rakeBps = _bps;
    }

    function setSupportedToken(address token, bool ok) external onlyOwner {
        supportedToken[token] = ok;
    }

    function _takeERC20(address token, address from, uint256 amount) internal {
        IERC20(token).safeTransferFrom(from, address(this), amount);
    }

    function _pay(address token, address to, uint256 amount) internal {
        if (token == address(0)) {
            (bool ok, ) = payable(to).call{value: amount}("");
            require(ok, "native xfer failed");
        } else {
            IERC20(token).safeTransfer(to, amount);
        }
    }

    function createRoom(uint8 gameId, uint256 stake, address token, uint64 expiresAt) external payable nonReentrant returns (uint256 rid) {
        require(gameId >= 1 && gameId <= 4, "bad game");
        require(stake > 0, "stake=0");
        if (token != address(0)) {
            require(supportedToken[token], "token not supported");
            _takeERC20(token, msg.sender, stake);
        } else {
            require(msg.value == stake, "bad msg.value");
        }
        rid = nextRoomId++;
        rooms[rid] = Room({
            id: rid,
            gameId: gameId,
            creator: msg.sender,
            joiner: address(0),
            token: token,
            stake: stake,
            status: Status.Open,
            createdAt: uint64(block.timestamp),
            expiresAt: expiresAt,
            winner: address(0)
        });
        emit RoomCreated(rid, gameId, msg.sender, token, stake);
    }

    function cancel(uint256 roomId) external nonReentrant {
        Room storage r = rooms[roomId];
        require(r.creator == msg.sender, "not creator");
        require(r.status == Status.Open, "not open");
        require(r.joiner == address(0), "already joined");
        require(r.expiresAt == 0 || block.timestamp >= r.expiresAt, "not expired");
        r.status = Status.Cancelled;
        _pay(r.token, r.creator, r.stake);
        emit RoomCancelled(roomId);
    }

    function joinRoom(uint256 roomId) external payable nonReentrant {
        Room storage r = rooms[roomId];
        require(r.status == Status.Open, "not open");
        require(r.creator != msg.sender, "creator cannot join");
        if (r.token == address(0)) {
            require(msg.value == r.stake, "bad msg.value");
        } else {
            _takeERC20(r.token, msg.sender, r.stake);
        }
        r.joiner = msg.sender;
        r.status = Status.Active;
        emit RoomJoined(roomId, msg.sender);
    }

    function raiseDispute(uint256 roomId) external {
        Room storage r = rooms[roomId];
        require(r.status == Status.Active || r.status == Status.Disputed, "not active");
        require(msg.sender == r.creator || msg.sender == r.joiner, "not participant");
        r.status = Status.Disputed;
        emit DisputeRaised(roomId, msg.sender);
    }

    function submitProof(uint256 roomId, string calldata uri) external {
        Room storage r = rooms[roomId];
        require(msg.sender == r.creator || msg.sender == r.joiner, "not participant");
        require(r.status == Status.Active || r.status == Status.Disputed, "bad status");
        emit ProofSubmitted(roomId, msg.sender, uri);
    }

    function settle(uint256 roomId, address winner) external onlyAdmin nonReentrant {
        Room storage r = rooms[roomId];
        require(r.status == Status.Active || r.status == Status.Disputed, "bad status");
        require(winner == r.creator || winner == r.joiner, "winner must be participant");
        uint256 pot = r.stake * 2;
        uint256 rake = (pot * rakeBps) / 10000;
        uint256 payout = pot - rake;
        r.status = Status.Settled;
        r.winner = winner;
        if (rake > 0) _pay(r.token, treasury, rake);
        _pay(r.token, winner, payout);
        emit Settled(roomId, winner, payout, rake);
    }

    function split(uint256 roomId) external onlyAdmin nonReentrant {
        Room storage r = rooms[roomId];
        require(r.status == Status.Active || r.status == Status.Disputed, "bad status");
        uint256 pot = r.stake * 2;
        uint256 rake = (pot * rakeBps) / 10000;
        uint256 each = (pot - rake) / 2;
        r.status = Status.Settled;
        if (rake > 0) _pay(r.token, treasury, rake);
        _pay(r.token, r.creator, each);
        _pay(r.token, r.joiner, each);
        emit Split(roomId, each, rake);
    }

    function forfeit(uint256 roomId, address loser) external onlyAdmin nonReentrant {
        Room storage r = rooms[roomId];
        require(r.status == Status.Active || r.status == Status.Disputed, "bad status");
        require(loser == r.creator || loser == r.joiner, "loser must be participant");
        address winner = loser == r.creator ? r.joiner : r.creator;
        uint256 pot = r.stake * 2;
        uint256 rake = (pot * rakeBps) / 10000;
        uint256 payout = pot - rake;
        r.status = Status.Settled;
        r.winner = winner;
        if (rake > 0) _pay(r.token, treasury, rake);
        _pay(r.token, winner, payout);
        emit Forfeit(roomId, winner, payout, rake);
    }

    // Emergency: withdraw tokens accidentally stuck (e.g., direct transfers)
    function rescue(address token, address to, uint256 amount) external onlyOwner {
        _pay(token, to, amount);
    }
}
