import { useState } from "react"
import { useConnection, useWallet } from "@solana/wallet-adapter-react"
import { PublicKey, Transaction } from "@solana/web3.js"
import {
  createTransferInstruction,
  getAssociatedTokenAddressSync,
  createAccount,
  createAssociatedTokenAccountInstruction,
} from "@solana/spl-token"

const SendSPLTokenForm = () => {
  const { connection } = useConnection()
  const { publicKey, sendTransaction } = useWallet()
  const [recipient, setRecipient] = useState("")
  const [amount, setAmount] = useState("")
  const [tokenType, setTokenType] = useState("USDC")
  const [status, setStatus] = useState("")

  const tokenMintAddresses = {
    USDC: "Gh9ZwEmdLJ8DscKNTkTqPbNwLNNBjuSzaG9Vp2KGtKJr",
    USDT: "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB",
  }

  const handleSendToken = async () => {
    try {
      if (!publicKey) {
        setStatus("Please connect your wallet.")
        return
      }

      // Validate recipient and amount
      if (!recipient || !amount) {
        setStatus("Please provide a valid recipient address and amount.")
        return
      }

      //@ts-expect-error
      const mintAddress = new PublicKey(tokenMintAddresses[tokenType])
      const recipientPublicKey = new PublicKey(recipient)
      const senderPublicKey = publicKey

      const senderTokenAccount = getAssociatedTokenAddressSync(
        mintAddress,
        senderPublicKey
      )
      const recipientTokenAccount = getAssociatedTokenAddressSync(
        mintAddress,
        recipientPublicKey
      )

      const transaction = new Transaction()

      const senderTokenAccountInfo = await connection.getAccountInfo(
        senderTokenAccount
      )
      if (!senderTokenAccountInfo) {
        transaction.add(
          createAssociatedTokenAccountInstruction(
            senderPublicKey,
            senderTokenAccount,
            senderPublicKey,
            mintAddress
          )
        )
      }

      const recipientTokenAccountInfo = await connection.getAccountInfo(
        recipientTokenAccount
      )
      if (!recipientTokenAccountInfo) {
        transaction.add(
          createAssociatedTokenAccountInstruction(
            senderPublicKey,
            recipientTokenAccount,
            recipientPublicKey,
            mintAddress
          )
        )
      }

      const transferAmount = parseInt(amount) * Math.pow(10, 6)
      transaction.add(
        createTransferInstruction(
          senderTokenAccount,
          recipientTokenAccount,
          senderPublicKey,
          transferAmount
        )
      )

      // Send the transaction
      const signature = await sendTransaction(transaction, connection)
      setStatus(`Transaction sent. Signature: ${signature}`)

      await connection.confirmTransaction(signature)
      setStatus("Transaction confirmed.")
    } catch (error) {
      console.error(error)
      setStatus("Error sending token.")
    }
  }

  return (
    <div>
      <div>
        <label>
          Select Token Type:
          <select
            onChange={(e) => setTokenType(e.target.value)}
            value={tokenType}
            className="border p-2 w-full"
          >
            <option value="USDC">USDC</option>
            <option value="USDT">USDT</option>
          </select>
        </label>
      </div>

      <div>
        <label>Recipient Address:</label>
        <input
          type="text"
          value={recipient}
          onChange={(e) => setRecipient(e.target.value)}
          className="border p-2 w-full"
          placeholder="Enter recipient wallet address"
        />
      </div>

      <div>
        <label>Amount (SOL):</label>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="border p-2 w-full"
          placeholder="Enter amount to send"
        />
      </div>

      <button
        onClick={handleSendToken}
        className="bg-blue-600 mt-2 text-white px-4 py-2 rounded cursor-pointer"
      >
        Send Token
      </button>
      <p>{status}</p>
    </div>
  )
}

export default SendSPLTokenForm
