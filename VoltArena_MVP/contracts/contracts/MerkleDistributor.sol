// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {MerkleProof} from "@openzeppelin/contracts/utils/cryptography/MerkleProof.sol";

contract VoltMerkleDistributor is Ownable {
    // weekId => merkle root
    mapping(uint256 => bytes32) public roots;
    // weekId => token to distribute (ERC20)
    mapping(uint256 => address) public weekToken;
    // weekId => index => claimed
    mapping(uint256 => mapping(uint256 => uint256)) private claimedBitMap;

    event RootSet(uint256 indexed weekId, address indexed token, bytes32 root);
    event Claimed(uint256 indexed weekId, uint256 indexed index, address indexed account, uint256 amount);

    constructor(address owner_) {
        _transferOwnership(owner_);
    }

    function isClaimed(uint256 weekId, uint256 index) public view returns (bool) {
        uint256 wordIndex = index / 256;
        uint256 bitIndex = index % 256;
        uint256 word = claimedBitMap[weekId][wordIndex];
        uint256 mask = (1 << bitIndex);
        return word & mask == mask;
    }

    function _setClaimed(uint256 weekId, uint256 index) private {
        uint256 wordIndex = index / 256;
        uint256 bitIndex = index % 256;
        claimedBitMap[weekId][wordIndex] = claimedBitMap[weekId][wordIndex] | (1 << bitIndex);
    }

    function setRoot(uint256 weekId, address token, bytes32 root) external onlyOwner {
        roots[weekId] = root;
        weekToken[weekId] = token;
        emit RootSet(weekId, token, root);
    }

    function claim(uint256 weekId, uint256 index, address account, uint256 amount, bytes32[] calldata merkleProof) external {
        require(!isClaimed(weekId, index), "already claimed");
        bytes32 node = keccak256(bytes.concat(keccak256(abi.encode(index, account, amount))));
        require(MerkleProof.verify(merkleProof, roots[weekId], node), "bad proof");
        _setClaimed(weekId, index);
        address token = weekToken[weekId];
        require(token != address(0), "no token");
        require(IERC20(token).transfer(account, amount), "transfer failed");
        emit Claimed(weekId, index, account, amount);
    }
}
