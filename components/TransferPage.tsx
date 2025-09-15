import { useState } from "react"
import SendSolForm from "./SendSolForm"
import SendSPLTokenForm from "./SendSPLTokenForm"

const TransferPage = ({
  onTransactionSent,
}: {
  onTransactionSent: (signature: string) => Promise<void>
}) => {
  const [selectedTab, setSelectedTab] = useState<"sol" | "token">("sol")

  const handleTabChange = (tab: "sol" | "token") => {
    setSelectedTab(tab)
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-center gap-4">
        <button
          className={`px-4 py-2 rounded ${
            selectedTab === "sol" ? "bg-blue-600 text-white" : "bg-gray-200"
          }`}
          onClick={() => handleTabChange("sol")}
        >
          Send SOL
        </button>
        <button
          className={`px-4 py-2 rounded ${
            selectedTab === "token" ? "bg-blue-600 text-white" : "bg-gray-200"
          }`}
          onClick={() => handleTabChange("token")}
        >
          Send SPL Token
        </button>
      </div>

      {selectedTab === "sol" && (
        <SendSolForm onTransactionSent={onTransactionSent} />
      )}

      {selectedTab === "token" && (
        <div>
          <SendSPLTokenForm />
        </div>
      )}
    </div>
  )
}

export default TransferPage
