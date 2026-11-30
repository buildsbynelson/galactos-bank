import { getSession } from "@/lib/session"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
  TableCell,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import EditTransactionDate from "@/components/EditTransactionDate"

export default async function AdminTransactionsPage() {
  const session = await getSession()

  if (!session || session.user.role !== "ADMIN") {
    redirect("/login")
  }

  const transactions = await prisma.transaction.findMany({
    include: {
      sender: {
        select: { name: true, email: true, accountNumber: true },
      },
      receiver: {
        select: { name: true, email: true, accountNumber: true },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  })

  const getTypeColor = (type: string) => {
    switch (type) {
      case "TRANSFER":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
      case "DEPOSIT":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      case "WITHDRAWAL":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      case "PENDING":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
      case "FAILED":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
      <Card>
        <CardHeader>
          <CardTitle>All Transactions</CardTitle>
          <CardDescription>
            Every transfer, deposit, and withdrawal in the system. Click a
            date to edit it.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">
              No transactions yet.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>From</TableHead>
                  <TableHead>To</TableHead>
                  <TableHead>Reference</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((txn) => {
                  const amount = parseFloat(txn.amount.toString())
                  const isDeposit = txn.type === "DEPOSIT"

                  return (
                    <TableRow key={txn.id}>
                      <TableCell>
                        <Badge className={getTypeColor(txn.type)}>
                          {txn.type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(txn.status)}>
                          {txn.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <p className="text-sm">
                          {txn.senderName || txn.sender?.name || "—"}
                        </p>
                        <p className="font-mono text-xs text-muted-foreground">
                          {txn.senderAccount || txn.sender?.accountNumber}
                        </p>
                      </TableCell>
                      <TableCell>
                        <p className="text-sm">
                          {txn.receiverName || txn.receiver?.name || "—"}
                        </p>
                        <p className="font-mono text-xs text-muted-foreground">
                          {txn.receiverAccount || txn.receiver?.accountNumber}
                        </p>
                      </TableCell>
                      <TableCell>
                        <p className="font-mono text-xs text-muted-foreground">
                          {txn.reference}
                        </p>
                      </TableCell>
                      <TableCell>
                        <EditTransactionDate
                          transactionId={txn.id}
                          createdAt={txn.createdAt.toISOString()}
                        />
                      </TableCell>
                      <TableCell className="text-right">
                        <p
                          className={`font-semibold ${
                            isDeposit
                              ? "text-green-600 dark:text-green-400"
                              : "text-red-600 dark:text-red-400"
                          }`}
                        >
                          {isDeposit ? "+" : "-"}$
                          {amount.toLocaleString("en-US", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </p>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
                          }
