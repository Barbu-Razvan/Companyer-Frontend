import React, { useEffect, useRef, useState } from "react";
import { X, ChevronRight } from "lucide-react";
import { useAuth, useCompanies, useUsers } from "App";

export default function ManageCompanies() {
  const { token } = useAuth();
  const { companyList = [], setCompanyList = () => { } } = useCompanies();
  const { user } = useAuth();
  console.log(user)

  // Filters and sorting
  const [filterName, setFilterName] = useState("");
  const [filterDomain, setFilterDomain] = useState("");
  const [filterType, setFilterType] = useState("");
  const [sortOption, setSortOption] = useState("none");

  // Apply filtering logic
  const filteredCompanies = companyList.filter(c => {
    if (filterName && !c.name.includes(filterName)) return false;
    if (filterDomain && !c.domain.includes(filterDomain)) return false;
    if (filterType && !c.type.includes(filterType)) return false;
    return true;
  });

  // Apply sorting logic
  const sortedCompanies = [...filteredCompanies].sort((a, b) => {
    const [key, dir] = sortOption.split(":");
    if (key === "none") return 0;
    let va, vb;
    switch (key) {
      case "name":
        va = a.name ?? "";
        vb = b.name ?? "";
        break;
      case "domain":
        va = a.domain ?? "";
        vb = b.domain ?? "";
        break;
      case "revenue":
        va = Number(a.annualRevenue) || 0;
        vb = Number(b.annualRevenue) || 0;
        break;
      case "profit":
        va = Number(a.annualProfit) || 0;
        vb = Number(b.annualProfit) || 0;
        break;
      default:
        va = "";
        vb = "";
    }

    if (typeof va === "string") {
      va = va.toLowerCase();
      vb = vb.toLowerCase();
    }
    if (va === vb) return 0;
    if (dir === "desc") {
      return va < vb ? 1 : -1;
    } else {
      return va > vb ? 1 : -1;
    }
  });



  // Local UI state
  const [expandedCompanyId, setExpandedCompanyId] = useState(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);

  // Form state for edit/add
  const emptyCompany = {
    name: "",
    type: "",
    domain: "",
    country: "",
    city: "",
    year: "",
    employees: "",
    annualRevenue: "",
    annualProfit: ""
  };
  const [editingCompany, setEditingCompany] = useState(emptyCompany);
  const [deletingCompany, setDeletingCompany] = useState(emptyCompany);



  // Helpers
  const openEdit = (company) => {
    setEditingCompany({ ...company }); // clone
    setEditModalOpen(true);
  };
  const openDelete = (company) => {
    setDeletingCompany({ ...company }); // clone
    setDeleteModalOpen(true);
  };



  const handleSaveEdit = async () => {
    try {
      const res = await fetch("/api/edit-company", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + token
        },
        body: JSON.stringify({
          company: editingCompany,
        }),
      });
      const data = await res.json();

      if (data.error) {
        alert("Eroare la salvarea produsului: " + data.message);
        return;
      }

      // Update locally
      setCompanyList((prev = []) =>
        prev.map((p) =>
          p.idCompany === editingCompany.idCompany ? { ...editingCompany } : p
        )
      );
      setEditModalOpen(false);
    } catch (err) {
      console.error("Fetch error:", err);
      alert("Eroare de rețea la actualizarea companiei.");
    }
  };

  const handleDeleteCompany = async () => {
    try {
      const res = await fetch("/api/delete-company", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + token
        },
        body: JSON.stringify({
          id: deletingCompany.idCompany,
        }),
      });
      const data = await res.json();

      if (data.error) {
        alert("Eroare la ștergerea produsului: " + data.message);
        return;
      }

      // Remove from local list
      setCompanyList((prev = []) => prev.filter((c) => c.idCompany !== deletingCompany.idCompany));
      setDeleteModalOpen(false);
    } catch (err) {
      console.error("Fetch error:", err);
      alert("Eroare de rețea la ștergerea companiei.");
    }
  };

  const handleAddCompany = async () => {
    const requiredFields = ["name", "type", "domain", "country", "city", "year", "employees", "annualRevenue", "annualProfit"];
    const missingFields = requiredFields.filter(field => {
      const value = editingCompany[field];
      return value === undefined || value === null || value.toString().trim() === "";
    });

    if (missingFields.length > 0) {
      alert("Please fill in all required fields: " + missingFields.join(", "));
      return;
    }

    try {
      const res = await fetch("/api/add-company", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + token
        },
        body: JSON.stringify({
          company: editingCompany,
        }),
      });
      const data = await res.json();

      if (data.error) {
        alert("Eroare la adăugarea companiei: " + data.message);
        return;
      }

      // Update local list
      setCompanyList((prev = []) => [...prev, { ...editingCompany }]);
      setAddModalOpen(false);
    } catch (err) {
      console.error("Fetch error:", err);
      alert("Eroare de rețea la adăugarea companiei.");
    }
  };






  // UI rendering helpers
  const Row = ({ company }) => {
    const isExpanded = expandedCompanyId === company.idCompany;

    return (
      <article className="border-b last:border-b-0" key={company.idCompany}>
        <button
          type="button"
          onClick={() => setExpandedCompanyId(isExpanded ? null : company.idCompany)}
          className="w-full text-left px-4 py-3 flex items-center justify-between gap-3"
        >
          <div className="flex-1 min-w-0 flex items-center gap-3">
            <div className="flex flex-col min-w-0">
              <span className="font-medium truncate">{company.name}</span>
              <div className="flex items-center text-sm text-gray-500 gap-3">
                <span className="truncate">{company.domain}</span>
                <span className="mx-1">•</span>
                <span className="whitespace-nowrap">{company.type}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-sm text-gray-700 mr-2 min-w-[60px] text-right">
              {company.year}
            </div>
            <ChevronRight
              className={`transition-transform ${isExpanded ? "rotate-90" : "rotate-0"}`}
              size={18}
            />
          </div>
        </button>

        {isExpanded && (
          <div className="px-6 pb-4 pt-1 bg-gray-50">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              <div>
                <div className="text-xs text-gray-500">Employees</div>
                <div className="font-medium">{company.employees}</div>
              </div>
              <div>
                <div className="text-xs text-gray-500">Country</div>
                <div className="font-mono">{company.country}</div>
              </div>
              <div>
                <div className="text-xs text-gray-500">City</div>
                <div className="font-medium">{company.city}</div>
              </div>
              <div>
                <div className="text-xs text-gray-500">Annual Revenue</div>
                <div className="font-medium">{company.annualRevenue}</div>
              </div>
              <div>
                <div className="text-xs text-gray-500">Annual Profit</div>
                <div className="font-medium">{company.annualProfit}</div>
              </div>
              {user?.role == "ROLE_EDITOR" || user?.role == "ROLE_ADMIN" ?
                <div className="md:col-span-2 flex items-center gap-3 mt-2">
                  <button
                    onClick={() => openEdit(company)}
                    className="px-3 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => openDelete(company)}
                    className="px-3 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded"
                  >
                    Delete
                  </button>
                </div>
                : ""
              }
            </div>
          </div>
        )}
      </article>
    );
  };

  // Form input change helper
  const updateEditingField = (field, value) =>
    setEditingCompany((prev) => ({ ...prev, [field]: value }));

  return (
    <div className="w-full h-[calc(100vh-7rem)] lg:h-[calc(100vh-4rem)] p-4 text-gray-800">
      <div className="max-w-4xl h-full mx-auto overflow-hidden flex flex-col">
        <h1 className="text-2xl font-semibold whitespace-nowrap">
          {user?.role == "ROLE_USER" ? "Company List" : "Manage Companies"}
          {" - "}
          <span className="text-lg font-normal">
            {
              !filterName && !filterDomain && !filterType
                ? "All Companies"
                : "Companies with: "
                + (filterName ? "name = " + filterName : "")
                + (filterName && filterDomain && filterType ? ", " : "")
                + (filterName && (filterDomain || filterType) && !(filterDomain && filterType) ? " and " : "")
                + (filterDomain ? "domain = " + filterDomain : "")
                + (filterDomain && filterType ? " and " : "")
                + (filterType ? "type = " + filterType : "")
            }
          </span>
        </h1>

        {/* === NEW: Filter & Sort controls === */}
        <div className="w-full my-2 flex items-center gap-2 max-sm:flex-wrap max-sm:mb-4">
          {/* Filter */}
          <input
            value={filterName}
            onChange={(e) => setFilterName(e.target.value)}
            placeholder="Company Name..."
            className="border bg-white rounded-l-xl shadow px-3 py-1.5 text-sm focus:outline-none grow max-sm:w-full max-sm:rounded-t-xl max-sm:rounded-b-none"
          />
          <input
            value={filterDomain}
            onChange={(e) => setFilterDomain(e.target.value)}
            placeholder="Company Domain..."
            className="border bg-white shadow px-3 py-1.5 text-sm focus:outline-none grow max-sm:w-full"
          />
          <input
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            placeholder="Company Type..."
            className="border bg-white shadow px-3 py-1.5 text-sm focus:outline-none grow max-sm:w-full"
          />

          {/* Sort dropdown */}
          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
            className="border bg-white rounded-r-xl shadow px-3 py-1.5 text-sm focus:outline-none outline-none border-none grow max-sm:w-full max-sm:rounded-b-xl max-sm:rounded-t-none"
          >
            <option value="none">No sorting</option>
            <option value="name:asc">Name ↑</option>
            <option value="name:desc">Name ↓</option>
            <option value="domain:asc">Domain ↑</option>
            <option value="domain:desc">Domain ↓</option>
            <option value="revenue:asc">Annual Revenue ↑</option>
            <option value="revenue:desc">Annual Revenue ↓</option>
            <option value="profit:asc">Annual Profit ↑</option>
            <option value="profit:desc">Annual Profit ↓</option>
          </select>
        </div>

        <div className="flex-1 bg-white rounded-2xl shadow py-2 overflow-hidden">
          <div className="overflow-y-auto w-full h-full">
            {companyList.length === 0 ? (
              <p className="p-6 text-center text-gray-500">No companies available</p>
            ) : (
              sortedCompanies.map((c) => <Row key={c.idCompany} company={c} />)
            )}
          </div>
        </div>

        {/* Bottom fixed actions (always visible) */}
        {user?.role == "ROLE_EDITOR" || user?.role == "ROLE_ADMIN" ?
          <button
            onClick={() => {
              setEditingCompany(emptyCompany);
              setAddModalOpen(true);
            }}
            className="w-full lg:w-64 bg-primary-500 hover:bg-primary-600 text-white font-semibold py-3 rounded-2xl shadow-lg mt-4"
          >
            Add Company
          </button>
          : ""
        }
      </div>






      {/* === Edit Modal === */}
      {editModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl p-6 relative flex flex-col max-h-[90vh]">
            <button
              onClick={() => setEditModalOpen(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-800"
            >
              <X />
            </button>
            <h2 className="text-lg font-semibold mb-4">Edit Company</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 flex-1 overflow-y-auto">
              <div>
                <label className="text-sm text-gray-600">Name</label>
                <input
                  value={editingCompany.name}
                  onChange={(e) => updateEditingField("name", e.target.value)}
                  className="w-full border rounded px-3 py-2"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">Type</label>
                <input
                  value={editingCompany.type}
                  onChange={(e) => updateEditingField("type", e.target.value)}
                  className="w-full border rounded px-3 py-2"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">Domain</label>
                <input
                  value={editingCompany.domain}
                  onChange={(e) => updateEditingField("domain", e.target.value)}
                  className="w-full border rounded px-3 py-2"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">Country</label>
                <input
                  value={editingCompany.country}
                  onChange={(e) => updateEditingField("country", e.target.value)}
                  className="w-full border rounded px-3 py-2"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">City</label>
                <input
                  value={editingCompany.city}
                  onChange={(e) => updateEditingField("city", e.target.value)}
                  className="w-full border rounded px-3 py-2"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">Founded Year</label>
                <input
                  type="number"
                  value={editingCompany.year}
                  onChange={(e) => updateEditingField("year", Number(e.target.value))}
                  className="w-full border rounded px-3 py-2"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">Number of Employees</label>
                <input
                  type="number"
                  value={editingCompany.employees}
                  onChange={(e) => updateEditingField("employees", Number(e.target.value))}
                  className="w-full border rounded px-3 py-2"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">Annual Revenue</label>
                <input
                  type="number"
                  value={editingCompany.annualRevenue}
                  onChange={(e) => updateEditingField("annualRevenue", Number(e.target.value))}
                  className="w-full border rounded px-3 py-2"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">Annual Profit</label>
                <input
                  type="number"
                  value={editingCompany.annualProfit}
                  onChange={(e) => updateEditingField("annualProfit", Number(e.target.value))}
                  className="w-full border rounded px-3 py-2"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setEditModalOpen(false)} className="px-4 py-2 rounded border">
                Cancel
              </button>
              <button onClick={handleSaveEdit} className="px-4 py-2 rounded bg-primary-500 text-white">
                Save
              </button>
            </div>
          </div>
        </div>
      )}


      {/* === Delete Confirmation Modal === */}
      {deleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 text-center relative">
            <button
              onClick={() => setDeleteModalOpen(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-800"
            >
              <X />
            </button>
            <h3 className="text-lg font-semibold mb-3">Delete Company</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete the company <span className="font-medium">{deletingCompany.name}</span>?
            </p>
            <div className="flex justify-center gap-3">
              <button
                onClick={() => setDeleteModalOpen(false)}
                className="px-4 py-2 rounded border"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteCompany}
                className="px-4 py-2 rounded bg-red-500 hover:bg-red-600 text-white"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}



      {/* === Add Modal (very similar to edit) === */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl p-6 relative flex flex-col max-h-[90vh]">
            <button
              onClick={() => setAddModalOpen(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-800"
            >
              <X />
            </button>
            <h2 className="text-lg font-semibold mb-4">Add Company</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 flex-1 overflow-y-auto">
              <div>
                <label className="text-sm text-gray-600">Name</label>
                <input
                  value={editingCompany.name}
                  onChange={(e) => updateEditingField("name", e.target.value)}
                  className="w-full border rounded px-3 py-2"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">Type</label>
                <input
                  value={editingCompany.type}
                  onChange={(e) => updateEditingField("type", e.target.value)}
                  className="w-full border rounded px-3 py-2"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">Domain</label>
                <input
                  value={editingCompany.domain}
                  onChange={(e) => updateEditingField("domain", e.target.value)}
                  className="w-full border rounded px-3 py-2"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">Country</label>
                <input
                  value={editingCompany.country}
                  onChange={(e) => updateEditingField("country", e.target.value)}
                  className="w-full border rounded px-3 py-2"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">City</label>
                <input
                  value={editingCompany.city}
                  onChange={(e) => updateEditingField("city", e.target.value)}
                  className="w-full border rounded px-3 py-2"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">Founded Year</label>
                <input
                  type="number"
                  value={editingCompany.year}
                  onChange={(e) => updateEditingField("year", Number(e.target.value))}
                  className="w-full border rounded px-3 py-2"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">Number of Employees</label>
                <input
                  type="number"
                  value={editingCompany.employees}
                  onChange={(e) => updateEditingField("employees", Number(e.target.value))}
                  className="w-full border rounded px-3 py-2"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">Annual Revenue</label>
                <input
                  type="number"
                  value={editingCompany.annualRevenue}
                  onChange={(e) => updateEditingField("annualRevenue", Number(e.target.value))}
                  className="w-full border rounded px-3 py-2"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">Annual Profit</label>
                <input
                  type="number"
                  value={editingCompany.annualProfit}
                  onChange={(e) => updateEditingField("annualProfit", Number(e.target.value))}
                  className="w-full border rounded px-3 py-2"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setAddModalOpen(false)} className="px-4 py-2 rounded border">
                Cancel
              </button>
              <button onClick={handleAddCompany} className="px-4 py-2 rounded bg-primary-500 text-white">
                Add
              </button>
            </div>
          </div>
        </div>
      )}



    </div>
  );
}
