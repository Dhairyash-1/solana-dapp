"use client"

import { WalletMultiButton } from "@solana/wallet-adapter-react-ui"
import { useConnection, useWallet } from "@solana/wallet-adapter-react"
import { useEffect, useState } from "react"
import SendSolForm from "@/components/SendSolForm"
import { PublicKey } from "@solana/web3.js"
import SendForm from "@/components/SendForm"
import TransferPage from "@/components/TransferPage"
import { MyTokenAccount } from "@/components/MyTokenAccount"

export default function Home() {
  const [isClient, setIsClient] = useState(false)

  const { publicKey, disconnect, disconnecting } = useWallet()
  const [loading, setLoading] = useState(false)
  const [balance, setBalance] = useState<number | null>(null)
  const { connection } = useConnection()

  const fetchBalance = async (key: string) => {
    setLoading(true)
    try {
      const balance = await connection.getBalance(new PublicKey(key))
      console.log("Wallet Balance (lamports):", balance)
      setBalance(balance / 1_000_000_000)
    } catch (error) {
      console.error("Error fetching balance:", error)
      setBalance(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (publicKey) {
      fetchBalance(publicKey.toBase58())
    } else {
      setBalance(null)
    }
  }, [connection, publicKey])

  useEffect(() => {
    setIsClient(true)
  }, [])

  const endpoint = connection.rpcEndpoint
  const network = endpoint.includes("devnet")
    ? "Devnet"
    : endpoint.includes("testnet")
    ? "Testnet"
    : endpoint.includes("mainnet")
    ? "Mainnet"
    : "Unknown"
  const shortAddress = publicKey
    ? `${publicKey.toBase58().slice(0, 4)}...${publicKey.toBase58().slice(-4)}`
    : ""

  const handleTransactionConfirmation = async (signature: string) => {
    try {
      const { blockhash, lastValidBlockHeight } =
        await connection.getLatestBlockhash()

      const confirmation = await connection.confirmTransaction(
        {
          signature,
          blockhash,
          lastValidBlockHeight,
        },
        "finalized"
      )

      if (confirmation?.value?.err) {
        throw new Error(
          "Transaction failed: " + JSON.stringify(confirmation.value.err)
        )
      }

      console.log("Transaction confirmed successfully!")
      alert("Transaction successful!")
      if (publicKey) {
        await fetchBalance(publicKey.toBase58())
      }
    } catch (error: any) {
      console.error("Error checking transaction status:", error)
      alert("Error checking transaction status: " + error.message)
    }
  }

  if (!isClient) {
    return <div>Loading...</div>
  }

  return (
    <main className="p-8 space-y-4">
      <h1 className="text-2xl font-bold">Solana Wallet</h1>

      <p>
        <strong>Wallet Status:</strong>{" "}
        {publicKey ? "Connected" : "Not Connected"}
      </p>

      <p>
        <strong>Network:</strong> {network}
      </p>

      <WalletMultiButton />

      {publicKey && (
        <>
          <p>
            <strong>Connected Wallet:</strong> {shortAddress}
          </p>

          <button
            className="bg-red-500 text-white px-4 py-2 rounded-md cursor-pointer"
            onClick={disconnect}
            disabled={disconnecting}
          >
            {disconnecting ? "Disconnecting..." : "Disconnect Wallet"}
          </button>
        </>
      )}

      {balance === null && !loading && publicKey && (
        <p>Wallet has no balance or failed to fetch balance.</p>
      )}

      {loading && <p>Loading balance...</p>}

      {balance !== null && !loading && (
        <p>
          <strong>Wallet Balance:</strong> {balance.toFixed(4)} SOL
        </p>
      )}

      {publicKey && (
        <div>
          <TransferPage
            publicKey={publicKey}
            onTransactionSent={handleTransactionConfirmation}
          />
        </div>
      )}
    </main>
  )
}
