"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion } from "framer-motion";
import { Check, ChevronsUpDown, Trash2, MoreVertical, Eye, Edit, User, Calendar, Wrench, Tag, X } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from "@/components/ui/command";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { toast, ToastContainer } from "react-toastify";

type AssetStatus = "AVAILABLE" | "ASSIGNED" | "MAINTENANCE" | "RETIRED";
type DialogMode = "add" | "edit" | "assign" | "view" | "confirmDelete" | "confirmUnassign";

function SearchableSelect({
  label,
  options,
  value,
  onChange,
  placeholder,
}: {
  label?: string;
  options: { label: string; value: string }[];
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}) {
  const selectedOption = options.find((opt) => opt.value === value);
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-1">
      {label && (
        <label className="text-sm font-medium text-gray-700">{label}</label>
      )}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            className="w-full justify-between text-left font-normal border-gray-200 hover:border-blue-400 focus:ring-2 focus:ring-blue-200 transition-all"
          >
            {selectedOption ? selectedOption.label : placeholder || "Select..."}
            <ChevronsUpDown className="opacity-50 ml-2 h-4 w-4 shrink-0" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0 border border-gray-200 shadow-lg rounded-xl">
          <Command>
            <CommandInput placeholder="Search..." />
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandGroup>
              {options.map((opt) => (
                <CommandItem
                  key={opt.value}
                  value={opt.value}
                  keywords={[opt.label]}
                  onSelect={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4 text-blue-600",
                      value === opt.value ? "opacity-100" : "opacity-0"
                    )}
                  />
                  {opt.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}

export default function AssetsPage() {
  const [assets, setAssets] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogMode, setDialogMode] = useState<DialogMode>("add");
  const [selectedAsset, setSelectedAsset] = useState<any>(null);
  const [tab, setTab] = useState<AssetStatus>("AVAILABLE");

  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);
  const [pendingUnassignId, setPendingUnassignId] = useState<number | null>(null);

  const [newAsset, setNewAsset] = useState({
    name: "",
    type: "",
    serialNumber: "",
    model: "",
    purchaseDate: "",
    condition: "",
    status: "AVAILABLE" as AssetStatus,
    images: [] as File[],
    assignTo: "",
    assignBy: "",
  });

  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [removedImages, setRemovedImages] = useState<string[]>([]);

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : "";

  const fetchAssets = async () => {
    try {
      const res = await fetch("/api/assets", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setAssets(Array.isArray(data.assets) ? data.assets : []);
    } catch (err) {
      toast.error("Failed to load assets");
    }
  };

  const fetchEmployees = async () => {
    const res = await fetch("/api/employees");
    const data = await res.json();
    setEmployees(Array.isArray(data.employees) ? data.employees : []);
  };

  const fetchUsers = async () => {
    if (!token) return;
    const res = await fetch("/api/users", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    setUsers(Array.isArray(data.users) ? data.users : []);
  };

  useEffect(() => {
    fetchAssets();
    fetchEmployees();
    fetchUsers();
  }, []);

  useEffect(() => {
    return () => {
      imagePreviews.forEach(url => {
        if (url.startsWith("blob:")) {
          URL.revokeObjectURL(url);
        }
      });
    };
  }, []);

  const handleAddOrUpdateAsset = async () => {
    if (!newAsset.name.trim()) {
      toast.warn("Asset Name is required");
      return;
    }
    if (!newAsset.type.trim()) {
      toast.warn("Asset Type is required");
      return;
    }

    const formData = new FormData();
    Object.entries(newAsset).forEach(([key, value]) => {
      if (key === "images" && Array.isArray(value)) {
        value.forEach((file) => formData.append("images", file));
      } else if (key !== "assignTo" && key !== "assignBy" && value !== "" && value !== null && value !== undefined) {
        formData.append(key, value as string);
      }
    });

    removedImages.forEach((url) => formData.append("removedImages", url));

    const url = dialogMode === "edit" ? `/api/assets/${selectedAsset.id}` : "/api/assets";
    const method = dialogMode === "edit" ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to save asset");
        return;
      }

      toast.success(dialogMode === "edit" ? "Asset updated!" : "Asset added!");
      await fetchAssets();
      resetForm();
      setOpenDialog(false);
    } catch (err) {
      toast.error("Network error");
    }
  };

  const assignAsset = async () => {
    if (!newAsset.assignTo) {
      toast.warn("Please select an Employee");
      return;
    }
    if (!newAsset.assignBy) {
      toast.warn("Please select a User");
      return;
    }

    const res = await fetch("/api/assets/assign", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        assetId: selectedAsset.id,
        employeeId: Number(newAsset.assignTo),
        assignedById: Number(newAsset.assignBy),
      }),
    });

    const data = await res.json();
    if (res.ok) {
      toast.success("Asset assigned successfully!");
      resetForm();
      setOpenDialog(false);
      fetchAssets();
    } else {
      toast.error(data.error || "Assignment failed");
    }
  };

  const confirmUnassign = async () => {
    if (!pendingUnassignId) return;

    const res = await fetch("/api/assets/unassign", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ assetId: pendingUnassignId }),
    });

    if (res.ok) {
      toast.info("Asset unassigned");
      fetchAssets();
    } else {
      toast.error("Failed to unassign");
    }
    setPendingUnassignId(null);
    setOpenDialog(false);
  };

  const confirmDelete = async () => {
    if (!pendingDeleteId) return;

    const res = await fetch(`/api/assets/${pendingDeleteId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    if (res.ok) {
      toast.success("Asset deleted");
      fetchAssets();
    } else {
      toast.error("Delete failed");
    }
    setPendingDeleteId(null);
    setOpenDialog(false);
  };

  const resetForm = () => {
    imagePreviews.forEach(url => {
      if (url.startsWith("blob:")) URL.revokeObjectURL(url);
    });
    setImagePreviews([]);
    setRemovedImages([]);
    setNewAsset({
      name: "", type: "", serialNumber: "", model: "", purchaseDate: "", condition: "",
      status: "AVAILABLE", images: [], assignTo: "", assignBy: "",
    });
    setSelectedAsset(null);
    setDialogMode("add");
    setPendingDeleteId(null);
    setPendingUnassignId(null);
  };

  const openEditDialog = (asset: any) => {
    setDialogMode("edit");
    setSelectedAsset(asset);
    setRemovedImages([]);

    const existingPreviews = (asset.imageUrls || []).map((url: string) => url);
    setImagePreviews(existingPreviews);

    setNewAsset({
      name: asset.name,
      type: asset.type,
      serialNumber: asset.serialNumber || "",
      model: asset.model || "",
      purchaseDate: asset.purchaseDate ? new Date(asset.purchaseDate).toISOString().split("T")[0] : "",
      condition: asset.condition || "",
      status: asset.status,
      images: [],
      assignTo: "",
      assignBy: "",
    });
    setOpenDialog(true);
  };

  const openAssignDialog = (asset: any) => {
    setDialogMode("assign");
    setSelectedAsset(asset);
    setNewAsset({ ...newAsset, assignTo: "", assignBy: "" });
    setOpenDialog(true);
  };

  const openViewDialog = (asset: any) => {
    setDialogMode("view");
    setSelectedAsset(asset);
    setOpenDialog(true);
  };

  const filteredAssets = assets.filter((a) => a.status === tab);
  const tabLabels: Record<AssetStatus, string> = {
    AVAILABLE: "Available", ASSIGNED: "Assigned", MAINTENANCE: "Maintenance", RETIRED: "Retired",
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const newPreviews = files.map(file => URL.createObjectURL(file));
    setImagePreviews(prev => [...prev, ...newPreviews]);
    setNewAsset(prev => ({ ...prev, images: [...prev.images, ...files] }));
  };

  const removeImage = (index: number) => {
    const url = imagePreviews[index];
    if (url.startsWith("blob:")) {
      URL.revokeObjectURL(url);
    }

    setImagePreviews(prev => prev.filter((_, i) => i !== index));

    const existingCount = selectedAsset?.imageUrls?.length || 0;
    if (index < existingCount) {
      const removedUrl = selectedAsset.imageUrls[index];
      setRemovedImages(prev => [...prev, removedUrl]);
    } else {
      const fileIndex = index - existingCount;
      setNewAsset(prev => ({
        ...prev,
        images: prev.images.filter((_, i) => i !== fileIndex)
      }));
    }
  };

  return (
    <div className="p-8 space-y-8 bg-gray-50">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-blue-500 bg-clip-text text-transparent">
          Assets Management
        </h1>
        <Button
          className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md transition-all"
          onClick={() => { resetForm(); setDialogMode("add"); setOpenDialog(true); }}
        >
          Add Asset
        </Button>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as AssetStatus)}>
        <TabsList className="grid grid-cols-4 max-w-2xl mx-auto bg-white border border-gray-200 rounded-2xl p-1 shadow-sm">
          {Object.keys(tabLabels).map((s) => (
            <TabsTrigger
              key={s}
              value={s}
              className="rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-blue-500 data-[state=active]:text-white transition-all"
            >
              {tabLabels[s as AssetStatus]} ({assets.filter((a) => a.status === s).length})
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={tab}>
          <div className="mt-6 space-y-4">
            {filteredAssets.length === 0 ? (
              <div className="text-center py-16 text-gray-500 bg-white rounded-2xl border border-dashed border-gray-200 shadow-sm">
                <p className="text-lg">No assets in this category yet.</p>
              </div>
            ) : (
              filteredAssets.map((asset) => (
                <motion.div
                  key={asset.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white border border-gray-200 rounded-2xl p-5 flex items-center gap-6 shadow-sm hover:shadow-lg transition-all"
                >
                  <div className="flex-shrink-0">
                    {asset.imageUrls?.[0] ? (
                      <img
                        src={asset.imageUrls[0]}
                        alt={asset.name}
                        className="w-24 h-24 object-cover rounded-xl border border-gray-200"
                      />
                    ) : (
                      <div className="w-24 h-24 bg-gray-100 border-2 border-dashed rounded-xl flex items-center justify-center">
                        <Tag className="h-10 w-10 text-gray-400" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="font-bold text-lg text-gray-900">{asset.name}</p>
                      <p className="text-gray-600 flex items-center gap-1">
                        <Tag className="h-3 w-3" /> {asset.type}
                      </p>
                    </div>
                    <div><p className="text-gray-500">Serial No</p><p className="font-medium">{asset.serialNumber || "—"}</p></div>
                    <div><p className="text-gray-500">Model</p><p className="font-medium">{asset.model || "—"}</p></div>
                    <div><p className="text-gray-500 flex items-center gap-1"><Calendar className="h-3 w-3" /> Purchase Date</p><p className="font-medium">{formatDate(asset.purchaseDate)}</p></div>
                    <div><p className="text-gray-500 flex items-center gap-1"><Wrench className="h-3 w-3" /> Condition</p><p className="font-medium capitalize">{asset.condition || "Good"}</p></div>
                    <div>
                      <p className="text-gray-500">Status</p>
                      <span className={cn(
                        "px-3 py-1.5 rounded-full text-xs font-semibold shadow-sm",
                        asset.status === "AVAILABLE" && "bg-green-100 text-green-800",
                        asset.status === "ASSIGNED" && "bg-blue-100 text-blue-800",
                        asset.status === "MAINTENANCE" && "bg-yellow-100 text-yellow-800",
                        asset.status === "RETIRED" && "bg-gray-100 text-gray-800"
                      )}>
                        {asset.status}
                      </span>
                    </div>

                    {asset.status === "ASSIGNED" && asset.assignedToEmployee && (
                      <>
                        <div className="col-span-2">
                          <p className="text-gray-500 flex items-center gap-1"><User className="h-3 w-3" /> Assigned To</p>
                          <p className="font-medium text-blue-700">{asset.assignedToEmployee.name} ({asset.assignedToEmployee.role})</p>
                        </div>
                        {asset.assignedByUser && (
                          <div>
                            <p className="text-gray-500">Assigned By</p>
                            <p className="font-medium text-purple-700">{asset.assignedByUser.name}</p>
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    {asset.status === "AVAILABLE" && (
                      <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg" onClick={() => openAssignDialog(asset)}>Assign</Button>
                    )}
                    {asset.status === "ASSIGNED" && (
                      <Button size="sm" variant="destructive" className="rounded-lg" onClick={() => {
                        setPendingUnassignId(asset.id);
                        setDialogMode("confirmUnassign");
                        setOpenDialog(true);
                      }}>Unassign</Button>
                    )}

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="rounded-full hover:bg-blue-50">
                          <MoreVertical className="h-5 w-5 text-gray-600" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="rounded-xl shadow-lg border border-gray-100">
                        <DropdownMenuItem onClick={() => openViewDialog(asset)}>
                          <Eye className="mr-2 h-4 w-4 text-blue-600" /> View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => openEditDialog(asset)}>
                          <Edit className="mr-2 h-4 w-4 text-gray-700" /> Edit Asset
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-red-600" onClick={() => {
                          setPendingDeleteId(asset.id);
                          setDialogMode("confirmDelete");
                          setOpenDialog(true);
                        }}>
                          <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* View Dialog */}
      <Dialog open={openDialog && dialogMode === "view"} onOpenChange={(open) => { if (!open) { setOpenDialog(false); setSelectedAsset(null); } }}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-gray-200 shadow-lg">
          <DialogHeader>
            <DialogTitle className="text-2xl bg-gradient-to-r from-blue-600 to-blue-500 bg-clip-text text-transparent">Asset Details - {selectedAsset?.name}</DialogTitle>
          </DialogHeader>
          {selectedAsset && (
            <div className="space-y-6">
              {selectedAsset.imageUrls?.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {selectedAsset.imageUrls.map((url: string, i: number) => (
                    <img key={i} src={url} alt="asset" className="w-full h-48 object-cover rounded-xl border" />
                  ))}
                </div>
              )}
              <div className="grid grid-cols-2 gap-6 text-sm">
                <div><strong>Name:</strong> {selectedAsset.name}</div>
                <div><strong>Type:</strong> {selectedAsset.type}</div>
                <div><strong>Serial:</strong> {selectedAsset.serialNumber || "—"}</div>
                <div><strong>Model:</strong> {selectedAsset.model || "—"}</div>
                <div><strong>Purchase Date:</strong> {formatDate(selectedAsset.purchaseDate)}</div>
                <div><strong>Condition:</strong> {selectedAsset.condition || "Good"}</div>
                <div><strong>Status:</strong> <span className="px-3 py-1 bg-blue-100 rounded-full text-blue-800">{selectedAsset.status}</span></div>
                {selectedAsset.assignedToEmployee && (
                  <div className="col-span-2"><strong>Assigned To:</strong> {selectedAsset.assignedToEmployee.name} ({selectedAsset.assignedToEmployee.role})</div>
                )}
                {selectedAsset.assignedByUser && (
                  <div className="col-span-2"><strong>Assigned By:</strong> {selectedAsset.assignedByUser.name} ({selectedAsset.assignedByUser.role})</div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Add/Edit/Assign Dialog */}
      <Dialog open={openDialog && ["add", "edit", "assign"].includes(dialogMode)} onOpenChange={(open) => { if (!open) resetForm(); setOpenDialog(open); }}>
        <DialogContent className="rounded-2xl max-w-2xl max-h-[90vh] overflow-y-auto border border-gray-200 shadow-lg">
          <DialogHeader>
            <DialogTitle className="text-2xl bg-gradient-to-r from-blue-600 to-blue-500 bg-clip-text text-transparent">
              {dialogMode === "add" && "Add New Asset"}
              {dialogMode === "edit" && "Edit Asset"}
              {dialogMode === "assign" && "Assign Asset"}
            </DialogTitle>
          </DialogHeader>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {dialogMode === "assign" && (
              <>
                <div className="col-span-2">
                  <p className="text-sm text-gray-600 mb-4">
                    <b>Asset:</b> {selectedAsset?.name} ({selectedAsset?.type})
                  </p>
                </div>
                <SearchableSelect
                  label="Assign To (Employee) *"
                  value={newAsset.assignTo}
                  onChange={(val) => setNewAsset({ ...newAsset, assignTo: val })}
                  placeholder="Select Employee"
                  options={employees.map((emp) => ({
                    value: String(emp.id),
                    label: `${emp.name} (${emp.role})`,
                  }))}
                />
                <SearchableSelect
                  label="Assign By (User) *"
                  value={newAsset.assignBy}
                  onChange={(val) => setNewAsset({ ...newAsset, assignBy: val })}
                  placeholder="Select User"
                  options={users.map((user) => ({
                    value: String(user.id),
                    label: `${user.name} (${user.role})`,
                  }))}
                />
              </>
            )}

            {(dialogMode === "add" || dialogMode === "edit") && (
              <>
                <div className="space-y-1">
                  <Label>Asset Name <span className="text-red-500">*</span></Label>
                  <Input className="border-gray-200 focus-visible:ring-blue-200" value={newAsset.name} onChange={(e) => setNewAsset({ ...newAsset, name: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <Label>Asset Type <span className="text-red-500">*</span></Label>
                  <Input className="border-gray-200 focus-visible:ring-blue-200" value={newAsset.type} onChange={(e) => setNewAsset({ ...newAsset, type: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <Label>Serial Number</Label>
                  <Input className="border-gray-200 focus-visible:ring-blue-200" value={newAsset.serialNumber} onChange={(e) => setNewAsset({ ...newAsset, serialNumber: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <Label>Model</Label>
                  <Input className="border-gray-200 focus-visible:ring-blue-200" value={newAsset.model} onChange={(e) => setNewAsset({ ...newAsset, model: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <Label>Purchase Date</Label>
                  <Input type="date" className="border-gray-200 focus-visible:ring-blue-200" value={newAsset.purchaseDate} onChange={(e) => setNewAsset({ ...newAsset, purchaseDate: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <Label>Condition</Label>
                  <Input className="border-gray-200 focus-visible:ring-blue-200" value={newAsset.condition} onChange={(e) => setNewAsset({ ...newAsset, condition: e.target.value })} />
                </div>

                {dialogMode === "edit" && (
                  <div className="col-span-2 space-y-1">
                    <Label>Status</Label>
                    <Select value={newAsset.status} onValueChange={(val: AssetStatus) => setNewAsset({ ...newAsset, status: val })}>
                      <SelectTrigger className="border-gray-200 focus:ring-blue-200"><SelectValue /></SelectTrigger>
                      <SelectContent className="rounded-xl border border-gray-200 shadow-lg">
                        <SelectItem value="AVAILABLE">Available</SelectItem>
                        <SelectItem value="MAINTENANCE">Maintenance</SelectItem>
                        <SelectItem value="RETIRED">Retired</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div className="col-span-2 space-y-3">
                  <div className="space-y-1">
                    <Label>Upload Images</Label>
                    <Input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleImageChange}
                      className="border-gray-200"
                    />
                  </div>

                  {imagePreviews.length > 0 && (
                    <div className="flex flex-wrap gap-3">
                      {imagePreviews.map((preview, i) => (
                        <div key={i} className="relative group">
                          <img
                            src={preview}
                            alt={`preview ${i}`}
                            className="w-24 h-24 object-cover rounded-lg border shadow-sm"
                          />
                          <button
                            onClick={() => removeImage(i)}
                            className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          <DialogFooter className="mt-6">
            {dialogMode === "add" && <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl" onClick={handleAddOrUpdateAsset}>Add Asset</Button>}
            {dialogMode === "edit" && <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl" onClick={handleAddOrUpdateAsset}>Update Asset</Button>}
            {dialogMode === "assign" && <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl" onClick={assignAsset}>Assign Asset</Button>}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Professional Delete Confirmation Dialog */}
      <Dialog open={openDialog && dialogMode === "confirmDelete"} onOpenChange={(open) => { if (!open) { setOpenDialog(false); setPendingDeleteId(null); } }}>
        <DialogContent className="rounded-2xl border border-gray-200 shadow-lg">
          <DialogHeader>
            <DialogTitle className="text-xl">Delete Asset Permanently?</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-gray-600">This action <strong>cannot be undone</strong>. The asset and all its images will be removed forever.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setOpenDialog(false); setPendingDeleteId(null); }}>Cancel</Button>
            <Button variant="destructive" onClick={confirmDelete}>Delete Asset</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Professional Unassign Confirmation Dialog */}
      <Dialog open={openDialog && dialogMode === "confirmUnassign"} onOpenChange={(open) => { if (!open) { setOpenDialog(false); setPendingUnassignId(null); } }}>
        <DialogContent className="rounded-2xl border border-gray-200 shadow-lg">
          <DialogHeader>
            <DialogTitle className="text-xl">Unassign Asset?</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-gray-600">The asset will become <strong>available</strong> again for assignment.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setOpenDialog(false); setPendingUnassignId(null); }}>Cancel</Button>
            <Button onClick={confirmUnassign}>Unassign Asset</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ToastContainer position="top-right" autoClose={2000} />
    </div>
  );
}
