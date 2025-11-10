"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";

export default function AssignmentHistoryPage() {
  const [history, setHistory] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const fetchHistory = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/assets/history", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Failed to fetch history");

      const data = await res.json();
      setHistory(Array.isArray(data.history) ? data.history : []);
    } catch (err) {
      console.error("❌ Error fetching history:", err);
      setHistory([]);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  // Filter history based on search term (name or employee ID)
  const filteredHistory = history.filter((item) => {
    const searchLower = searchTerm.toLowerCase();
    const employeeName = item.employee?.name?.toLowerCase() || "";
    const employeeId = item.employee?.employeeId?.toLowerCase() || "";

    return employeeName.includes(searchLower) || employeeId.includes(searchLower);
  });

  // Pagination
  const totalPages = Math.ceil(filteredHistory.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredHistory.slice(startIndex, endIndex);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  return (
    <div className="p-8 space-y-8 bg-gray-50">
      {/* Header with Search */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-blue-500 bg-clip-text text-transparent flex items-center gap-2">
          📜 Assignment History
        </h1>

        <div className="relative w-80">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
          <Input
            type="text"
            placeholder="Search by name or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 border-gray-200 focus-visible:ring-blue-200 rounded-xl shadow-sm"
          />
        </div>
      </div>

      {/* Card Container */}
      <Card className="border border-gray-200 shadow-sm rounded-2xl bg-white hover:shadow-md transition-all duration-200">
        <CardContent className="p-6">
          <div className="overflow-x-auto rounded-xl border border-gray-100">
            <Table>
              <TableHeader className="bg-gray-50">
                <TableRow>
                  <TableHead className="font-semibold text-gray-700">Employee ID</TableHead>
                  <TableHead className="font-semibold text-gray-700">Employee</TableHead>
                  <TableHead className="font-semibold text-gray-700">Asset</TableHead>
                  <TableHead className="font-semibold text-gray-700">Assigned By</TableHead>
                  <TableHead className="font-semibold text-gray-700">Assigned At</TableHead>
                  <TableHead className="font-semibold text-gray-700">Returned At</TableHead>
                  <TableHead className="font-semibold text-gray-700">Status</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {currentItems.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="text-center text-gray-500 py-10"
                    >
                      {searchTerm
                        ? "No matching records found."
                        : "No assignment history found."}
                    </TableCell>
                  </TableRow>
                ) : (
                  currentItems.map((item) => (
                    <motion.tr
                      key={item.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className="border-b border-gray-100 hover:bg-blue-50 transition-all"
                    >
                      <TableCell className="text-gray-800 font-medium">
                        {item.employee?.employeeId || "—"}
                      </TableCell>
                      <TableCell className="font-semibold text-gray-900">
                        {item.employee?.name || "—"}
                      </TableCell>
                      <TableCell className="text-gray-700">
                        {item.asset?.name || "—"}
                      </TableCell>
                      <TableCell className="text-gray-700">
                        {item.assignedBy?.name || "—"}
                      </TableCell>
                      <TableCell className="text-gray-700">
                        {item.assignedAt
                          ? new Date(item.assignedAt).toLocaleString()
                          : "—"}
                      </TableCell>
                      <TableCell className="text-gray-700">
                        {item.returnedAt
                          ? new Date(item.returnedAt).toLocaleString()
                          : "—"}
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={`rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${
                            item.returnedAt
                              ? "bg-gray-100 text-gray-700"
                              : "bg-blue-600 text-white"
                          }`}
                        >
                          {item.returnedAt ? "Returned" : "Active"}
                        </Badge>
                      </TableCell>
                    </motion.tr>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination Controls */}
          {filteredHistory.length > 0 && (
            <div className="flex items-center justify-between mt-6">
              <p className="text-sm text-gray-600">
                Showing{" "}
                <span className="font-medium text-gray-800">
                  {startIndex + 1} - {Math.min(endIndex, filteredHistory.length)}
                </span>{" "}
                of{" "}
                <span className="font-medium text-gray-800">
                  {filteredHistory.length}
                </span>{" "}
                entries
              </p>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                  disabled={currentPage === 1}
                  className="rounded-xl border-gray-200 hover:border-blue-400 hover:text-blue-600"
                >
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  Previous
                </Button>

                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (page) => (
                      <Button
                        key={page}
                        variant={currentPage === page ? "default" : "outline"}
                        size="sm"
                        onClick={() => setCurrentPage(page)}
                        className={`min-w-[40px] rounded-lg ${
                          currentPage === page
                            ? "bg-blue-600 text-white hover:bg-blue-700"
                            : "border-gray-200 hover:border-blue-400 hover:text-blue-600"
                        }`}
                      >
                        {page}
                      </Button>
                    )
                  )}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                  }
                  disabled={currentPage === totalPages}
                  className="rounded-xl border-gray-200 hover:border-blue-400 hover:text-blue-600"
                >
                  Next
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
