"use client"
import { useConnection, useWallet } from "@solana/wallet-adapter-react"
import { PublicKey, SystemProgram, Transaction } from "@solana/web3.js"
import React, { useState } from "react"
const LAMPORTS_PER_SOL = 1_000_000_000
const SendSolForm = ({
  onTransactionSent,
}: {
  onTransactionSent: (signature: string) => Promise<void>
}) => {
  const [recipient, setRecipient] = useState("")
  const [amount, setAmount] = useState("")
  const { publicKey, sendTransaction } = useWallet()
  const { connection } = useConnection()
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      if (!publicKey) throw new Error("Wallet not connected")
      setIsLoading(true)
      const recipientPubKey = new PublicKey(recipient)
      const lamports = parseFloat(amount) * LAMPORTS_PER_SOL

      if (isNaN(lamports) || lamports <= 0) {
        throw new Error("Invalid amount")
      }

      const transaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: publicKey,
          toPubkey: recipientPubKey,
          lamports,
        })
      )

      const signature = await sendTransaction(transaction, connection)
      console.log("Transaction sent! Signature:", signature)

      await onTransactionSent(signature)

      setRecipient("")
      setAmount("")
    } catch (error: any) {
      console.error("Transaction failed:", error)
      alert("Transaction failed: " + error.message)
    } finally {
      setIsLoading(false)
    }
  }
  return (
    <form onSubmit={handleSubmit} className="space-y-4 mt-6">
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
        type="submit"
        disabled={isLoading}
        className="bg-blue-600 text-white px-4 py-2 rounded cursor-pointer"
      >
        {isLoading ? "Sending..." : " Send SOL"}
      </button>
    </form>
  )
}

export default SendSolForm
