"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function DashboardPage() {
  const [assets, setAssets] = useState<any[]>([]);
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAssets = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch("/api/assets", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) throw new Error("Failed to fetch assets");
        const data = await res.json();

        setAssets(Array.isArray(data.assets) ? data.assets : []);
      } catch (err) {
        console.error("Error fetching assets:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAssets();
  }, []);

  const filteredAssets = assets.filter((a) => {
    const matchesStatus = filter === "ALL" || a.status === filter;
    const matchesSearch =
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.serialNumber.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const total = assets.length;
  const assigned = assets.filter((a) => a.status === "ASSIGNED").length;
  const available = assets.filter((a) => a.status === "AVAILABLE").length;

  return (
    <div className="p-8 space-y-8 bg-gray-50 min-h-screen overflow-y-auto">
      {/* Header */}
      <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-blue-500 bg-clip-text text-transparent">
        Dashboard Overview
      </h1>

      {/* 📊 Stats Overview */}
      <div className="grid md:grid-cols-3 gap-6">
        <StatCard
          title="Total Assets"
          value={total}
          color="from-blue-600 to-blue-500"
        />
        <StatCard
          title="Assigned"
          value={assigned}
          color="from-green-600 to-emerald-500"
        />
        <StatCard
          title="Available"
          value={available}
          color="from-yellow-400 to-orange-500"
        />
      </div>

      {/* 🔍 Filters */}
      <div className="flex flex-wrap gap-4 items-center justify-between">
        <Input
          placeholder="Search assets..."
          className="w-64 border-gray-200 focus-visible:ring-blue-200 rounded-xl shadow-sm"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <Select value={filter} onValueChange={(v) => setFilter(v)}>
          <SelectTrigger className="w-40 border-gray-200 focus-visible:ring-blue-200 rounded-xl">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent className="rounded-xl border border-gray-200 shadow-lg">
            <SelectItem value="ALL">All</SelectItem>
            <SelectItem value="ASSIGNED">Assigned</SelectItem>
            <SelectItem value="AVAILABLE">Available</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* 📋 Filtered Assets */}
      <Card className="bg-white border border-gray-200 shadow-sm rounded-2xl hover:shadow-md transition-all">
        <CardContent className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-800">
              Filtered Assets
            </h2>
            <p className="text-sm text-gray-500">
              Showing {filteredAssets.length} of {assets.length}
            </p>
          </div>

          {loading ? (
            <div className="flex justify-center py-10 text-gray-500">
              Loading assets...
            </div>
          ) : filteredAssets.length === 0 ? (
            <div className="text-center py-16 text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-200">
              <p className="text-lg font-medium">No assets match your filters.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-6">
              {filteredAssets.map((asset) => (
                <motion.div
                  key={asset.id}
                  whileHover={{ scale: 1.03 }}
                  transition={{ type: "spring", stiffness: 250 }}
                >
                  <Card className="border border-gray-100 bg-white rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300">
                    <CardContent className="p-5">
                      <p className="font-semibold text-gray-900">
                        {asset.name}
                      </p>
                      <p className="text-sm text-gray-600">{asset.type}</p>
                      <p className="text-xs text-gray-500">
                        SN: {asset.serialNumber}
                      </p>
                      <p
                        className={`text-sm mt-3 font-semibold ${
                          asset.status === "AVAILABLE"
                            ? "text-green-600"
                            : "text-blue-600"
                        }`}
                      >
                        {asset.status}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                Stat Card                                   */
/* -------------------------------------------------------------------------- */

function StatCard({
  title,
  value,
  color,
}: {
  title: string;
  value: number;
  color: string;
}) {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      transition={{ type: "spring", stiffness: 200 }}
    >
      <Card className="rounded-2xl shadow-sm hover:shadow-lg transition-all border border-gray-100">
        <CardContent
          className={`bg-gradient-to-br ${color} text-white rounded-2xl p-6 shadow-inner`}
        >
          <p className="text-sm font-medium uppercase tracking-wide opacity-90">
            {title}
          </p>
          <h2 className="text-4xl font-bold mt-2">{value}</h2>
        </CardContent>
      </Card>
    </motion.div>
  );
}
