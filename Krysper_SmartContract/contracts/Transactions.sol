// SPDX-License-Identifier: UNLICENSED

pragma solidity 0.8.24;

/// @title Sends ETH and records the transfer in the same transaction.
contract Transactions {
    uint256 public constant MAX_MESSAGE_BYTES = 280;
    uint256 public constant MAX_KEYWORD_BYTES = 50;
    uint256 public constant MAX_PAGE_SIZE = 50;

    event Transfer(address indexed from, address indexed receiver, uint256 amount, string message, uint256 timestamp, string keyword);

    struct TransferStruct {
        address sender;
        address receiver;
        uint256 amount;
        string message;
        uint256 timestamp;
        string keyword;
    }

    TransferStruct[] private transactions;

    function addToBlockchain(address payable receiver, string calldata message, string calldata keyword) external payable {
        require(receiver != address(0), "Invalid receiver");
        require(msg.value > 0, "Amount must be above zero");
        require(bytes(message).length <= MAX_MESSAGE_BYTES, "Message too long");
        require(bytes(keyword).length <= MAX_KEYWORD_BYTES, "Keyword too long");

        // Record before the external call so re-entry cannot reorder the history.
        transactions.push(TransferStruct(msg.sender, receiver, msg.value, message, block.timestamp, keyword));
        emit Transfer(msg.sender, receiver, msg.value, message, block.timestamp, keyword);

        (bool sent, ) = receiver.call{value: msg.value}("");
        require(sent, "Transfer failed");
    }

    /// @notice Newest first. Capped so reads keep working as the history grows.
    function getLatestTransactions(uint256 limit) external view returns (TransferStruct[] memory page) {
        uint256 total = transactions.length;
        uint256 size = limit < MAX_PAGE_SIZE ? limit : MAX_PAGE_SIZE;
        if (size > total) size = total;

        page = new TransferStruct[](size);
        for (uint256 i = 0; i < size; i++) {
            page[i] = transactions[total - 1 - i];
        }
    }

    function getTransactionCount() external view returns (uint256) {
        return transactions.length;
    }
}
