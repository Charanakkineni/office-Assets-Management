"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreVertical, Trash2, Edit, UserPlus } from "lucide-react";

type Employee = {
  id: number;
  employeeId: string;
  name: string;
  email: string;
  age: number;
  role: string;
  dateOfJoining: string;
};

type FormData = {
  employeeId: string;
  name: string;
  email: string;
  age: string;
  role: string;
  dateOfJoining: string;
};

type FormErrors = {
  employeeId?: string;
  name?: string;
  email?: string;
  age?: string;
  role?: string;
  dateOfJoining?: string;
};

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pageSize] = useState(5);
  const [loading, setLoading] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const initialForm: FormData = {
    employeeId: "",
    name: "",
    email: "",
    age: "",
    role: "",
    dateOfJoining: "",
  };

  const [addForm, setAddForm] = useState<FormData>(initialForm);
  const [editForm, setEditForm] = useState<FormData>(initialForm);
  const [addErrors, setAddErrors] = useState<FormErrors>({});
  const [editErrors, setEditErrors] = useState<FormErrors>({});
  const [debouncedSearch, setDebouncedSearch] = useState(search);

  useEffect(() => {
    const id = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(id);
  }, [search]);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        search: debouncedSearch,
        role: roleFilter,
        page: String(page),
        pageSize: String(pageSize),
      });
      const res = await fetch(`/api/employees?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch employees");
      const data = await res.json();
      setEmployees(data.employees || []);
      setTotal(data.total || 0);
    } catch (e: any) {
      toast.error(e.message || "Failed to load employees");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, [page, roleFilter, debouncedSearch]);

  const validateForm = (form: FormData): FormErrors => {
    const errors: FormErrors = {};
    if (!form.employeeId.trim()) errors.employeeId = "Employee ID is required";
    if (!form.name.trim()) errors.name = "Name is required";
    if (!form.email.trim()) {
      errors.email = "Email is required";
    } else if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      errors.email = "Invalid email format";
    }
    if (!form.age || Number(form.age) <= 0) {
      errors.age = "Valid age is required";
    }
    if (!form.role.trim()) errors.role = "Role is required";
    if (!form.dateOfJoining)
      errors.dateOfJoining = "Date of joining is required";
    return errors;
  };

  const openEdit = (emp: Employee) => {
    setEditing(emp);
    setEditForm({
      employeeId: emp.employeeId,
      name: emp.name,
      email: emp.email,
      age: String(emp.age),
      role: emp.role,
      dateOfJoining: emp.dateOfJoining.slice(0, 10),
    });
    setEditErrors({});
    setEditOpen(true);
  };

  const handleAdd = async () => {
    const errors = validateForm(addForm);
    setAddErrors(errors);
    if (Object.keys(errors).length > 0) {
      toast.error("Please fix the errors in the form");
      return;
    }

    try {
      const res = await fetch("/api/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...addForm,
          age: Number(addForm.age),
          dateOfJoining: new Date(addForm.dateOfJoining).toISOString(),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add employee");

      toast.success(`${addForm.name} added successfully!`);
      setAddForm(initialForm);
      setAddErrors({});
      setAddOpen(false);
      setPage(1);
      await fetchEmployees();
    } catch (e: any) {
      toast.error(e.message || "Could not add employee");
    }
  };

  const handleEdit = async () => {
    if (!editing) return;

    const errors = validateForm(editForm);
    setEditErrors(errors);
    if (Object.keys(errors).length > 0) {
      toast.error("Please fix the errors in the form");
      return;
    }

    try {
      const res = await fetch(`/api/employees/${editing.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...editForm,
          age: Number(editForm.age),
          dateOfJoining: editForm.dateOfJoining,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");

      toast.success(`${editForm.name} updated successfully!`);
      setEditOpen(false);
      setEditing(null);
      setEditErrors({});
      await fetchEmployees();
    } catch (e: any) {
      toast.error(e.message || "Something went wrong");
    }
  };

  const confirmDelete = async () => {
    if (!deletingId) return;

    try {
      const res = await fetch(`/api/employees/${deletingId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Delete failed");

      toast.success("Employee removed successfully");
      setDeleteOpen(false);
      setDeletingId(null);
      if (employees.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else {
        await fetchEmployees();
      }
    } catch (e: any) {
      toast.error(e.message || "Could not delete employee");
      setDeleteOpen(false);
    }
  };

  const openDeleteConfirm = (id: number) => {
    setDeletingId(id);
    setDeleteOpen(true);
  };

  const handleInputChange = (
    setter: React.Dispatch<React.SetStateAction<FormData>>,
    errorsSetter: React.Dispatch<React.SetStateAction<FormErrors>>,
    field: keyof FormData,
    value: string
  ) => {
    setter((prev) => ({ ...prev, [field]: value }));
    errorsSetter((prev) => ({ ...prev, [field]: undefined }));
  };

  return (
    <>
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto space-y-10">
          {/* Header */}
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-blue-500 bg-clip-text text-transparent">
                Employees Management
              </h1>
              <p className="text-gray-600 mt-1">Manage your team efficiently</p>
            </div>
            <Dialog open={addOpen} onOpenChange={setAddOpen}>
              <DialogTrigger asChild>
                <Button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-md px-6 py-6 flex items-center gap-2 transition-all">
                  <UserPlus className="h-5 w-5" />
                  Add Employee
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-2xl rounded-2xl border border-gray-200 shadow-lg">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-500 bg-clip-text text-transparent">
                    Add New Employee
                  </DialogTitle>
                </DialogHeader>
                <EmployeeForm
                  form={addForm}
                  setForm={setAddForm}
                  errors={addErrors}
                  setErrors={setAddErrors}
                  submitLabel="Save Employee"
                  onSubmit={handleAdd}
                  onChange={handleInputChange}
                />
              </DialogContent>
            </Dialog>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-4">
            <Input
              placeholder="Search by name, ID or email"
              className="w-96 border-gray-200 focus-visible:ring-blue-200 rounded-xl shadow-sm"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
            <Input
              placeholder="Filter by role (e.g. Developer)"
              className="w-72 border-gray-200 focus-visible:ring-blue-200 rounded-xl shadow-sm"
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value);
                setPage(1);
              }}
            />
          </div>

          {/* Employee Table */}
          <Card className="shadow-sm border border-gray-200 rounded-2xl bg-white hover:shadow-md transition-all">
            <CardHeader className="bg-gray-50 border-b border-gray-100 p-6 flex justify-between items-center rounded-t-2xl">
              <h2 className="text-2xl font-semibold text-gray-800">
                Employee Directory
              </h2>
              <p className="text-sm text-gray-500">
                {loading ? "Loading..." : `${total} total employees`}
              </p>
            </CardHeader>

            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-100 border-b border-gray-200">
                    <tr>
                      {[
                        "ID",
                        "Name",
                        "Email",
                        "Age",
                        "Role",
                        "Joined",
                        "Actions",
                      ].map((h) => (
                        <th
                          key={h}
                          className="px-8 py-4 text-left text-sm font-semibold text-gray-700"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {!loading && employees.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center py-16">
                          <p className="text-gray-500 text-lg">
                            No employees found
                          </p>
                        </td>
                      </tr>
                    ) : (
                      employees.map((emp) => (
                        <tr
                          key={emp.id}
                          className="hover:bg-blue-50 transition-all"
                        >
                          <td className="px-8 py-6 font-mono text-sm text-gray-900">
                            {emp.employeeId}
                          </td>
                          <td className="px-8 py-6 font-semibold text-gray-900">
                            {emp.name}
                          </td>
                          <td className="px-8 py-6 text-gray-700">
                            {emp.email}
                          </td>
                          <td className="px-8 py-6 text-center">
                            <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-blue-100 text-blue-700 font-medium">
                              {emp.age}
                            </span>
                          </td>
                          <td className="px-8 py-6">
                            <span className="px-4 py-1.5 bg-blue-50 text-blue-700 rounded-full text-xs font-semibold shadow-sm">
                              {emp.role}
                            </span>
                          </td>
                          <td className="px-8 py-6 text-gray-600 text-sm">
                            {new Date(emp.dateOfJoining).toLocaleDateString(
                              "en-US",
                              {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              }
                            )}
                          </td>
                          <td className="px-8 py-6">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  className="h-10 w-10 p-0 rounded-full hover:bg-blue-50"
                                >
                                  <MoreVertical className="h-5 w-5 text-gray-600" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent
                                align="end"
                                className="rounded-xl shadow-lg border border-gray-100"
                              >
                                <DropdownMenuItem
                                  onClick={() => openEdit(emp)}
                                  className="cursor-pointer flex items-center gap-2 text-gray-700"
                                >
                                  <Edit className="h-4 w-4" /> Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => openDeleteConfirm(emp.id)}
                                  className="cursor-pointer text-red-600 flex items-center gap-2"
                                >
                                  <Trash2 className="h-4 w-4" /> Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="flex justify-between items-center p-6 bg-gray-50 border-t border-gray-100 rounded-b-2xl">
                <Button
                  variant="outline"
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="rounded-xl border-gray-200 hover:border-blue-400 hover:text-blue-600"
                >
                  Previous
                </Button>
                <span className="font-semibold text-gray-700 bg-white px-6 py-2 rounded-xl shadow-sm">
                  Page {page} of {Math.ceil(total / pageSize) || 1}
                </span>
                <Button
                  variant="outline"
                  disabled={page * pageSize >= total}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-xl border-gray-200 hover:border-blue-400 hover:text-blue-600"
                >
                  Next
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Edit Dialog */}
          <Dialog open={editOpen} onOpenChange={setEditOpen}>
            <DialogContent className="sm:max-w-2xl rounded-2xl border border-gray-200 shadow-lg">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-500 bg-clip-text text-transparent">
                  Edit Employee
                </DialogTitle>
              </DialogHeader>
              <EmployeeForm
                form={editForm}
                setForm={setEditForm}
                errors={editErrors}
                setErrors={setEditErrors}
                submitLabel="Update Employee"
                onSubmit={handleEdit}
                onChange={handleInputChange}
              />
            </DialogContent>
          </Dialog>

          {/* Delete Confirmation */}
          <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
            <DialogContent className="rounded-2xl border border-gray-200 shadow-lg">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold text-red-600">
                  Delete Employee?
                </DialogTitle>
                <DialogDescription className="text-gray-600 mt-3">
                  This action <strong>cannot be undone</strong>. The record will
                  be permanently removed.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter className="mt-4">
                <Button
                  variant="outline"
                  onClick={() => setDeleteOpen(false)}
                  className="rounded-xl"
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={confirmDelete}
                  className="rounded-xl"
                >
                  Yes, Delete
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <ToastContainer position="top-right" autoClose={3000} theme="light" />
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*                            EmployeeForm (Styled)                           */
/* -------------------------------------------------------------------------- */

function EmployeeForm({
  form,
  setForm,
  errors,
  setErrors,
  submitLabel,
  onSubmit,
  onChange,
}: {
  form: FormData;
  setForm: (f: FormData) => void;
  errors: FormErrors;
  setErrors: (e: FormErrors) => void;
  submitLabel: string;
  onSubmit: () => void;
  onChange: (
    setter: React.Dispatch<React.SetStateAction<FormData>>,
    errorsSetter: React.Dispatch<React.SetStateAction<FormErrors>>,
    field: keyof FormData,
    value: string
  ) => void;
}) {
  return (
    <div className="space-y-6 mt-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {(
          [
            ["employeeId", "Employee ID"],
            ["name", "Full Name"],
            ["email", "Email Address"],
            ["age", "Age"],
            ["role", "Role"],
            ["dateOfJoining", "Date of Joining"],
          ] as [keyof FormData, string][]
        ).map(([key, label]) => (
          <div key={key} className="space-y-2">
            <Label>
              {label} <span className="text-red-500">*</span>
            </Label>
            <Input
              type={key === "age" ? "number" : key === "email" ? "email" : key === "dateOfJoining" ? "date" : "text"}
              value={form[key]}
              onChange={(e) => onChange(setForm, setErrors, key, e.target.value)}
              className={`rounded-xl border-gray-200 focus-visible:ring-blue-200 ${
                errors[key] ? "border-red-500" : ""
              }`}
              placeholder={label}
            />
            {errors[key] && (
              <p className="text-red-500 text-xs">{errors[key]}</p>
            )}
          </div>
        ))}
      </div>

      <Button
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-5 text-lg rounded-xl shadow-md"
        onClick={onSubmit}
      >
        {submitLabel}
      </Button>
    </div>
  );
}
